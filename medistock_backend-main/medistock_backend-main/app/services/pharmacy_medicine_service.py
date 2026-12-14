from datetime import date
from typing import List

from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import PharmacyNotFoundException, MedicineNotFoundException, InvalidExpiryDateException, \
    InvalidDiscountPriceException, PharmacyMedicineAlreadyExistsException, PharmacyMedicineNotFoundException
from app.models import Pharmacy, Medicine, PharmacyMedicine
from app.repositories import (
    PharmacyMedicineRepository,
    MedicineRepository
)
from app.schemas import (
    PharmacyMedicineCreate,
    PharmacyMedicineUpdate,
)


class PharmacyMedicineService:

    @staticmethod
    async def create_pharmacy_medicine(
        pharmacy_medicine_data: PharmacyMedicineCreate,
        session: AsyncSession,
    ) -> PharmacyMedicine:

        pharmacy = await session.get(
            Pharmacy,
            pharmacy_medicine_data.pharmacy_id,
        )

        if pharmacy is None:
            raise PharmacyNotFoundException(
                pharmacy_medicine_data.pharmacy_id
            )

        medicine = await MedicineRepository.get_by_id(
            pharmacy_medicine_data.medicine_id,session
        )

        if medicine is None:
            raise MedicineNotFoundException(
                pharmacy_medicine_data.medicine_id
            )

        if pharmacy_medicine_data.expiry_date <= date.today():
            raise InvalidExpiryDateException()

        if (
            pharmacy_medicine_data.discount_price is not None
            and pharmacy_medicine_data.discount_price
            > pharmacy_medicine_data.price
        ):
            raise InvalidDiscountPriceException()

        existing = await PharmacyMedicineRepository.get_by_unique_fields(
            pharmacy_id=pharmacy_medicine_data.pharmacy_id,
            medicine_id=pharmacy_medicine_data.medicine_id,
            batch_number=pharmacy_medicine_data.batch_number,
            sku=pharmacy_medicine_data.sku,
            session=session,
        )

        if existing is not None:
            raise PharmacyMedicineAlreadyExistsException()

        return await PharmacyMedicineRepository.create_medicine(
            pharmacy_medicine=pharmacy_medicine_data,
            session=session,
        )

    @staticmethod
    async def get_pharmacy_medicine_by_id(
        med_id: int,
        session: AsyncSession,
    ) -> PharmacyMedicine:

        pharmacy_medicine = (
            await PharmacyMedicineRepository.get_by_id(
                med_id=med_id,
                session=session,
            )
        )

        if pharmacy_medicine is None:
            raise PharmacyMedicineNotFoundException(med_id)

        return pharmacy_medicine

    @staticmethod
    async def get_all_pharmacy_medicines(
        session: AsyncSession,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[PharmacyMedicine], int]:

        return await PharmacyMedicineRepository.get_all(
            session=session,
            page=page,
            page_size=page_size,
        )

    @staticmethod
    async def get_medicines_by_pharmacy(
        pharmacy_id: int,
        session: AsyncSession,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[PharmacyMedicine], int]:

        pharmacy = await session.get(
            Pharmacy,
            pharmacy_id,
        )

        if pharmacy is None:
            raise PharmacyNotFoundException(pharmacy_id)

        return await PharmacyMedicineRepository.get_by_pharmacy(
            pharmacy_id=pharmacy_id,
            session=session,
            page=page,
            page_size=page_size,
        )

    @staticmethod
    async def get_pharmacies_by_medicine(
        medicine_id: int,
        session: AsyncSession,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[PharmacyMedicine], int]:

        medicine = await session.get(
            Medicine,
            medicine_id,
        )

        if medicine is None:
            raise MedicineNotFoundException(medicine_id)

        return await PharmacyMedicineRepository.get_by_medicine(
            medicine_id=medicine_id,
            session=session,
            page=page,
            page_size=page_size,
        )

    @staticmethod
    async def get_by_pharmacy_and_medicine(
        pharmacy_id: int,
        medicine_id: int,
        session: AsyncSession,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[PharmacyMedicine], int]:

        pharmacy = await session.get(
            Pharmacy,
            pharmacy_id,
        )

        if pharmacy is None:
            raise PharmacyNotFoundException(pharmacy_id)

        medicine = await session.get(
            Medicine,
            medicine_id,
        )

        if medicine is None:
            raise MedicineNotFoundException(medicine_id)

        return await PharmacyMedicineRepository.get_by_pharmacy_and_medicine(
            pharmacy_id=pharmacy_id,
            medicine_id=medicine_id,
            session=session,
            page=page,
            page_size=page_size,
        )

    @staticmethod
    async def update_pharmacy_medicine(
        med_id: int,
        pharmacy_medicine_data: PharmacyMedicineUpdate,
        session: AsyncSession,
    ) -> PharmacyMedicine:

        pharmacy_medicine = (
            await PharmacyMedicineRepository.get_by_id(
                med_id=med_id,
                session=session,
            )
        )

        if pharmacy_medicine is None:
            raise PharmacyMedicineNotFoundException(med_id)

        update_data = pharmacy_medicine_data.model_dump(
            exclude_unset=True
        )

        if "expiry_date" in update_data:
            if update_data["expiry_date"] <= date.today():
                raise InvalidExpiryDateException()

        final_price = update_data.get(
            "price",
            pharmacy_medicine.price,
        )

        final_discount_price = update_data.get(
            "discount_price",
            pharmacy_medicine.discount_price,
        )

        if (
            final_discount_price is not None
            and final_discount_price > final_price
        ):
            raise InvalidDiscountPriceException()

        updated_pharmacy_medicine = (
            await PharmacyMedicineRepository.update_medicine(
                pharmacy_medicine=pharmacy_medicine,
                update_data=update_data,
                session=session,
            )
        )

        await session.commit()
        await session.refresh(updated_pharmacy_medicine)

        return updated_pharmacy_medicine

    @staticmethod
    async def delete_pharmacy_medicine(
        med_id: int,
        session: AsyncSession,
    ) -> bool:

        deleted = await PharmacyMedicineRepository.delete(
            med_id=med_id,
            session=session,
        )

        if not deleted:
            raise PharmacyMedicineNotFoundException(med_id)

        return True
