from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from app.exceptions import CartItemNotFoundException,InsufficientStockException, PharmacyMedicineNotFoundException
from app.models.cart_model import Cart
from app.repositories import CartRepository as repo
from app.schemas.cart_schema import CartItemResponse, CartResponse, CartStockStatus


def _resolve_stock_status(stock_quantity: int, reorder_level: int, is_available: bool) -> CartStockStatus:
    if not is_available or stock_quantity <= 0:
        return CartStockStatus.OUT_OF_STOCK

    if stock_quantity <= reorder_level:
        return CartStockStatus.LOW_STOCK

    return CartStockStatus.IN_STOCK


def _resolve_variant(strength: str | None, pack_size: str | None) -> str | None:
    parts = [part for part in (strength, pack_size) if part]

    return " | ".join(parts) if parts else None


class CartService:

    @staticmethod
    async def get_cart(customer_id: int, session: AsyncSession) -> CartResponse:
        cart = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        rows = await repo.get_items_with_details(cart_id=cart.id, session=session)

        items = [
            CartItemResponse(
                id=row["id"],
                pharmacy_medicine_id=row["pharmacy_medicine_id"],
                medicine_id=row["medicine_id"],
                name=row["name"],
                sku=row["sku"],
                variant=_resolve_variant(row["strength"], row["pack_size"]),
                category=row["category"],
                unit_price=row["unit_price"],
                quantity=row["quantity"],
                line_subtotal=row["unit_price"] * row["quantity"],
                image_url=row["image_url"],
                stock_status=_resolve_stock_status(
                    stock_quantity=row["stock_quantity"],
                    reorder_level=row["reorder_level"],
                    is_available=row["is_available"],
                ),
                available_stock=row["stock_quantity"],
                added_at=row["added_at"],
            )
            for row in rows
        ]

        return CartResponse(
            id=cart.id,
            customer_id=cart.customer_id,
            items=items,
            item_count=sum(item.quantity for item in items),
            subtotal=sum((item.line_subtotal for item in items), Decimal("0")),
            created_at=cart.created_at,
            updated_at=cart.updated_at,
        )

    @staticmethod
    async def add_item(customer_id: int, pharmacy_medicine_id: int,  quantity: int,  session: AsyncSession) -> CartResponse:

        pharmacy_medicine = await repo.get_pharmacy_medicine_by_id(
            pharmacy_medicine_id=pharmacy_medicine_id,
            session=session,
        )

        if pharmacy_medicine is None:
            raise PharmacyMedicineNotFoundException(f"Medicine listing with ID {pharmacy_medicine_id} not found.")

        cart = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        existing_item = await repo.get_item_by_pharmacy_medicine_id(
            cart_id=cart.id,
            pharmacy_medicine_id=pharmacy_medicine_id,
            session=session,
        )

        requested_quantity = quantity + (existing_item.quantity if existing_item else 0)

        if not pharmacy_medicine.is_available or requested_quantity > pharmacy_medicine.stock_quantity:
            raise InsufficientStockException(
                f"Only {max(pharmacy_medicine.stock_quantity, 0)} unit(s) available for this item."
            )

        if existing_item is not None:
            await repo.update_quantity(item=existing_item, quantity=requested_quantity, session=session)
        else:
            await repo.add_item(
                cart_id=cart.id,
                pharmacy_medicine_id=pharmacy_medicine_id,
                quantity=requested_quantity,
                session=session,
            )

        await session.commit()

        return await CartService.get_cart(customer_id=customer_id, session=session)

    @staticmethod
    async def update_item_quantity(customer_id: int, item_id: int, quantity: int, session: AsyncSession) -> CartResponse:
        cart: Cart = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        item = await repo.get_item_by_id(item_id=item_id, cart_id=cart.id, session=session)

        if item is None:
            raise CartItemNotFoundException(f"Cart item with ID {item_id} not found.")

        pharmacy_medicine = await repo.get_pharmacy_medicine_by_id(
            pharmacy_medicine_id=item.pharmacy_medicine_id,
            session=session,
        )

        if pharmacy_medicine is None:
            raise PharmacyMedicineNotFoundException("This item's listing is no longer available.")

        if not pharmacy_medicine.is_available or quantity > pharmacy_medicine.stock_quantity:
            raise InsufficientStockException(
                f"Only {max(pharmacy_medicine.stock_quantity, 0)} unit(s) available for this item."
            )

        await repo.update_quantity(item=item, quantity=quantity, session=session)

        await session.commit()

        return await CartService.get_cart(customer_id=customer_id, session=session)

    @staticmethod
    async def remove_item(customer_id: int, item_id: int, session: AsyncSession) -> CartResponse:
        cart: Cart = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        item = await repo.get_item_by_id(item_id=item_id, cart_id=cart.id, session=session)

        if item is None:
            raise CartItemNotFoundException(f"Cart item with ID {item_id} not found.")

        await repo.remove_item(item=item, session=session)

        await session.commit()

        return await CartService.get_cart(customer_id=customer_id, session=session)

    @staticmethod
    async def clear_cart(customer_id: int, session: AsyncSession) -> None:
        cart = await repo.get_or_create_for_customer(customer_id=customer_id, session=session)

        await repo.clear(cart_id=cart.id, session=session)

        await session.commit()
