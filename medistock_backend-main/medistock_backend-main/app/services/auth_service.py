import hashlib
import secrets
from datetime import datetime, timedelta, UTC
from typing import Optional
from fastapi import UploadFile
from app.services.supabase_token_service import verify_supabase_access_token
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import hash_password, verify_password, create_access_token
from app.core.settings import settings
from app.exceptions import *
from app.models import User, UserStatus, UserRoleId, PharmacyStatus
from app.repositories.user_repository import UserRepository
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.repositories.pharmacy_repository import PharmacyRepository
from app.schemas.auth_schema import CustomerRegisterRequest, PharmacyRegisterRequest, UserAuthResponse,AuthResponse, AuthUserCreate
from app.services.email_service import send_verification_email, send_password_reset_email
from app.utils.file_storage import save_pharmacy_document
from app.services.email_service import send_verification_email, send_password_reset_email

REFRESH_TOKEN_TTL_DAYS = 30
MAX_FAILED_LOGIN_ATTEMPTS = 5
ACCOUNT_LOCK_MINUTES = 15
OTP_TTL_MINUTES = 15
RESET_TOKEN_TTL_MINUTES = 30

user_repo = UserRepository()
token_repo = RefreshTokenRepository()
pharmacy_repo = PharmacyRepository()

def _hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def _generate_otp() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def _aware(value: Optional[datetime]) -> Optional[datetime]:
    if value is not None and value.tzinfo is None:
        return value.replace(tzinfo=UTC)

    return value

