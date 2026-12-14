from typing import Optional, Sequence
import uuid as uuid_lib
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, UTC, date
from app.core import hash_password
from app.models import User, UserStatus
from app.schemas import UserCreate, UserUpdate, UserPatch,AuthUserCreate
from datetime import datetime, UTC

class UserRepository:

    @staticmethod
    async def create_auth_user(data: AuthUserCreate, session: AsyncSession) -> User:

        new_user = User(
            email=data.email,
            phone=data.phone,
            password_hash=hash_password(data.password),
            first_name=data.first_name,
            last_name=data.last_name,
            nic_number=data.nic_number,
            date_of_birth=data.date_of_birth,
            role_id=data.role_id,
            status=UserStatus.PENDING,
        )

        session.add(new_user)
        await session.flush()
        await session.commit()
        await session.refresh(new_user)

        return new_user

    @staticmethod
    async def get_by_verification_code(code: str, session: AsyncSession) -> Optional[User]:
        statement = select(User).where(
            User.email_verification_code == code,
            User.deleted_at.is_(None),
        )

        result = await session.execute(statement)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_reset_token_hash(token_hash: str, session: AsyncSession) -> Optional[User]:
        statement = select(User).where(
            User.password_reset_token_hash == token_hash,
            User.deleted_at.is_(None),
        )

        result = await session.execute(statement)

        return result.scalar_one_or_none()

    @staticmethod
    async def set_email_verification_code( user: User, code: Optional[str], expires_at: Optional[datetime], session: AsyncSession) -> User:
        user.email_verification_code = code
        user.email_verification_expires_at = expires_at

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def mark_email_verified(user: User, session: AsyncSession) -> User:
        user.is_email_verified = True
        user.email_verified_at = datetime.now(UTC)
        user.email_verification_code = None
        user.email_verification_expires_at = None

        if user.status == UserStatus.PENDING:
            user.status = UserStatus.ACTIVE

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def set_password_reset_token( user: User, token_hash: Optional[str], expires_at: Optional[datetime], session: AsyncSession) -> User:
        user.password_reset_token_hash = token_hash
        user.password_reset_expires_at = expires_at

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def reset_password(user: User, password_hash: str, session: AsyncSession) -> User:
        user.password_hash = password_hash
        user.password_reset_token_hash = None
        user.password_reset_expires_at = None

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def create_user(data: UserCreate, session: AsyncSession) -> User:
        hashed_password = hash_password(data.password)
        new_user = User(
            email=data.email,
            phone=data.phone,
            password_hash=hashed_password,
            first_name=data.first_name,
            last_name=data.last_name,
            nic_number=data.nic_number,
            date_of_birth=data.date_of_birth,
            profile_image_url=data.profile_image_url,
            role_id=data.role_id,
        )

        session.add(new_user)
        await session.flush()
        await session.commit()
        await session.refresh(new_user)

        return new_user

    @staticmethod
    async def get_by_id(user_id: int, session: AsyncSession) -> Optional[User]:
        sql_statement = select(User).where(User.id == user_id)
        result = await session.execute(sql_statement)

        user = result.scalar_one_or_none()

        if user is None:
            return None

        return user

    @staticmethod
    async def get_by_email(email: str, session: AsyncSession) -> Optional[User]:
        sql_statement = select(User).where(
            User.email == email,
            User.deleted_at.is_(None),
        )

        result = await session.execute(sql_statement)
        user = result.scalar_one_or_none()
        if user is None:
            return None

        return user

    @staticmethod
    async def get_by_nic(nic: str, session: AsyncSession) -> Optional[User]:
        sql_statement = select(User).where(
            User.nic_number == nic,
            User.deleted_at.is_(None),
        )

        result = await session.execute(sql_statement)
        return result.scalar_one_or_none()

    @staticmethod
    async def get_all_users(offset: int, limit: int, session: AsyncSession,
                            search: Optional[str] = None,
                            status: Optional[str] = None,
                            role_id: Optional[int] = None) -> Sequence[User]:
        query = select(User)
        if search:
            like = f"%{search}%"

            query = query.where(
                User.first_name.ilike(like) |
                User.email.ilike(like) |
                User.nic_number.ilike(like) |
                User.phone.ilike(like)
            )

        if status is not None:
            query = query.where(User.status == status)

        if role_id is not None:
            query = query.where(User.role_id == role_id)

        result = await session.execute(query.offset(offset).limit(limit))
        return result.scalars().all()

    @staticmethod
    async def update_user(user: User, data: UserUpdate, session: AsyncSession) -> Optional[User]:

        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(user, field, value)

        await session.flush()
        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def patch_user(user: User, data: UserPatch, session: AsyncSession) -> User:

        update_data = data.model_dump(
            exclude_unset=True,
            exclude_none=True,
        )

        for field, value in update_data.items():
            setattr(user, field, value)

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def update_password(user: User, password_hash: str, session: AsyncSession) -> User:

        user.password_hash = password_hash

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def update_profile_image(user: User, profile_image_url: str, session: AsyncSession) -> User:

        user.profile_image_url = profile_image_url

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def update_role(user: User, role_id: int, session: AsyncSession) -> User:

        user.role_id = role_id

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def update_status(user: User, status: UserStatus, session: AsyncSession) -> User:

        user.status = status

        await session.commit()
        await session.refresh(user)

        return user

    @staticmethod
    async def update_login(user: User, login_ip: Optional[str], session: AsyncSession) -> None:

        user.last_login_at = datetime.now(UTC)
        user.last_login_ip = login_ip
        user.failed_login_attempts = 0
        user.locked_until = None

        await session.commit()

    @staticmethod
    async def increment_failed_login(user: User, session: AsyncSession) -> None:

        user.failed_login_attempts += 1
        await session.commit()

    @staticmethod
    async def soft_delete(user: User, session: AsyncSession) -> None:

        await session.delete(user)
        user.deleted_at = datetime.now(UTC)
        await session.commit()

    @staticmethod
    async def get_by_supabase_id(supabase_user_id: uuid_lib.UUID | str, session: AsyncSession) -> Optional[User]:

        sql_statement = select(User).where(User.supabase_user_id == supabase_user_id,  User.deleted_at.is_(None))

        result = await session.execute(sql_statement)
        return result.scalar_one_or_none()

    @staticmethod
    async def create_oauth_user( email: str, supabase_user_id: uuid_lib.UUID | str, first_name: str,  last_name: str, role_id: int, session: AsyncSession,) -> User:

        new_user = User(
            email=email,
            supabase_user_id=supabase_user_id,
            password_hash=None,
            first_name=first_name,
            last_name=last_name,
            role_id=role_id,
            status=UserStatus.ACTIVE,
            is_email_verified=True,
            email_verified_at=datetime.now(UTC),
        )

        session.add(new_user)
        await session.flush()
        await session.commit()
        await session.refresh(new_user)

        return new_user

    @staticmethod
    async def link_supabase_id(user: User, supabase_user_id: uuid_lib.UUID | str, session: AsyncSession) -> User:

        user.supabase_user_id = supabase_user_id

        await session.commit()
        await session.refresh(user)

        return user
