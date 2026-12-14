from datetime import datetime
from typing import List

from sqlalchemy import select, or_, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import Medicine, Category
from app.schemas import MedicineCreate


class MedicineRepository:
    @staticmethod
    async def create_medicine(data: MedicineCreate, session: AsyncSession) -> Medicine:
        medicine = Medicine(**data.model_dump())
        session.add(medicine)
        await session.flush()
        await session.commit()
        await session.refresh(medicine)

        return medicine

    @staticmethod
    async def get_by_id(
            med_id: int,
            session: AsyncSession,
            include_details: bool = False,
            include_deleted: bool = False
    ):
        query = select(Medicine).where(Medicine.id == med_id)

        if not include_deleted:
            query = query.where(Medicine.deleted_at.is_(None))

        if include_details:
            query = query.options(
                selectinload(Medicine.category),
                selectinload(Medicine.medicine_category),
                selectinload(Medicine.images),
                selectinload(Medicine.reviews),
            )

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_all(
        session: AsyncSession,
        page: int = 1,
        page_size: int = 20,
        search: str | None = None,
        include_deleted: bool = False,
        include_inactive: bool = False
    ) -> tuple[List[Medicine], int]:

        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        conditions = []

        if not include_deleted:
            conditions.append(Medicine.deleted_at.is_(None))

        if not include_inactive:
            conditions.append(Medicine.is_active.is_(True))

        if search:
            search_term = f"%{search.strip()}%"

            conditions.append(
                or_(
                    Medicine.name.ilike(search_term)
                    | Medicine.generic_name.ilike(search_term)
                    | Medicine.brand.ilike(search_term)
                )
            )
        count_query = select(func.count(Medicine.id))
        if conditions:
            count_query = count_query.where(*conditions)

        count_result = await session.execute(count_query)
        total = count_result.scalar_one()

        offset = (page - 1) * page_size

        query = (
            select(Medicine)
            .where(*conditions)
            .order_by(Medicine.id.asc())
            .offset(offset)
            .limit(page_size)
        )

        result = await session.execute(query)

        medicines = list(result.scalars().all())

        return medicines, total

    @staticmethod
    async def get_by_name(name: str, session: AsyncSession) -> Medicine | None:

        query = select(Medicine).where(
            Medicine.name == name,
            Medicine.deleted_at.is_(None),
        )

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_category(
        category_id: int,
        session: AsyncSession,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[Medicine], int]:

        count_query = select(func.count(Medicine.category_id))

        count_result = await session.execute(count_query)
        total = count_result.scalar_one()

        offset = (page - 1) * page_size

        query = (
            select(Medicine)
            .where(
                Medicine.category_id == category_id,
                Medicine.deleted_at.is_(None),
                Medicine.is_active.is_(True),
            )
            .order_by(Medicine.name)
            .offset(offset)
            .limit(page_size)
        )

        result = await session.execute(query)

        roles = list(result.scalars().all())

        return roles, total

    @staticmethod
    async def update_medicine(medicine: Medicine, update_data: dict, session: AsyncSession) -> Medicine:
        for field, value in update_data.items():
            setattr(medicine, field, value)

        await session.flush()
        await session.refresh(medicine)

        return medicine

    @staticmethod
    async def delete_role(medicine: Medicine, session: AsyncSession) -> Medicine:
        medicine.deleted_at = datetime.utcnow()
        medicine.is_active = False

        await session.flush()
        await session.refresh(medicine)

        return medicine

    @staticmethod
    async def restore_role(medicine: Medicine, session: AsyncSession) -> Medicine:
        medicine.deleted_at = None
        medicine.is_active = True

        await session.flush()
        await session.refresh(medicine)

        return medicine

    @staticmethod
    async def exists_by_id(medicine_id: int, session: AsyncSession,) -> bool:

        query = select(Medicine.id).where(
            Medicine.id == medicine_id,
            Medicine.deleted_at.is_(None),
        )

        result = await session.execute(query)

        return result.scalar_one_or_none() is not None

    @staticmethod
    async def name_exists(name: str, session: AsyncSession, exclude_id: int | None = None) -> bool:

        query = select(Medicine.id).where(
            Medicine.name == name,
            Medicine.deleted_at.is_(None),
        )

        if exclude_id is not None:
            query = query.where(
                Medicine.id != exclude_id
            )

        result = await session.execute(query)

        return result.scalar_one_or_none() is not None





