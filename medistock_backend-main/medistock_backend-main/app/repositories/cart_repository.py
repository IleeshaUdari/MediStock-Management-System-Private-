from typing import Sequence
from sqlalchemy import func, select
from sqlalchemy.engine import RowMapping
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.cart_item_model import CartItem
from app.models.cart_model import Cart
from app.models.category_model import Category
from app.models.medicine_category_model import MedicineCategory
from app.models.medicine_image_model import MedicineImage
from app.models.medicine_model import Medicine
from app.models.pharmacy_medicine_model import PharmacyMedicine


class CartRepository:
    @staticmethod
    async def get_by_customer_id(customer_id: int, session: AsyncSession) -> Cart | None:
        query = select(Cart).where(Cart.customer_id == customer_id)

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_or_create_for_customer(customer_id: int, session: AsyncSession) -> Cart:
        cart = await CartRepository.get_by_customer_id(customer_id, session)

        if cart is not None:
            return cart

        cart = Cart(customer_id=customer_id)

        session.add(cart)

        await session.flush()
        await session.refresh(cart)

        return cart

    @staticmethod
    async def get_items_with_details(cart_id: int, session: AsyncSession) -> Sequence[RowMapping]:
        image_subquery = (
            select(MedicineImage.image_url)
            .where(MedicineImage.medicine_id == Medicine.id)
            .order_by(MedicineImage.is_primary.desc(), MedicineImage.display_order.asc())
            .limit(1)
            .correlate(Medicine)
            .scalar_subquery()
        )

        query = (
            select(
                CartItem.id.label("id"),
                CartItem.pharmacy_medicine_id.label("pharmacy_medicine_id"),
                CartItem.quantity.label("quantity"),
                CartItem.added_at.label("added_at"),
                Medicine.id.label("medicine_id"),
                Medicine.name.label("name"),
                Medicine.strength.label("strength"),
                Medicine.pack_size.label("pack_size"),
                PharmacyMedicine.sku.label("sku"),
                func.coalesce(Category.name, MedicineCategory.name).label("category"),
                func.coalesce(PharmacyMedicine.discount_price, PharmacyMedicine.price).label("unit_price"),
                image_subquery.label("image_url"),
                PharmacyMedicine.stock_quantity.label("stock_quantity"),
                PharmacyMedicine.reorder_level.label("reorder_level"),
                PharmacyMedicine.is_available.label("is_available"),

            ).join(PharmacyMedicine, CartItem.pharmacy_medicine_id == PharmacyMedicine.id)
            .join(Medicine, PharmacyMedicine.medicine_id == Medicine.id)
            .join(MedicineCategory, Medicine.medicine_categories_id == MedicineCategory.id)
            .outerjoin(Category, Medicine.category_id == Category.id)
            .where(CartItem.cart_id == cart_id)
            .order_by(CartItem.added_at.desc())
        )

        result = await session.execute(query)

        return result.mappings().all()

    @staticmethod
    async def get_item_by_id(item_id: int, cart_id: int, session: AsyncSession) -> CartItem | None:
        query = select(CartItem).where(
            CartItem.id == item_id,
            CartItem.cart_id == cart_id,
        )

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_item_by_pharmacy_medicine_id(cart_id: int, pharmacy_medicine_id: int, session: AsyncSession) -> CartItem | None:

        query = select(CartItem).where(
            CartItem.cart_id == cart_id,
            CartItem.pharmacy_medicine_id == pharmacy_medicine_id,
        )

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_pharmacy_medicine_by_id(pharmacy_medicine_id: int, session: AsyncSession) -> PharmacyMedicine | None:
        query = select(PharmacyMedicine).where(PharmacyMedicine.id == pharmacy_medicine_id)

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def add_item(cart_id: int, pharmacy_medicine_id: int, quantity: int, session: AsyncSession) -> CartItem:
        item = CartItem(
            cart_id=cart_id,
            pharmacy_medicine_id=pharmacy_medicine_id,
            quantity=quantity,
        )

        session.add(item)

        await session.flush()
        await session.refresh(item)

        return item

    @staticmethod
    async def update_quantity(item: CartItem, quantity: int, session: AsyncSession) -> CartItem:
        item.quantity = quantity

        await session.flush()
        await session.refresh(item)

        return item

    @staticmethod
    async def remove_item(item: CartItem, session: AsyncSession) -> None:
        await session.delete(item)

        await session.flush()

    @staticmethod
    async def clear(cart_id: int, session: AsyncSession) -> None:
        query = select(CartItem).where(CartItem.cart_id == cart_id)

        result = await session.execute(query)

        for item in result.scalars().all():
            await session.delete(item)

        await session.flush()