class AuthService:

    @staticmethod
    async def _issue_session(user: User, session: AsyncSession) -> tuple[str, str]:
        access_token = create_access_token({"sub": str(user.id), "role_id": user.role_id})

        raw_refresh_token = secrets.token_urlsafe(48)
        await token_repo.create_token(user.id, _hash_token(raw_refresh_token), REFRESH_TOKEN_TTL_DAYS, session)

        return access_token, raw_refresh_token

    @staticmethod
    async def _build_response(user: User, access_token: str, session: AsyncSession) -> AuthResponse:
        pharmacy_approved: Optional[bool] = None

        if user.role_id == UserRoleId.PHARMACY_OWNER:
            pharmacy = await pharmacy_repo.get_by_owner_id(user.id, session)
            pharmacy_approved = bool(pharmacy and pharmacy.status == PharmacyStatus.APPROVED)

        return AuthResponse(
            user=UserAuthResponse.from_user(user, pharmacy_approved),
            access_token=access_token,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            has_refresh_session=True,
        )

    @staticmethod
    async def login(email: str, password: str, ip_address: Optional[str], session: AsyncSession) -> tuple [AuthResponse, str]:
        user = await user_repo.get_by_email(email, session)

        if user is None:
            raise InvalidCredentialsException()

        if user.locked_until and _aware(user.locked_until) > datetime.now(UTC):
            raise AccountLockedException()

        if not verify_password(password, user.password_hash):
            await user_repo.increment_failed_login(user, session)

            if user.failed_login_attempts >= MAX_FAILED_LOGIN_ATTEMPTS:
                user.locked_until = datetime.now(UTC) + timedelta(minutes=ACCOUNT_LOCK_MINUTES)
                await session.commit()

            raise InvalidCredentialsException()

        if user.status in (UserStatus.SUSPENDED, UserStatus.INACTIVE):
            raise AccountNotActiveException()

        await user_repo.update_login(user, ip_address, session)

        access_token, raw_refresh_token = await AuthService._issue_session(user, session)
        response = await AuthService._build_response(user, access_token, session)

        return response, raw_refresh_token

    @staticmethod
    async def register_customer(data: CustomerRegisterRequest, session: AsyncSession) -> tuple[AuthResponse, str]:

        if await user_repo.get_by_email(data.email, session):
            raise DuplicateEmailException("Email address is already registered.")

        if await user_repo.get_by_nic(data.nic, session):
            raise DuplicateNicException("NIC number is already registered.")

        auth_user_data = AuthUserCreate(
            email=data.email,
            phone=data.phone,
            password=data.password,
            first_name=data.first_name,
            last_name=data.last_name,
            nic_number=data.nic,
            date_of_birth=data.dob,
            role_id=UserRoleId.CUSTOMER
        )

        user = await user_repo.create_auth_user(data=auth_user_data, session=session)

        await AuthService._send_new_verification_code(user, session)

        access_token, raw_refresh_token = await AuthService._issue_session(user, session)
        response = await AuthService._build_response(user, access_token, session)

        return response, raw_refresh_token

    @staticmethod
    async def register_pharmacy(data: PharmacyRegisterRequest, nmra_document: Optional[UploadFile], business_registration_document: Optional[UploadFile],  session: AsyncSession) -> tuple[AuthResponse, str]:

        if await user_repo.get_by_email(data.email, session):
            raise DuplicateEmailException("Email address is already registered.")

        if await user_repo.get_by_nic(data.nic, session):
            raise DuplicateNicException("NIC number is already registered.")

        if await pharmacy_repo.get_by_registration_or_license(
                data.pharmacy_registration_no,
                data.nmra_license_number,
                session,
        ):
            raise DuplicatePharmacyException(
                "Pharmacy registration number or NMRA license is already registered."
            )

        auth_user_data = AuthUserCreate(
            email=data.email,
            phone=data.phone,
            password=data.password,
            first_name=data.first_name,
            last_name=data.last_name,
            nic_number=data.nic,
            role_id=UserRoleId.PHARMACY_OWNER,
        )

        user = await user_repo.create_auth_user(data=auth_user_data, session=session)

        nmra_document_url = (await save_pharmacy_document(user.id, nmra_document))

        business_document_url = (await save_pharmacy_document(user.id,business_registration_document))

        await pharmacy_repo.create_pharmacy(
            owner_user_id=user.id,
            data=data,
            nmra_document_url=nmra_document_url,
            business_registration_document_url=business_document_url,
            session=session,
        )

        await AuthService._send_new_verification_code(user, session)

        access_token, raw_refresh_token = await AuthService._issue_session(user, session)

        response = await AuthService._build_response(user, access_token, session)

        return response, raw_refresh_token

    @staticmethod
    async def refresh(raw_refresh_token: Optional[str], session: AsyncSession) -> tuple[AuthResponse, str]:
        if not raw_refresh_token:
            raise InvalidRefreshTokenException()

        token = await token_repo.get_by_hash(_hash_token(raw_refresh_token), session)

        if token is None or token.revoked_at is not None or _aware(token.expires_at) < datetime.now(UTC):
            raise InvalidRefreshTokenException()

        await token_repo.revoke(token, session)

        user = await user_repo.get_by_id(token.user_id, session)

        if user is None or user.deleted_at is not None:
            raise InvalidRefreshTokenException()

        access_token, new_raw_refresh_token = await AuthService._issue_session(user, session)
        response = await AuthService._build_response(user, access_token, session)

        return response, new_raw_refresh_token

    @staticmethod
    async def logout(raw_refresh_token: Optional[str], session: AsyncSession) -> None:
        if not raw_refresh_token:
            return

        token = await token_repo.get_by_hash(_hash_token(raw_refresh_token), session)

        if token is not None and token.revoked_at is None:
            await token_repo.revoke(token, session)

    @staticmethod
    async def _send_new_verification_code(user: User, session: AsyncSession) -> None:
        code = _generate_otp()
        expires_at = datetime.now(UTC) + timedelta(minutes=OTP_TTL_MINUTES)

        await user_repo.set_email_verification_code(user, code, expires_at, session)
        send_verification_email(user.email, code)

    @staticmethod
    async def resend_verification_email(user: User, session: AsyncSession) -> None:
        if user.is_email_verified:
            raise EmailAlreadyVerifiedException()

        await AuthService._send_new_verification_code(user, session)

    @staticmethod
    async def verify_email_otp(user: User, code: str, session: AsyncSession) -> User:
        if user.is_email_verified:
            raise EmailAlreadyVerifiedException()

        if (not user.email_verification_code
            or user.email_verification_code != code
            or not user.email_verification_expires_at
            or _aware(user.email_verification_expires_at) < datetime.now(UTC)
        ):
            raise InvalidOtpException()

        return await user_repo.mark_email_verified(user, session)

    @staticmethod
    async def forgot_password(email: str, session: AsyncSession) -> None:
        user = await user_repo.get_by_email(email, session)

        if user is None:
            return

        raw_token = secrets.token_urlsafe(32)
        expires_at = datetime.now(UTC) + timedelta(minutes=RESET_TOKEN_TTL_MINUTES)

        await user_repo.set_password_reset_token(user, _hash_token(raw_token), expires_at, session)
        send_password_reset_email(user.email, raw_token)

    @staticmethod
    async def reset_password(raw_token: str, new_password: str, session: AsyncSession) -> None:
        user = await user_repo.get_by_reset_token_hash(_hash_token(raw_token), session)

        if (user is None
            or not user.password_reset_expires_at
            or _aware(user.password_reset_expires_at) < datetime.now(UTC)
        ):
            raise InvalidResetTokenException()

        await user_repo.reset_password(user, hash_password(new_password), session)
        await token_repo.revoke_all_for_user(user.id, session)

    @staticmethod
    async def exchange_oauth_session(provider: str, supabase_access_token: str, session: AsyncSession) -> tuple[AuthResponse, str]:

        payload = await verify_supabase_access_token(supabase_access_token)

        supabase_user_id = payload.get("sub")
        email = payload.get("email")

        if not supabase_user_id or not email:
            raise InvalidCredentialsException("Google sign-in session is missing required data.")

        user_metadata = payload.get("user_metadata", {}) or {}
        first_name = user_metadata.get("given_name") or user_metadata.get("name", "").split(" ")[0] or "Google"
        last_name = user_metadata.get("family_name") or "User"

        user = await user_repo.get_by_supabase_id(supabase_user_id, session)

        if user is None:

            user = await user_repo.get_by_email(email, session)

            if user is not None:
                user = await user_repo.link_supabase_id(user, supabase_user_id, session)
            else:

                user = await user_repo.create_oauth_user(
                    email=email,
                    supabase_user_id=supabase_user_id,
                    first_name=first_name,
                    last_name=last_name,
                    role_id=UserRoleId.CUSTOMER,
                    session=session,
                )

        if user.status in (UserStatus.SUSPENDED, UserStatus.INACTIVE):
            raise AccountNotActiveException()

        await user_repo.update_login(user, None, session)

        access_token, raw_refresh_token = await AuthService._issue_session(user, session)
        response = await AuthService._build_response(user, access_token, session)

        return response, raw_refresh_token
