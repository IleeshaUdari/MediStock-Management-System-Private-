from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import DuplicateRoleException, RoleNotFoundException, RoleAlreadyDeletedExceptions
from app.models.role_model import Role
from app.repositories import RoleRepository as repo
from app.schemas import RoleUpdate


class RoleService:
    @staticmethod
    async def create_role(role_data, session: AsyncSession) -> Role:
        existing = await repo.exists_by_name(
            name=role_data.name,
            session=session,
            include_deleted=True
        )
        if existing:
            raise DuplicateRoleException(f"Role '{role_data.name}' already exists.")

        role = await repo.role_create(
            role_data=role_data,
            session=session,
        )

        await session.commit()
        return role

    @staticmethod
    async def get_by_id(role_id: int, session: AsyncSession, include_deleted: bool = False):
        role = await repo.get_by_id(
            role_id=role_id,
            session=session,
            include_deleted=include_deleted,
        )

        if role is None:
            raise RoleNotFoundException(
                f"Role with ID {role_id} not found."
            )

        return role

    @staticmethod
    async def update_role(role_id: int, role_data: RoleUpdate, session: AsyncSession) -> Role:
        role = await repo.get_by_id(
            role_id=role_id,
            session=session,
            include_deleted=False,
        )

        if role is None:
            raise RoleNotFoundException(
                f"Role with ID {role_id} not found."
            )

        if role_data.name is not None:
            name_exists = await repo.exists_by_name(
                name=role_data.name,
                session=session,
                exclude_id=role.id,
                include_deleted=True
            )

            if name_exists:
                raise DuplicateRoleException(
                    f"Role '{role_data.name}' already exists."
                )

        role = await repo.role_update(
            role=role,
            role_data=role_data,
            session=session,
        )

        await session.commit()

        return role

    @staticmethod
    async def delete_role(role_id: int, session: AsyncSession):
        role = await repo.get_by_id(
            role_id=role_id,
            session=session,
            include_deleted=False,
        )

        if role is None:
            raise RoleNotFoundException(
                f"Role with ID {role_id} not found."
            )

        if role.deleted_at is not None:
            raise RoleAlreadyDeletedExceptions(
                f"Role with ID {role_id} is already deleted."
            )

        role = await repo.delete_role(
            role=role,
            session=session,
        )

        await session.commit()

        return role

    @staticmethod
    async def restore_role(role_id: int, session: AsyncSession) -> Role:
        role = await repo.get_by_id(
            role_id=role_id,
            session=session,
            include_deleted=False,
        )

        if role is None:
            raise RoleNotFoundException(
                f"Role with ID {role_id} not found."
            )

        if role.deleted_at is not None:
            raise RoleAlreadyDeletedExceptions(
                f"Role with ID {role_id} is already deleted."
            )

        name_exists = await repo.exists_by_name(
            name=role.name,
            session=session,
            exclude_id=role.id,
            include_deleted=False,
        )

        if name_exists:
            raise DuplicateRoleException(
                f"Cannot restore role '{role.name}'. "
                "Another active role already uses this name."
            )

        role = await repo.restore_role(
            role=role,
            session=session,
        )

        await session.commit()

        return role

    @staticmethod
    async def get_all_roles(
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20,
            search: str | None = None,
            include_deleted: bool = False,
    ) -> tuple[list[Role], int]:

        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        if search is not None:
            search = search.strip()

            if not search:
                search = None

        roles, total = await repo.get_all(
            session=session,
            page=page,
            page_size=page_size,
            search=search,
            include_deleted=include_deleted,
        )

        return roles, total


