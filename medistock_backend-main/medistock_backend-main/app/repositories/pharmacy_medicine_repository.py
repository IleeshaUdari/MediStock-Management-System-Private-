from typing import List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import PharmacyMedicine
from app.schemas import PharmacyMedicineCreate


class PharmacyMedicineRepository:
    @staticmethod
    async def create_medicine(pharmacy_medicine: PharmacyMedicineCreate, session: AsyncSession)-> PharmacyMedicine:
        pharmacy_medicine = PharmacyMedicine(**pharmacy_medicine.model_dump())
        session.add(pharmacy_medicine)
        await session.flush()
        await session.commit()
        await session.refresh(pharmacy_medicine)

        return pharmacy_medicine

    @staticmethod
    async def get_by_id(med_id: int, session: AsyncSession):
        query = select(PharmacyMedicine).where(PharmacyMedicine.id == med_id)
        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_all(
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20
    ) -> tuple[List[PharmacyMedicine], int]:

        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)


        count_query = select(func.count(PharmacyMedicine.id))

        count_result = await session.execute(count_query)
        total = count_result.scalar_one()

        offset = (page - 1) * page_size

        query = (
            select(PharmacyMedicine)
            .order_by(PharmacyMedicine.id.asc())
            .offset(offset)
            .limit(page_size)
        )
        result = await session.execute(query)
        pharmacy_medicines = list(result.scalars().all())

        return pharmacy_medicines, total

    @staticmethod
    async def get_by_pharmacy(
            pharmacy_id: int,
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20
    ) -> tuple[List[PharmacyMedicine], int]:
        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        count_query = select(func.count()).where(
            PharmacyMedicine.pharmacy_id == pharmacy_id
        )

        count_result = await session.execute(count_query)
        total = count_result.scalar_one()

        offset = (page - 1) * page_size

        query = (
            select(PharmacyMedicine)
            .where(PharmacyMedicine.pharmacy_id == pharmacy_id)
            .order_by(PharmacyMedicine.id.asc())
            .offset(offset)
            .limit(page_size)
        )
        result = await session.execute(query)
        pharmacy_medicines = list(result.scalars().all())

        return pharmacy_medicines, total

    @staticmethod
    async def get_by_medicine(
            medicine_id: int,
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20
    ) -> tuple[List[PharmacyMedicine], int]:
        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        count_query = select(func.count()).where(
            PharmacyMedicine.medicine_id == medicine_id
        )

        count_result = await session.execute(count_query)
        total = count_result.scalar_one()

        offset = (page - 1) * page_size

        query = (
            select(PharmacyMedicine)
            .where(PharmacyMedicine.medicine_id == medicine_id)
            .order_by(PharmacyMedicine.id.asc())
            .offset(offset)
            .limit(page_size)
        )
        result = await session.execute(query)
        pharmacy_medicines = list(result.scalars().all())

        return pharmacy_medicines, total

    @staticmethod
    async def get_by_pharmacy_and_medicine(
            pharmacy_id: int,
            medicine_id: int,
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20
    ) -> tuple[List[PharmacyMedicine], int]:
        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        count_query = select(func.count()).where(
            PharmacyMedicine.pharmacy_id == pharmacy_id,
            PharmacyMedicine.medicine_id == medicine_id
        )
        count_result = await session.execute(count_query)
        total = count_result.scalar_one()

        offset = (page - 1) * page_size

        query = (
            select(PharmacyMedicine)
            .where(PharmacyMedicine.pharmacy_id == pharmacy_id, PharmacyMedicine.medicine_id == medicine_id,)
            .order_by(PharmacyMedicine.id.asc())
            .offset(offset)
            .limit(page_size)
        )
        result = await session.execute(query)
        pharmacy_medicines = list(result.scalars().all())

        return pharmacy_medicines, total

    @staticmethod
    async def get_by_unique_fields(
            pharmacy_id: int,
            medicine_id: int,
            batch_number: str | None,
            sku: str | None,
            session: AsyncSession,
    ) -> PharmacyMedicine | None:
        query = select(PharmacyMedicine).where(
            PharmacyMedicine.pharmacy_id == pharmacy_id,
            PharmacyMedicine.medicine_id == medicine_id,)

        if batch_number is None:
            query = query.where(PharmacyMedicine.batch_number.is_(None))
        else:
            query = query.where(PharmacyMedicine.batch_number == batch_number)

        if sku is None:
            query = query.where(PharmacyMedicine.sku.is_(None))
        else:
            query = query.where(PharmacyMedicine.sku == sku)

        result = await session.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def update_medicine(pharmacy_medicine: PharmacyMedicine, update_data: dict, session: AsyncSession) -> PharmacyMedicine:
        for field, value in update_data.items():
            setattr(pharmacy_medicine, field, value)

        await session.flush()
        await session.refresh(pharmacy_medicine)

        return pharmacy_medicine

    @staticmethod
    async def delete(med_id: int, session: AsyncSession) -> bool:
        result = await session.execute(select(PharmacyMedicine).where(PharmacyMedicine.id == med_id))

        pharmacy_medicine = result.scalar_one_or_none()

        if pharmacy_medicine is None:
            return False

        await session.delete(pharmacy_medicine)
        await session.flush()
        await session.commit()
        return True



