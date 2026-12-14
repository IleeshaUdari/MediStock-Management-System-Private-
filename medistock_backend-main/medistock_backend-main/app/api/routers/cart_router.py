from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.deps import require_customer
from app.core.envelop import EnvelopeRoute
from app.database import get_db
from app.exceptions import  CartItemNotFoundException,InsufficientStockException,PharmacyMedicineNotFoundException
from app.models import User
from app.schemas import CartItemAdd, CartItemQuantityUpdate, CartResponse
from app.services.cart_service import CartService

router = APIRouter(prefix="/api/v1/cart", tags=["Cart"], route_class=EnvelopeRoute, dependencies=[Depends(require_customer)])

@router.get("", response_model=CartResponse, status_code=status.HTTP_200_OK)
async def get_cart( db: AsyncSession = Depends(get_db), current_user: User = Depends(require_customer)):
    return await CartService.get_cart(customer_id=current_user.id, session=db)


@router.post("/items", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
async def add_cart_item(item: CartItemAdd,db: AsyncSession = Depends(get_db), current_user: User = Depends(require_customer)):
    try:
        return await CartService.add_item(
            customer_id=current_user.id,
            pharmacy_medicine_id=item.pharmacy_medicine_id,
            quantity=item.quantity,
            session=db,
        )

    except PharmacyMedicineNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except InsufficientStockException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.patch("/items/{item_id}", response_model=CartResponse, status_code=status.HTTP_200_OK)
async def update_cart_item_quantity(item_id: int, payload: CartItemQuantityUpdate, db: AsyncSession = Depends(get_db),current_user: User = Depends(require_customer)):
    try:
        return await CartService.update_item_quantity(
            customer_id=current_user.id,
            item_id=item_id,
            quantity=payload.quantity,
            session=db,
        )

    except CartItemNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except PharmacyMedicineNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except InsufficientStockException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.delete("/items/{item_id}", response_model=CartResponse, status_code=status.HTTP_200_OK)
async def remove_cart_item(item_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(require_customer)):
    try:
        return await CartService.remove_item(
            customer_id=current_user.id,
            item_id=item_id,
            session=db,
        )

    except CartItemNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def clear_cart( db: AsyncSession = Depends(get_db), current_user: User = Depends(require_customer)):
    await CartService.clear_cart(customer_id=current_user.id, session=db)

    return None
