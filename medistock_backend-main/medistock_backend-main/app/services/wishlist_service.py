from sqlalchemy.ext.asyncio import AsyncSession
from app.exceptions import  DuplicateWishlistItemException,PharmacyMedicineNotFoundException,WishlistItemNotFoundException
from app.models.wishlist_model import Wishlist
from app.repositories import WishlistRepository as repo
from app.schemas.wishlist_schema import StockStatus, WishlistItemResponse, WishlistResponse


def _resolve_stock_status(stock_quantity: int, reorder_level: int, is_available: bool) -> StockStatus:
    if not is_available or stock_quantity <= 0:
        return StockStatus.OUT_OF_STOCK

    if stock_quantity <= reorder_level:
        return StockStatus.LOW_STOCK

    return StockStatus.IN_STOCK


class WishlistService:
    @staticmethod
    async def get_wishlist(customer_id: int, session: AsyncSession) -> WishlistResponse:
        wishlist = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        rows = await repo.get_items_with_details(wishlist_id=wishlist.id, session=session)

        items = [
            WishlistItemResponse(
                id=row["id"],
                pharmacy_medicine_id=row["pharmacy_medicine_id"],
                medicine_id=row["medicine_id"],
                name=row["name"],
                category=row["category"],
                price=row["price"],
                rating=round(float(row["rating"]), 1),
                image_url=row["image_url"],
                stock_status=_resolve_stock_status(
                    stock_quantity=row["stock_quantity"],
                    reorder_level=row["reorder_level"],
                    is_available=row["is_available"],
                ),
                added_at=row["added_at"],
            )
            for row in rows
        ]

        return WishlistResponse(
            id=wishlist.id,
            customer_id=wishlist.customer_id,
            items=items,
            total=len(items),
            created_at=wishlist.created_at,
        )

    @staticmethod
    async def add_item(customer_id: int, pharmacy_medicine_id: int, session: AsyncSession) -> WishlistResponse:
        pharmacy_medicine = await repo.get_pharmacy_medicine_by_id(
            pharmacy_medicine_id=pharmacy_medicine_id,
            session=session,
        )

        if pharmacy_medicine is None:
            raise PharmacyMedicineNotFoundException(
                f"Medicine listing with ID {pharmacy_medicine_id} not found."
            )

        wishlist = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        already_exists = await repo.exists_item_for_pharmacy_medicine(
            wishlist_id=wishlist.id,
            pharmacy_medicine_id=pharmacy_medicine_id,
            session=session,
        )

        if already_exists:
            raise DuplicateWishlistItemException("This item is already in your wishlist.")

        await repo.add_item(
            wishlist_id=wishlist.id,
            pharmacy_medicine_id=pharmacy_medicine_id,
            session=session,
        )

        await session.commit()

        return await WishlistService.get_wishlist(customer_id=customer_id, session=session)

    @staticmethod
    async def remove_item(customer_id: int, item_id: int, session: AsyncSession) -> WishlistResponse:
        wishlist: Wishlist = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        item = await repo.get_item_by_id(item_id=item_id, wishlist_id=wishlist.id, session=session)

        if item is None:
            raise WishlistItemNotFoundException(f"Wishlist item with ID {item_id} not found.")

        await repo.remove_item(item=item, session=session)

        await session.commit()

        return await WishlistService.get_wishlist(customer_id=customer_id, session=session)

    @staticmethod
    async def clear_wishlist(customer_id: int, session: AsyncSession) -> None:
        wishlist = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        await repo.clear(wishlist_id=wishlist.id, session=session)

        await session.commit()
