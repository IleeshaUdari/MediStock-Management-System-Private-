from datetime import datetime, timedelta, UTC
from typing import Optional, Sequence
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import UploadFile
from app.exceptions import *
from app.schemas import UserCreate, UserUpdate, UserPatch, UserProfileSelfPatch,UserPasswordPatch, UserRolePatch, UserStatusPatch
from app.models import User, UserStatus
from app.repositories import UserRepository
from app.core import verify_password,hash_password
from app.utils.file_storage import save_avatar_file,delete_avatar_file

repo = UserRepository()

INACTIVITY_THRESHOLD_DAYS = 90

ADMIN_ASSIGNABLE_STATUSES = {
    UserStatus.ACTIVE,
    UserStatus.INACTIVE,
    UserStatus.SUSPENDED,
    UserStatus.PENDING,
}

class UserService:

    @staticmethod
    async def create_user(data: UserCreate, session: AsyncSession) -> User:

        if await repo.get_by_email(data.email ,session):
            raise DuplicateEmailException(  "Email address is already registered.")

        if await repo.get_by_nic(data.nic_number, session):
            raise DuplicateNicException("NIC number is already registered.")

        return await repo.create_user(data, session)

    @staticmethod
    async def get_by_id(user_id: int, session: AsyncSession) -> User:

        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException("User not found.")

        return await UserService._enforce_inactivity_policy(user, session)

    @staticmethod
    async def get_all(offset: int, limit: int, session: AsyncSession,
                      search: Optional[str] = None,
                      status: Optional[str] = None,
                      role_id: Optional[int] = None):

        if offset < 0:
            raise ValidationException("Offset cannot be negative")

        if limit <= 0 or limit > 100:
            raise ValidationException("Maximum limit is 100")

        users = await repo.get_all_users(
            offset=offset,
            limit=limit,
            session=session,
            search=search,
            status=status,
            role_id=role_id
        )

        return await UserService._enforce_inactivity_policy_bulk(users, session)

    @staticmethod
    async def upload_avatar(user_id: int, file: UploadFile, session: AsyncSession) -> User:
        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException()

        new_url = await save_avatar_file(user_id, file)
        old_url = user.profile_image_url

        updated_user = await repo.update_profile_image(user, new_url, session)

        delete_avatar_file(old_url)

        return updated_user

    @staticmethod
    async def remove_avatar(user_id: int, session: AsyncSession) -> User:
        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException()

        old_url = user.profile_image_url

        updated_user = await repo.update_profile_image(user, None, session)

        delete_avatar_file(old_url)

        return updated_user

    @staticmethod
    async def update_user(user_id: int, data: UserUpdate, session: AsyncSession) -> User | None:
        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException("User not found.")

        if user.email != data.email:
            if await repo.get_by_email(data.email, session):
                raise DuplicateEmailException("Email address is already registered.")

        if user.nic_number != data.nic_number:
            if await repo.get_by_nic(data.nic_number, session):
                raise DuplicateNicException("NIC number is already registered.")

        return await repo.update_user(user, data, session)

    @staticmethod
    async def patch_user(user_id: int, data: UserPatch | UserProfileSelfPatch, session: AsyncSession,) -> User:
        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException("User not found.")

        new_email = getattr(data, "email", None)
        if new_email and new_email != user.email:
            if await repo.get_by_email(new_email, session):
                raise DuplicateEmailException()

        if data.nic_number and data.nic_number != user.nic_number:
            if await repo.get_by_nic(data.nic_number, session):
                raise DuplicateNicException()

        return await repo.patch_user(user, data, session)

    @staticmethod
    async def change_password(user_id: int, data: UserPasswordPatch, session: AsyncSession,):
        user = await repo.get_by_id(user_id, session)
        if user is None:
            raise UserNotFoundException()

        if not verify_password(data.current_password, user.password_hash):
            raise IncorrectPasswordException("Current password is incorrect.")

        password_hash = hash_password(password=data.new_password)

        return await repo.update_password(user,password_hash,session)

    @staticmethod
    async def update_role(user_id: int, data: UserRolePatch, session: AsyncSession):
        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException()

        return await repo.update_role(user, data.role_id, session)

    @staticmethod
    async def update_status(user_id: int, data: UserStatusPatch, session: AsyncSession) -> User:
        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException()

        if data.status not in ADMIN_ASSIGNABLE_STATUSES:
            raise InvalidStatusTransitionException(
                "Status can only be set to active, inactive, or suspended from here."
            )

        if user.status == data.status:
            return user

        return await repo.update_status(user, data.status, session)

    @staticmethod
    async def delete_user(user_id: int, session: AsyncSession):
        user = await repo.get_by_id(user_id, session)

        if user is None:
            raise UserNotFoundException()

        await repo.soft_delete(user, session)

    @staticmethod
    def _is_stale(user: User) -> bool:
        if user.status != UserStatus.ACTIVE:
            return False

        reference_date = user.last_login_at or user.created_at
        if reference_date is None:
            return False

        cutoff = datetime.now(UTC) - timedelta(days=INACTIVITY_THRESHOLD_DAYS)

        if reference_date.tzinfo is None:
            reference_date = reference_date.replace(tzinfo=UTC)

        return reference_date < cutoff

    @staticmethod
    async def _enforce_inactivity_policy(user: User, session: AsyncSession) -> User:
        if UserService._is_stale(user):
            return await repo.update_status(user, UserStatus.INACTIVE, session)

        return user

    @staticmethod
    async def _enforce_inactivity_policy_bulk(users: Sequence[User], session: AsyncSession) -> Sequence[User]:
        updated = []

        for user in users:
            updated.append(await UserService._enforce_inactivity_policy(user, session))

        return updated





