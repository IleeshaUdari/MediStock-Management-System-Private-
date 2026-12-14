from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.deps import get_current_user
from app.core.envelop import EnvelopeRoute
from app.database import get_db
from app.exceptions import (EmptyOrderException,
    MultiplePharmaciesInOrderException,
    DeliveryAddressNotFoundException,
    OrderPharmacyMedicineNotFoundException,
    OrderInsufficientStockException,
    PrescriptionRequiredException,
    OrderNotFoundException,
    OrderAccessDeniedException,
    PrescriptionNotFoundException,
    PrescriptionAlreadyReviewedException,
    InvalidOrderStatusTransitionException,
    InvoiceNotFoundException,
    InvalidFileException,
)
from app.middleware.rbac import require_customer, require_pharmacy
from app.models import User
from app.models.order_model import OrderStatus
from app.schemas.order_schema import (
    OrderCreateRequest,
    OrderResponse,
    OrderListItemResponse,
    PrescriptionReviewRequest,
    OrderCancelRequest,
    OrderStatusUpdateRequest,
)
from app.services.order_service import OrderService

router = APIRouter(prefix="/api/v1/orders", tags=["Orders"], route_class=EnvelopeRoute)


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def place_order(  payload: str = Form(..., description="JSON-encoded OrderCreateRequest body."), prescription_image: UploadFile | None = File( None, description="Required if any item in the order requires a prescription."),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_customer),
):
    try:
        order_payload = OrderCreateRequest.model_validate_json(payload)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))

    try:
        return await OrderService.place_order(
            customer=current_user,
            payload=order_payload,
            prescription_image=prescription_image,
            session=db,
        )

    except EmptyOrderException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    except DeliveryAddressNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except OrderPharmacyMedicineNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except MultiplePharmaciesInOrderException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    except OrderInsufficientStockException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    except PrescriptionRequiredException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    except InvalidFileException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("", response_model=list[OrderListItemResponse], status_code=status.HTTP_200_OK)
async def list_my_orders(db: AsyncSession = Depends(get_db), current_user: User = Depends(require_customer)):
    return await OrderService.list_customer_orders(customer=current_user, session=db)


@router.get("/{order_id}", response_model=OrderResponse, status_code=status.HTTP_200_OK)
async def get_order(order_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        return await OrderService.get_order(current_user=current_user, order_id=order_id, session=db)

    except OrderNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except OrderAccessDeniedException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))


@router.get("/{order_id}/invoice", status_code=status.HTTP_200_OK)
async def download_invoice(order_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        file_path = await OrderService.get_invoice_file_path(current_user=current_user, order_id=order_id, session=db)

    except OrderNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except OrderAccessDeniedException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))

    except InvoiceNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    return FileResponse(path=file_path, media_type="application/pdf", filename=file_path.split("/")[-1])


@router.patch("/{order_id}/cancel", response_model=OrderResponse, status_code=status.HTTP_200_OK)
async def cancel_order( order_id: int, payload: OrderCancelRequest, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        return await OrderService.cancel_order(
            current_user=current_user, order_id=order_id, reason=payload.reason, session=db
        )

    except OrderNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except OrderAccessDeniedException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))

    except InvalidOrderStatusTransitionException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.patch("/{order_id}/confirm", response_model=OrderResponse, status_code=status.HTTP_200_OK)
async def confirm_order(order_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(require_pharmacy)):
    try:
        return await OrderService.confirm_order(pharmacy_owner=current_user, order_id=order_id, session=db)

    except OrderNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except OrderAccessDeniedException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))

    except InvalidOrderStatusTransitionException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.patch("/{order_id}/prescription-review", response_model=OrderResponse, status_code=status.HTTP_200_OK)
async def review_prescription( order_id: int, payload: PrescriptionReviewRequest, db: AsyncSession = Depends(get_db), current_user: User = Depends(require_pharmacy)):
    try:
        return await OrderService.review_prescription(
            pharmacy_owner=current_user, order_id=order_id, review=payload, session=db
        )

    except OrderNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except OrderAccessDeniedException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))

    except PrescriptionNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except PrescriptionAlreadyReviewedException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    except InvalidOrderStatusTransitionException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.get("/pharmacy/list", response_model=list[OrderListItemResponse], status_code=status.HTTP_200_OK)
async def list_pharmacy_orders(
    order_status: OrderStatus | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_pharmacy),
):
    return await OrderService.list_pharmacy_orders(pharmacy_owner=current_user, session=db, status=order_status)


@router.patch("/{order_id}/status", response_model=OrderResponse, status_code=status.HTTP_200_OK)
async def update_order_status( order_id: int, payload: OrderStatusUpdateRequest,  db: AsyncSession = Depends(get_db),  current_user: User = Depends(require_pharmacy)):

    try:
        return await OrderService.update_status(
            pharmacy_owner=current_user, order_id=order_id, payload=payload, session=db
        )

    except OrderNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except OrderAccessDeniedException as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))

    except InvalidOrderStatusTransitionException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))
