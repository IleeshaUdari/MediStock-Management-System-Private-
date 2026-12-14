from datetime import datetime, timedelta, UTC
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import RefreshToken

class RefreshTokenRepository:

    @staticmethod
    async def create_token(user_id: int, token_hash: str, ttl_days: int, session: AsyncSession) -> RefreshToken:

        token = RefreshToken(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=datetime.now(UTC) + timedelta(days=ttl_days),
        )

        session.add(token)
        await session.commit()
        await session.refresh(token)

        return token

    @staticmethod
    async def get_by_hash(token_hash: str, session: AsyncSession) -> Optional[RefreshToken]:
        statement = select(RefreshToken).where(RefreshToken.token_hash == token_hash)
        result = await session.execute(statement)

        return result.scalar_one_or_none()

    @staticmethod
    async def revoke(token: RefreshToken, session: AsyncSession) -> None:
        token.revoked_at = datetime.now(UTC)
        await session.commit()

    @staticmethod
    async def revoke_all_for_user(user_id: int, session: AsyncSession) -> None:
        statement = select(RefreshToken).where(
            RefreshToken.user_id == user_id,
            RefreshToken.revoked_at.is_(None),
        )

        result = await session.execute(statement)

        for token in result.scalars().all():
            token.revoked_at = datetime.now(UTC)

        await session.commit()