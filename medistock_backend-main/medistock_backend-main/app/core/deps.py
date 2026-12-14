from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import decode_access_token
from app.database import get_db
from app.models import User, UserRoleId
from app.repositories.user_repository import UserRepository

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)

async def get_current_user(token: str | None = Depends(oauth2_scheme), db: AsyncSession = Depends(get_db),) -> User:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials.",
    )

    if not token:
        raise credentials_error

    payload = decode_access_token(token)

    if payload is None or "sub" not in payload:
        raise credentials_error

    try:
        user_id = int(payload["sub"])
    except (TypeError, ValueError):
        raise credentials_error

    user = await UserRepository.get_by_id(user_id, db)

    if user is None or user.deleted_at is not None:
        raise credentials_error

    return user

async def require_admin( current_user: User = Depends(get_current_user)) -> User:
    if current_user.role_id != UserRoleId.ADMIN:
        raise HTTPException( status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")

    return current_user


async def require_customer(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role_id != UserRoleId.CUSTOMER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,  detail="Customer access required.")

    return current_user