from typing import Optional, Sequence
from sqlalchemy.ext.asyncio import AsyncSession
from app.exceptions import (  PharmacyNotFoundException,  DuplicatePharmacyRegistrationException, DuplicatePharmacyOwnerException, InvalidPharmacyStatusTransitionException, PharmacyOwnerNotEligibleException,  UserNotFoundException)
from app.models import Pharmacy, PharmacyStatus, UserRoleId
from app.repositories import PharmacyRepository, UserRepository
from app.schemas.pharmacy_schema import PharmacyCreateByAdmin, PharmacyUpdate, PharmacyStatusPatch
from app.services.email_service import send_pharmacy_verified_email

pharmacy_repo = PharmacyRepository()
user_repo = UserRepository()

ALLOWED_STATUS_TRANSITIONS: dict[PharmacyStatus, set[PharmacyStatus]] = {
    PharmacyStatus.PENDING: {PharmacyStatus.APPROVED, PharmacyStatus.REJECTED},
    PharmacyStatus.APPROVED: {PharmacyStatus.SUSPENDED, PharmacyStatus.REJECTED},
    PharmacyStatus.REJECTED: {PharmacyStatus.PENDING, PharmacyStatus.APPROVED},
    PharmacyStatus.SUSPENDED: {PharmacyStatus.APPROVED, PharmacyStatus.REJECTED},
}


class PharmacyService:

    @staticmethod
    async def get_all( offset: int,  limit: int,  session: AsyncSession,  search: Optional[str] = None,  status: Optional[str] = None) -> Sequence[Pharmacy]:
        return await pharmacy_repo.get_all_pharmacies(
            offset=offset,
            limit=limit,
            session=session,
            search=search,
            status=status,
        )

    @staticmethod
    async def count(status: Optional[str], session: AsyncSession) -> int:
        return await pharmacy_repo.count_by_status(status, session)

    @staticmethod
    async def get_by_id(pharmacy_id: int, session: AsyncSession) -> Pharmacy:
        pharmacy = await pharmacy_repo.get_by_id(pharmacy_id, session)

        if pharmacy is None:
            raise PharmacyNotFoundException()

        return pharmacy

    @staticmethod
    async def create_pharmacy(data: PharmacyCreateByAdmin, session: AsyncSession) -> Pharmacy:
        owner = await user_repo.get_by_id(data.owner_user_id, session)

        if owner is None:
            raise UserNotFoundException("Selected pharmacy owner was not found.")

        if owner.role_id != UserRoleId.PHARMACY_OWNER:
            raise PharmacyOwnerNotEligibleException()

        if await pharmacy_repo.get_by_owner_id(data.owner_user_id, session):
            raise DuplicatePharmacyOwnerException()

        if await pharmacy_repo.get_by_registration_or_license(
            data.pharmacy_registration_no, data.nmra_license_number, session
        ):
            raise DuplicatePharmacyRegistrationException()

        return await pharmacy_repo.create_by_admin(data, session)

    @staticmethod
    async def update_pharmacy(pharmacy_id: int, data: PharmacyUpdate, session: AsyncSession) -> Pharmacy:
        pharmacy = await pharmacy_repo.get_by_id(pharmacy_id, session)

        if pharmacy is None:
            raise PharmacyNotFoundException()

        registration_changed = pharmacy.pharmacy_registration_no != data.pharmacy_registration_no
        license_changed = pharmacy.nmra_license_number != data.nmra_license_number

        if registration_changed or license_changed:
            existing = await pharmacy_repo.get_by_registration_or_license(
                data.pharmacy_registration_no, data.nmra_license_number, session
            )
            if existing and existing.id != pharmacy.id:
                raise DuplicatePharmacyRegistrationException()

        return await pharmacy_repo.update_pharmacy(pharmacy, data, session)

    @staticmethod
    async def update_status(pharmacy_id: int, data: PharmacyStatusPatch, session: AsyncSession) -> Pharmacy:
        pharmacy = await pharmacy_repo.get_by_id(pharmacy_id, session)

        if pharmacy is None:
            raise PharmacyNotFoundException()

        if pharmacy.status == data.status:
            return pharmacy

        allowed_next_statuses = ALLOWED_STATUS_TRANSITIONS.get(pharmacy.status, set())

        if data.status not in allowed_next_statuses:
            raise InvalidPharmacyStatusTransitionException(
                f"Cannot change pharmacy status from '{pharmacy.status.value}' to '{data.status.value}'."
            )

        was_approved_before = pharmacy.status == PharmacyStatus.APPROVED
        updated = await pharmacy_repo.update_status(pharmacy, data.status, session)

        if data.status == PharmacyStatus.APPROVED and not was_approved_before:
            owner_email = updated.owner.email if updated.owner else updated.business_email
            send_pharmacy_verified_email(owner_email, updated.pharmacy_name)

        return updated

    @staticmethod
    async def delete_pharmacy(pharmacy_id: int, session: AsyncSession) -> None:
        pharmacy = await pharmacy_repo.get_by_id(pharmacy_id, session)

        if pharmacy is None:
            raise PharmacyNotFoundException()

        await pharmacy_repo.delete_pharmacy(pharmacy, session)