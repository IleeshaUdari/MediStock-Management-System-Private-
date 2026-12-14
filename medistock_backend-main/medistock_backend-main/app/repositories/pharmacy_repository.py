from typing import Optional, Sequence
from sqlalchemy import select, or_, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models import Pharmacy, PharmacyStatus
from app.schemas.auth_schema import PharmacyRegisterRequest
from app.schemas.pharmacy_schema import PharmacyCreateByAdmin, PharmacyUpdate

class PharmacyRepository:
    @staticmethod
    async def create_pharmacy(owner_user_id: int, data: PharmacyRegisterRequest, nmra_document_url: Optional[str],  business_registration_document_url: Optional[str],  session: AsyncSession) -> Pharmacy:

        pharmacy = Pharmacy(
            owner_user_id=owner_user_id,
            pharmacy_name=data.pharmacy_name,
            pharmacy_registration_no=data.pharmacy_registration_no,
            nmra_license_number=data.nmra_license_number,
            business_email=data.business_email,
            business_phone=data.business_phone,
            description=data.description,
            open_24_hours=data.open_24_hours,
            delivery_available=data.delivery_available,
            additional_address_line1=data.additional_address_line1,
            additional_address_line2=data.additional_address_line2,
            additional_city=data.additional_city,
            additional_district=data.additional_district,
            additional_postal_code=data.additional_postal_code,
            latitude=data.latitude,
            longitude=data.longitude,
            nmra_document_url=nmra_document_url,
            business_registration_document_url=business_registration_document_url,
        )

        session.add(pharmacy)
        await session.flush()
        await session.commit()
        await session.refresh(pharmacy)

        return pharmacy

    @staticmethod
    async def get_by_registration_or_license(registration_no: str, license_number: str, session: AsyncSession) -> Optional[Pharmacy]:

        statement = select(Pharmacy).where(
            or_(
                Pharmacy.pharmacy_registration_no == registration_no,
                Pharmacy.nmra_license_number == license_number,
            )
        )

        result = await session.execute(statement)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_owner_id(owner_user_id: int, session: AsyncSession) -> Optional[Pharmacy]:
        statement = select(Pharmacy).where(Pharmacy.owner_user_id == owner_user_id)
        result = await session.execute(statement)

        return result.scalar_one_or_none()


    @staticmethod
    async def get_by_id(pharmacy_id: int, session: AsyncSession) -> Optional[Pharmacy]:
        statement = select(Pharmacy)  .options(selectinload(Pharmacy.owner)).where(Pharmacy.id == pharmacy_id)

        result = await session.execute(statement)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_all_pharmacies(
        offset: int,
        limit: int,
        session: AsyncSession,
        search: Optional[str] = None,
        status: Optional[str] = None,
    ) -> Sequence[Pharmacy]:
        query = select(Pharmacy).options(selectinload(Pharmacy.owner))

        if search:
            like = f"%{search}%"
            query = query.where(
                Pharmacy.pharmacy_name.ilike(like)
                | Pharmacy.pharmacy_registration_no.ilike(like)
                | Pharmacy.nmra_license_number.ilike(like)
                | Pharmacy.business_email.ilike(like)
            )

        if status is not None:
            query = query.where(Pharmacy.status == status)

        query = query.order_by(Pharmacy.created_at.desc())

        result = await session.execute(query.offset(offset).limit(limit))

        return result.scalars().all()

    @staticmethod
    async def count_by_status(status: Optional[str], session: AsyncSession) -> int:
        query = select(func.count(Pharmacy.id))

        if status is not None:
            query = query.where(Pharmacy.status == status)

        result = await session.execute(query)

        return int(result.scalar_one())

    @staticmethod
    async def create_by_admin(data: PharmacyCreateByAdmin, session: AsyncSession) -> Pharmacy:
        pharmacy = Pharmacy(
            owner_user_id=data.owner_user_id,
            pharmacy_name=data.pharmacy_name,
            pharmacy_registration_no=data.pharmacy_registration_no,
            nmra_license_number=data.nmra_license_number,
            business_email=data.business_email,
            business_phone=data.business_phone,
            description=data.description,
            open_24_hours=data.open_24_hours,
            delivery_available=data.delivery_available,
            additional_address_line1=data.additional_address_line1,
            additional_address_line2=data.additional_address_line2,
            additional_city=data.additional_city,
            additional_district=data.additional_district,
            additional_postal_code=data.additional_postal_code,
            latitude=data.latitude,
            longitude=data.longitude,
            nmra_document_url=data.nmra_document_url,
            business_registration_document_url=data.business_registration_document_url,
            status=PharmacyStatus.PENDING,
        )

        session.add(pharmacy)
        await session.flush()
        await session.commit()
        await session.refresh(pharmacy)
        await session.refresh(pharmacy, attribute_names=["owner"])

        return pharmacy

    @staticmethod
    async def update_pharmacy(pharmacy: Pharmacy, data: PharmacyUpdate, session: AsyncSession) -> Pharmacy:
        update_data = data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(pharmacy, field, value)

        await session.commit()
        await session.refresh(pharmacy)
        await session.refresh(pharmacy, attribute_names=["owner"])

        return pharmacy

    @staticmethod
    async def update_status(pharmacy: Pharmacy, status: PharmacyStatus, session: AsyncSession) -> Pharmacy:
        pharmacy.status = status

        await session.commit()
        await session.refresh(pharmacy)
        await session.refresh(pharmacy, attribute_names=["owner"])

        return pharmacy

    @staticmethod
    async def delete_pharmacy(pharmacy: Pharmacy, session: AsyncSession) -> None:
        await session.delete(pharmacy)
        await session.commit()