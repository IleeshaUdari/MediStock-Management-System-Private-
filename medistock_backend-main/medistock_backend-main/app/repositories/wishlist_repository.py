from typing import Sequence
from sqlalchemy import func, select
from sqlalchemy.engine import RowMapping
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.category_model import Category
from app.models.medicine_category_model import MedicineCategory
from app.models.medicine_image_model import MedicineImage
from app.models.medicine_model import Medicine
from app.models.pharmacy_medicine_model import PharmacyMedicine
from app.models.review_model import Review
from app.models.wishlist_item_model import WishlistItem
from app.models.wishlist_model import Wishlist


class WishlistRepository:
    @staticmethod
    async def get_by_customer_id(customer_id: int, session: AsyncSession) -> Wishlist | None:
        query = select(Wishlist).where(Wishlist.customer_id == customer_id)

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_or_create_for_customer(customer_id: int, session: AsyncSession) -> Wishlist:
        wishlist = await WishlistRepository.get_by_customer_id(customer_id, session)

        if wishlist is not None:
            return wishlist

        wishlist = Wishlist(customer_id=customer_id)

        session.add(wishlist)

        await session.flush()
        await session.refresh(wishlist)

        return wishlist

    @staticmethod
    async def get_items_with_details(wishlist_id: int, session: AsyncSession) -> Sequence[RowMapping]:
        rating_subquery = (
            select(func.avg(Review.rating)).where(Review.medicine_id == Medicine.id).correlate(Medicine).scalar_subquery()
        )

        image_subquery = (
            select(MedicineImage.image_url).where(MedicineImage.medicine_id == Medicine.id).order_by(MedicineImage.is_primary.desc(), MedicineImage.display_order.asc()).limit(1).correlate(Medicine).scalar_subquery()
        )

        query = (
            select(
                WishlistItem.id.label("id"),
                WishlistItem.pharmacy_medicine_id.label("pharmacy_medicine_id"),
                WishlistItem.added_at.label("added_at"),
                Medicine.id.label("medicine_id"),
                Medicine.name.label("name"),
                func.coalesce(Category.name, MedicineCategory.name).label("category"),
                func.coalesce(PharmacyMedicine.discount_price, PharmacyMedicine.price).label("price"),
                func.coalesce(rating_subquery, 0).label("rating"),
                image_subquery.label("image_url"),
                PharmacyMedicine.stock_quantity.label("stock_quantity"),
                PharmacyMedicine.reorder_level.label("reorder_level"),
                PharmacyMedicine.is_available.label("is_available"),
            )
            .join(PharmacyMedicine, WishlistItem.pharmacy_medicine_id == PharmacyMedicine.id)
            .join(Medicine, PharmacyMedicine.medicine_id == Medicine.id)
            .join(MedicineCategory, Medicine.medicine_categories_id == MedicineCategory.id)
            .outerjoin(Category, Medicine.category_id == Category.id)
            .where(WishlistItem.wishlist_id == wishlist_id)
            .order_by(WishlistItem.added_at.desc())
        )

        result = await session.execute(query)

        return result.mappings().all()

    @staticmethod
    async def count_items(wishlist_id: int, session: AsyncSession) -> int:
        query = select(func.count(WishlistItem.id)).where(WishlistItem.wishlist_id == wishlist_id)

        result = await session.execute(query)

        return result.scalar_one()

    @staticmethod
    async def get_item_by_id(item_id: int, wishlist_id: int, session: AsyncSession) -> WishlistItem | None:
        query = select(WishlistItem).where(WishlistItem.id == item_id,WishlistItem.wishlist_id == wishlist_id)

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def exists_item_for_pharmacy_medicine( wishlist_id: int, pharmacy_medicine_id: int, session: AsyncSession) -> bool:

        query = select(WishlistItem.id).where(
            WishlistItem.wishlist_id == wishlist_id,
            WishlistItem.pharmacy_medicine_id == pharmacy_medicine_id,
        ).limit(1)

        result = await session.execute(query)

        return result.scalar_one_or_none() is not None

    @staticmethod
    async def get_pharmacy_medicine_by_id(pharmacy_medicine_id: int, session: AsyncSession) -> PharmacyMedicine | None:
        query = select(PharmacyMedicine).where(PharmacyMedicine.id == pharmacy_medicine_id)

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def add_item(wishlist_id: int, pharmacy_medicine_id: int, session: AsyncSession) -> WishlistItem:
        item = WishlistItem( wishlist_id=wishlist_id, pharmacy_medicine_id=pharmacy_medicine_id)

        session.add(item)

        await session.flush()
        await session.refresh(item)

        return item

    @staticmethod
    async def remove_item(item: WishlistItem, session: AsyncSession) -> None:
        await session.delete(item)

        await session.flush()

    @staticmethod
    async def clear(wishlist_id: int, session: AsyncSession) -> None:
        query = select(WishlistItem).where(WishlistItem.wishlist_id == wishlist_id)

        result = await session.execute(query)

        for item in result.scalars().all():
            await session.delete(item)

        await session.flush()
