from typing import Optional
from fastapi import APIRouter, Depends
from starlette.exceptions import HTTPException
from starlette import status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.deps import require_admin
from app.core.envelop import EnvelopeRoute
from app.database import get_db
from app.exceptions import (PharmacyNotFoundException, DuplicatePharmacyRegistrationException,  DuplicatePharmacyOwnerException,  InvalidPharmacyStatusTransitionException, PharmacyOwnerNotEligibleException,  UserNotFoundException)
from app.models import User
from app.schemas.pharmacy_schema import ( PharmacyCreateByAdmin, PharmacyResponse,  PharmacyStatusPatch,  PharmacyUpdate)
from app.services.pharmacy_service import PharmacyService

router = APIRouter(prefix="/api/v1/pharmacies", tags=["Pharmacies"], route_class=EnvelopeRoute)

@router.get("", response_model=list[PharmacyResponse], status_code=status.HTTP_200_OK)
async def get_pharmacies( offset: int = 0, limit: int = 10, search: Optional[str] = None,  status: Optional[str] = None,  db: AsyncSession = Depends(get_db), _admin: User = Depends(require_admin)):
    return await PharmacyService.get_all(offset, limit, db, search, status)

@router.get("/{pharmacy_id}", response_model=PharmacyResponse, status_code=status.HTTP_200_OK)
async def get_pharmacy(  pharmacy_id: int, db: AsyncSession = Depends(get_db), _admin: User = Depends(require_admin)):
    try:
        return await PharmacyService.get_by_id(pharmacy_id, db)

    except PharmacyNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("", response_model=PharmacyResponse, status_code=status.HTTP_201_CREATED)
async def create_pharmacy(pharmacy: PharmacyCreateByAdmin, db: AsyncSession = Depends(get_db), _admin: User = Depends(require_admin)):
    try:
        return await PharmacyService.create_pharmacy(pharmacy, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except PharmacyOwnerNotEligibleException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    except (DuplicatePharmacyRegistrationException, DuplicatePharmacyOwnerException) as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.put("/{pharmacy_id}", response_model=PharmacyResponse, status_code=status.HTTP_200_OK)
async def update_pharmacy( pharmacy_id: int, pharmacy: PharmacyUpdate, db: AsyncSession = Depends(get_db),  _admin: User = Depends(require_admin)):
    try:
        return await PharmacyService.update_pharmacy(pharmacy_id, pharmacy, db)

    except PharmacyNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except DuplicatePharmacyRegistrationException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.patch("/{pharmacy_id}/status", response_model=PharmacyResponse, status_code=status.HTTP_200_OK)
async def update_pharmacy_status( pharmacy_id: int, data: PharmacyStatusPatch, db: AsyncSession = Depends(get_db), _admin: User = Depends(require_admin)):

    try:
        return await PharmacyService.update_status(pharmacy_id, data, db)

    except PharmacyNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except InvalidPharmacyStatusTransitionException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.delete("/{pharmacy_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_pharmacy( pharmacy_id: int, db: AsyncSession = Depends(get_db),  _admin: User = Depends(require_admin)):
    try:
        await PharmacyService.delete_pharmacy(pharmacy_id, db)

    except PharmacyNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))