from fastapi import APIRouter, Depends, File, Form, Request, Response, UploadFile
from starlette.exceptions import HTTPException
from starlette import status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.deps import get_current_user
from app.core.envelop import EnvelopeRoute
from app.core.settings import settings
from app.database import get_db
from app.exceptions import *
from app.models import User
from app.schemas.auth_schema import AuthResponse, CustomerRegisterRequest,  ForgotPasswordRequest, LoginRequest,MessageResponse, OAuthExchangeRequest, PharmacyRegisterRequest,  ResetPasswordRequest, VerifyEmailOtpRequest
from app.services.auth_service import AuthService

router = APIRouter( prefix="/api/v1/auth", tags=["Auth"], route_class=EnvelopeRoute)

REFRESH_COOKIE_NAME = "refresh_token"
REFRESH_COOKIE_PATH = "/api/v1/auth"
REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30


def _set_refresh_cookie(response: Response, raw_refresh_token: str) -> None:

    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=raw_refresh_token,
        max_age=REFRESH_COOKIE_MAX_AGE,
        httponly=True,
        secure=not settings.DEBUG,
        samesite="lax",
        path=REFRESH_COOKIE_PATH,
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(key=REFRESH_COOKIE_NAME, path=REFRESH_COOKIE_PATH)


@router.post("/login", response_model=AuthResponse, status_code=status.HTTP_200_OK)
async def login(data: LoginRequest, request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    try:
        result, raw_refresh_token = await AuthService.login(
            data.email, data.password, request.client.host if request.client else None, db,
        )

        _set_refresh_cookie(response, raw_refresh_token)

        return result

    except InvalidCredentialsException as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))

    except AccountLockedException as e:
        raise HTTPException(status_code=status.HTTP_423_LOCKED, detail=str(e))

    except AccountNotActiveException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))


@router.post("/register/customer", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register_customer( data: CustomerRegisterRequest, response: Response, db: AsyncSession = Depends(get_db)):
    try:
        result, raw_refresh_token = await AuthService.register_customer(data, db)
        _set_refresh_cookie(response, raw_refresh_token)

        return result

    except (DuplicateEmailException, DuplicateNicException) as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.post("/register/pharmacy", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register_pharmacy( response: Response, payload: str = Form(...),  nmra_document: UploadFile | None = File(default=None), business_registration_document: UploadFile | None = File(default=None), db: AsyncSession = Depends(get_db)):
    try:
        data = PharmacyRegisterRequest.model_validate_json(payload)
    except Exception:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail="Invalid registration payload.")

    try:
        result, raw_refresh_token = await AuthService.register_pharmacy(data, nmra_document, business_registration_document, db)

        _set_refresh_cookie(response, raw_refresh_token)

        return result

    except (DuplicateEmailException, DuplicateNicException) as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    except InvalidFileException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/refresh", response_model=AuthResponse, status_code=status.HTTP_200_OK)
async def refresh( request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    raw_refresh_token = request.cookies.get(REFRESH_COOKIE_NAME)

    try:
        result, new_raw_refresh_token = await AuthService.refresh(raw_refresh_token, db)
        _set_refresh_cookie(response, new_raw_refresh_token)

        return result

    except InvalidRefreshTokenException as e:
        _clear_refresh_cookie(response)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))


@router.post("/logout", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def logout( request: Request, response: Response,  db: AsyncSession = Depends(get_db)):
    raw_refresh_token = request.cookies.get(REFRESH_COOKIE_NAME)

    await AuthService.logout(raw_refresh_token, db)
    _clear_refresh_cookie(response)

    return MessageResponse(message="Logged out.")


@router.post("/forgot-password", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def forgot_password( data: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    await AuthService.forgot_password(data.email, db)

    return MessageResponse(message="If that email is registered, a reset link has been sent.")


@router.post("/reset-password", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def reset_password(data: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    try:
        await AuthService.reset_password(data.token, data.new_password, db)
        return MessageResponse(message="Password has been reset.")

    except InvalidResetTokenException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/verify-email/otp", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def verify_email_otp( data: VerifyEmailOtpRequest, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        await AuthService.verify_email_otp(current_user, data.code, db)
        return MessageResponse(message="Email verified.")

    except InvalidOtpException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    except EmailAlreadyVerifiedException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.post("/verify-email/resend", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def resend_verification_email(current_user: User = Depends(get_current_user),  db: AsyncSession = Depends(get_db)):
    try:
        await AuthService.resend_verification_email(current_user, db)
        return MessageResponse(message="Verification email sent.")

    except EmailAlreadyVerifiedException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.post("/oauth/exchange", response_model=AuthResponse, status_code=status.HTTP_200_OK)
async def exchange_oauth_session(data: OAuthExchangeRequest, response: Response, db: AsyncSession = Depends(get_db)):
    try:
        result, raw_refresh_token = await AuthService.exchange_oauth_session(
            data.provider, data.supabase_access_token, db,
        )

        _set_refresh_cookie(response, raw_refresh_token)

        return result

    except InvalidCredentialsException as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))

    except AccountNotActiveException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))
