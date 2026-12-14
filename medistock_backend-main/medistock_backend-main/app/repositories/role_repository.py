from datetime import datetime
from typing import List

from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.role_model import Role
from app.schemas import RoleCreate, RoleUpdate


class RoleRepository:
    @staticmethod
    async def role_create(role_data: RoleCreate, session: AsyncSession) -> Role:
        role = Role(
            name=role_data.name,
            description=role_data.description,
        )

        session.add(role)

        await session.flush()
        await session.refresh(role)

        return role

    @staticmethod
    async def get_by_id(role_id: int, session: AsyncSession, include_deleted: bool = False):
        query = select(Role).where(Role.id == role_id)

        if not include_deleted:
            query = query.where(Role.deleted_at.is_(None))

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_name(name: str, session: AsyncSession, include_deleted: bool = False):
        query = select(Role).where(
            func.lower(Role.name) == name.strip().lower()
        )

        if not include_deleted:
            query = query.where(Role.deleted_at.is_(None))

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_all(
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20,
            search: str | None = None,
            include_deleted: bool = False
    ) -> tuple[List[Role], int]:
        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        conditions = []

        if not include_deleted:
            conditions.append(Role.deleted_at.is_(None))

        if search:
            search_term = f"%{search.strip()}%"

            conditions.append(
                or_(
                    Role.name.ilike(search_term),
                    Role.description.ilike(search_term),
                )
            )

        count_query = select(func.count(Role.id))

        if conditions:
            count_query = count_query.where(*conditions)

        count_result = await session.execute(count_query)
        total = count_result.scalar_one()

        offset = (page - 1) * page_size

        query = (
            select(Role)
            .where(*conditions)
            .order_by(Role.id.asc())
            .offset(offset)
            .limit(page_size)
        )

        result = await session.execute(query)

        roles = list(result.scalars().all())

        return roles, total

    @staticmethod
    async def role_update(role: Role, role_data: RoleUpdate, session: AsyncSession) -> Role:
        if role_data.name is not None:
            role.name = role_data.name

        if role_data.description is not None:
            role.description = role_data.description

        await session.flush()
        await session.refresh(role)

        return role

    @staticmethod
    async def delete_role(role: Role, session: AsyncSession) -> Role:
        role.deleted_at = datetime.utcnow()

        await session.flush()
        await session.refresh(role)

        return role

    @staticmethod
    async def restore_role(role: Role, session: AsyncSession) -> Role:
        role.deleted_at = None

        await session.flush()
        await session.refresh(role)

        return role

    @staticmethod
    async def exists_by_name(
            name: str,
            session: AsyncSession,
            exclude_id: int | None = None,
            include_deleted: bool = False
    ) -> bool:
        query = select(Role.id).where(
            func.lower(Role.name) == name.strip().lower()
        )
        if not include_deleted:
            query = query.where(Role.deleted_at.is_(None))

        if exclude_id is not None:
            query = query.where(Role.id != exclude_id)

        query = query.limit(1)

        result = await session.execute(query)

        return result.scalar_one_or_none() is not None