from typing import List

from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import DuplicateMedicineException, MedicineNotFoundException, MedicineAlreadyDeletedExceptions
from app.models import Medicine
from app.repositories.medicine_repository import MedicineRepository
from app.schemas import MedicineCreate, MedicineDetail, MedicineUpdate, MedicineResponse


class MedicineService:
    @staticmethod
    async def create_medicine(data: MedicineCreate, session: AsyncSession) -> Medicine:
        existing = await MedicineRepository.get_by_name(data.name, session)
        if existing:
            raise DuplicateMedicineException(f"Medicine '{data.name}' already exists.")

        medicine = await MedicineRepository.create_medicine(
            data=data,
            session=session,
        )

        await session.commit()
        return medicine

    @staticmethod
    async def get_by_id(
            med_id: int,
            session: AsyncSession,
            include_deleted: bool = False,
            include_details: bool = False
    ):
        medicine = await MedicineRepository.get_by_id(
            med_id=med_id,
            session=session,
            include_deleted=include_deleted,
            include_details=include_details
        )

        if medicine is None:
            raise MedicineNotFoundException(
                f"Medicine with ID {med_id} not found."
            )

        return medicine

    @staticmethod
    async def get_medicine_detail(
            med_id: int,
            session: AsyncSession
    ) -> Medicine:

        medicine = await MedicineRepository.get_by_id(
            med_id,
            session,
            include_details=True,
        )

        if not medicine:
            raise MedicineNotFoundException()

        return medicine

    @staticmethod
    async def get_all_medicine(
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20,
            search: str | None = None,
            include_deleted: bool = False,
            include_inactive: bool = False
    ) -> tuple[List[Medicine], int]:

        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        if search is not None:
            search = search.strip()

            if not search:
                search = None

        medicine, total = await MedicineRepository.get_all(
            session=session,
            page=page,
            page_size=page_size,
            search=search,
            include_deleted=include_deleted,
            include_inactive=include_inactive
        )

        return medicine, total

    @staticmethod
    async def update_medicine(
            med_id: int,
            data: MedicineUpdate,
            session: AsyncSession,
    ) -> Medicine:

        medicine = await MedicineRepository.get_by_id(med_id, session)

        if not medicine:
            raise MedicineNotFoundException(
                f"Medicine with ID {med_id} not found."
            )

        update_data = data.model_dump(
            exclude_unset=True
        )

        # Check duplicate name when changing name
        if "name" in update_data:
            existing = await MedicineRepository.get_by_name(
                update_data["name"],
                session
            )

            if existing and existing.id != med_id:
                raise DuplicateMedicineException()

        return await MedicineRepository.update_medicine(
            medicine,
            update_data,
            session
        )

    @staticmethod
    async def delete_medicine(med_id: int, session: AsyncSession) -> Medicine:
        medicine = await MedicineRepository.get_by_id(
            med_id=med_id,
            session=session,
            include_deleted=False,
        )

        if medicine is None:
            raise MedicineNotFoundException(
                f"Medicine with ID {med_id} not found."
            )

        if medicine.deleted_at is not None:
            raise MedicineAlreadyDeletedExceptions(
                f"Medicine with ID {med_id} is already deleted."
            )

        medicine = await MedicineRepository.delete_role(
            medicine=medicine,
            session=session,
        )

        await session.commit()

        return medicine

    @staticmethod
    async def restore_medicine(med_id: int, session: AsyncSession) -> Medicine:
        medicine = await MedicineRepository.get_by_id(
            med_id=med_id,
            session=session,
            include_deleted=False,
        )

        if medicine is None:
            raise MedicineNotFoundException(
                f"Medicine with ID {med_id} not found."
            )

        if medicine.deleted_at is not None:
            raise MedicineAlreadyDeletedExceptions(
                f"Medicine with ID {med_id} is already deleted."
            )

        name_exists = await medicine.exists_by_name(
            name=medicine.name,
            session=session,
            exclude_id=medicine.id,
            include_deleted=False,
        )

        if name_exists:
            raise DuplicateMedicineException(
                f"Cannot restore role '{medicine.name}'. "
                "Another active role already uses this name."
            )

        medicine = await MedicineRepository.restore_role(
            medicine=medicine,
            session=session,
        )

        await session.commit()

        return medicine

    @staticmethod
    async def get_by_category(
            category_id: int,
            session: AsyncSession,
            page: int = 1,
            page_size: int = 20,
    ) -> tuple[List[Medicine], int]:
        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        medicine, total = await MedicineRepository.get_by_category(
            category_id=category_id,
            session=session,
            page=page,
            page_size=page_size
        )

        return medicine, total


