from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.deps import require_customer
from app.core.envelop import EnvelopeRoute
from app.database import get_db
from app.exceptions import  DuplicateWishlistItemException, PharmacyMedicineNotFoundException, WishlistItemNotFoundException
from app.models import User
from app.schemas import WishlistItemAdd, WishlistResponse
from app.services.wishlist_service import WishlistService

router = APIRouter(  prefix="/api/v1/wishlist",  tags=["Wishlist"],  route_class=EnvelopeRoute,  dependencies=[Depends(require_customer)])


@router.get("", response_model=WishlistResponse, status_code=status.HTTP_200_OK)
async def get_wishlist( db: AsyncSession = Depends(get_db),  current_user: User = Depends(require_customer)):
    return await WishlistService.get_wishlist(customer_id=current_user.id, session=db)

@router.post("/items", response_model=WishlistResponse, status_code=status.HTTP_201_CREATED)
async def add_wishlist_item(  item: WishlistItemAdd,   db: AsyncSession = Depends(get_db),   current_user: User = Depends(require_customer)):
    try:
        return await WishlistService.add_item(
            customer_id=current_user.id,
            pharmacy_medicine_id=item.pharmacy_medicine_id,
            session=db,
        )

    except PharmacyMedicineNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except DuplicateWishlistItemException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))


@router.delete("/items/{item_id}", response_model=WishlistResponse, status_code=status.HTTP_200_OK)
async def remove_wishlist_item( item_id: int,db: AsyncSession = Depends(get_db),  current_user: User = Depends(require_customer)):
    try:
        return await WishlistService.remove_item(
            customer_id=current_user.id,
            item_id=item_id,
            session=db,
        )

    except WishlistItemNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def clear_wishlist( db: AsyncSession = Depends(get_db), current_user: User = Depends(require_customer)):

    await WishlistService.clear_wishlist(customer_id=current_user.id, session=db)

    return None
