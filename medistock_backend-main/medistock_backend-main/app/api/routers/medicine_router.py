from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import (
    MedicineCreate,
    MedicineDetail,
    MedicineResponse,
    MedicineSummary,
    MedicineUpdate,
)
from app.services.medicine_service import MedicineService


router = APIRouter(
    prefix="/medicines",
    tags=["Medicines"],
)


@router.post(
    "/",
    response_model=MedicineResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_medicine(
    data: MedicineCreate,
    session: AsyncSession = Depends(get_db),
):
    return await MedicineService.create_medicine(
        data=data,
        session=session,
    )


@router.get(
    "/",
    response_model=list[MedicineResponse],
)
async def get_all_medicines(
    page: int = Query(
        default=1,
        ge=1,
    ),
    page_size: int = Query(
        default=20,
        ge=1,
        le=100,
    ),
    search: str | None = Query(
        default=None,
    ),
    include_deleted: bool = Query(
        default=False,
    ),
    include_inactive: bool = Query(
        default=False,
    ),
    session: AsyncSession = Depends(get_db),
):
    medicines, total = await MedicineService.get_all_medicine(
        session=session,
        page=page,
        page_size=page_size,
        search=search,
        include_deleted=include_deleted,
        include_inactive=include_inactive,
    )

    return medicines


@router.get(
    "/search",
    response_model=list[MedicineSummary],
)
async def search_medicines(
    search: str = Query(
        ...,
        min_length=1,
        max_length=255,
    ),
    page: int = Query(
        default=1,
        ge=1,
    ),
    page_size: int = Query(
        default=20,
        ge=1,
        le=100,
    ),
    session: AsyncSession = Depends(get_db),
):
    medicines, total = await MedicineService.get_all_medicine(
        session=session,
        page=page,
        page_size=page_size,
        search=search,
        include_deleted=False,
        include_inactive=False,
    )

    return medicines


@router.get(
    "/category/{category_id}",
    response_model=list[MedicineSummary],
)
async def get_medicines_by_category(
    category_id: int,
    page: int = Query(
        default=1,
        ge=1,
    ),
    page_size: int = Query(
        default=20,
        ge=1,
        le=100,
    ),
    session: AsyncSession = Depends(get_db),
):
    medicines, total = await MedicineService.get_by_category(
        category_id=category_id,
        session=session,
        page=page,
        page_size=page_size,
    )

    return medicines


@router.get(
    "/{med_id}",
    response_model=MedicineResponse,
)
async def get_medicine_by_id(
    med_id: int,
    session: AsyncSession = Depends(get_db),
):
    return await MedicineService.get_by_id(
        med_id=med_id,
        session=session,
        include_deleted=False,
        include_details=False,
    )


@router.get(
    "/{med_id}/detail",
    response_model=MedicineDetail,
)
async def get_medicine_detail(
    med_id: int,
    session: AsyncSession = Depends(get_db),
):
    return await MedicineService.get_medicine_detail(
        med_id=med_id,
        session=session,
    )


@router.patch(
    "/{med_id}",
    response_model=MedicineResponse,
)
async def update_medicine(
    med_id: int,
    data: MedicineUpdate,
    session: AsyncSession = Depends(get_db),
):
    return await MedicineService.update_medicine(
        med_id=med_id,
        data=data,
        session=session,
    )


@router.delete(
    "/{med_id}",
    response_model=MedicineResponse,
    status_code=status.HTTP_200_OK,
)
async def delete_medicine(
    med_id: int,
    session: AsyncSession = Depends(get_db),
):
    return await MedicineService.delete_medicine(
        med_id=med_id,
        session=session,
    )


@router.patch(
    "/{med_id}/restore",
    response_model=MedicineResponse,
)
async def restore_medicine(
    med_id: int,
    session: AsyncSession = Depends(get_db),
):
    return await MedicineService.restore_medicine(
        med_id=med_id,
        session=session,
    )