from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.exceptions.pharmacy_medicine_exceptions import (
    PharmacyMedicineNotFoundException,
    PharmacyMedicineAlreadyExistsException,
    PharmacyNotFoundException,
    MedicineNotFoundException,
    InvalidExpiryDateException,
    InvalidDiscountPriceException,
)
from app.schemas import (
    PharmacyMedicineCreate,
    PharmacyMedicineUpdate,
    PharmacyMedicineResponse,
)
from app.services.pharmacy_medicine_service import PharmacyMedicineService


router = APIRouter(
    prefix="/pharmacy-medicines",
    tags=["Pharmacy Medicines"],
)


@router.post(
    "/",
    response_model=PharmacyMedicineResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_pharmacy_medicine(
    pharmacy_medicine_data: PharmacyMedicineCreate,
    session: AsyncSession = Depends(get_db),
):
    try:
        return await PharmacyMedicineService.create_pharmacy_medicine(
            pharmacy_medicine_data=pharmacy_medicine_data,
            session=session,
        )

    except PharmacyNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )

    except MedicineNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )

    except PharmacyMedicineAlreadyExistsException as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e),
        )

    except InvalidExpiryDateException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    except InvalidDiscountPriceException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.get(
    "/",
    response_model=list[PharmacyMedicineResponse],
)
async def get_all_pharmacy_medicines(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    session: AsyncSession = Depends(get_db),
):
    pharmacy_medicines, _ = (
        await PharmacyMedicineService.get_all_pharmacy_medicines(
            session=session,
            page=page,
            page_size=page_size,
        )
    )

    return pharmacy_medicines


@router.get(
    "/{med_id}",
    response_model=PharmacyMedicineResponse,
)
async def get_pharmacy_medicine_by_id(
    med_id: int,
    session: AsyncSession = Depends(get_db),
):
    try:
        return await PharmacyMedicineService.get_pharmacy_medicine_by_id(
            med_id=med_id,
            session=session,
        )

    except PharmacyMedicineNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )


@router.get(
    "/pharmacy/{pharmacy_id}",
    response_model=list[PharmacyMedicineResponse],
)
async def get_medicines_by_pharmacy(
    pharmacy_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    session: AsyncSession = Depends(get_db),
):
    try:
        pharmacy_medicines, _ = (
            await PharmacyMedicineService.get_medicines_by_pharmacy(
                pharmacy_id=pharmacy_id,
                session=session,
                page=page,
                page_size=page_size,
            )
        )

        return pharmacy_medicines

    except PharmacyNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )


@router.get(
    "/medicine/{medicine_id}",
    response_model=list[PharmacyMedicineResponse],
)
async def get_pharmacies_by_medicine(
    medicine_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    session: AsyncSession = Depends(get_db),
):
    try:
        pharmacy_medicines, _ = (
            await PharmacyMedicineService.get_pharmacies_by_medicine(
                medicine_id=medicine_id,
                session=session,
                page=page,
                page_size=page_size,
            )
        )

        return pharmacy_medicines

    except MedicineNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )


@router.get(
    "/pharmacy/{pharmacy_id}/medicine/{medicine_id}",
    response_model=list[PharmacyMedicineResponse],
)
async def get_by_pharmacy_and_medicine(
    pharmacy_id: int,
    medicine_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    session: AsyncSession = Depends(get_db),
):
    try:
        pharmacy_medicines, _ = (
            await PharmacyMedicineService.get_by_pharmacy_and_medicine(
                pharmacy_id=pharmacy_id,
                medicine_id=medicine_id,
                session=session,
                page=page,
                page_size=page_size,
            )
        )

        return pharmacy_medicines

    except PharmacyNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )

    except MedicineNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )


@router.patch(
    "/{med_id}",
    response_model=PharmacyMedicineResponse,
)
async def update_pharmacy_medicine(
    med_id: int,
    pharmacy_medicine_data: PharmacyMedicineUpdate,
    session: AsyncSession = Depends(get_db),
):
    try:
        return await PharmacyMedicineService.update_pharmacy_medicine(
            med_id=med_id,
            pharmacy_medicine_data=pharmacy_medicine_data,
            session=session,
        )

    except PharmacyMedicineNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )

    except InvalidExpiryDateException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    except InvalidDiscountPriceException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.delete(
    "/{med_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_pharmacy_medicine(
    med_id: int,
    session: AsyncSession = Depends(get_db),
):
    try:
        await PharmacyMedicineService.delete_pharmacy_medicine(
            med_id=med_id,
            session=session,
        )

    except PharmacyMedicineNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
