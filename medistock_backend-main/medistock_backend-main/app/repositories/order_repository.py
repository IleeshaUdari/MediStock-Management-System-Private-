import random
import string
from datetime import datetime, timezone
from decimal import Decimal
from typing import Sequence
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.invoice_model import Invoice
from app.models.order_item_model import OrderItem
from app.models.order_model import Order, OrderStatus
from app.models.payment_model import Payment
from app.models.payment_transaction_model import PaymentTransaction
from app.models.pharmacy_medicine_model import PharmacyMedicine
from app.models.prescription_item_model import PrescriptionItem
from app.models.prescription_model import Prescription
from app.models.user_address_model import UserAddress


def _random_suffix(length: int = 6) -> str:
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=length))


class OrderRepository:

    @staticmethod
    def generate_order_number() -> str:
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
        return f"ORD-{timestamp}-{_random_suffix()}"

    @staticmethod
    def generate_invoice_number() -> str:
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
        return f"INV-{timestamp}-{_random_suffix()}"

    @staticmethod
    async def get_pharmacy_medicines_by_ids(ids: Sequence[int], session: AsyncSession) -> list[PharmacyMedicine]:
        if not ids:
            return []

        query = (
            select(PharmacyMedicine)
            .options(selectinload(PharmacyMedicine.medicine))
            .where(PharmacyMedicine.id.in_(ids))
        )

        result = await session.execute(query)

        return list(result.scalars().all())

    @staticmethod
    async def get_address_by_id(address_id: int, customer_id: int, session: AsyncSession) -> UserAddress | None:
        query = select(UserAddress).where(
            UserAddress.id == address_id,
            UserAddress.user_id == customer_id,
        )

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def decrement_stock(pharmacy_medicine: PharmacyMedicine, quantity: int, session: AsyncSession) -> None:
        pharmacy_medicine.stock_quantity = max(pharmacy_medicine.stock_quantity - quantity, 0)

        await session.flush()

    @staticmethod
    async def restock(pharmacy_medicine: PharmacyMedicine, quantity: int, session: AsyncSession) -> None:
        pharmacy_medicine.stock_quantity = pharmacy_medicine.stock_quantity + quantity

        await session.flush()

    @staticmethod
    async def create_order(
        customer_id: int,
        pharmacy_id: int,
        delivery_address_id: int,
        recipient_snapshot: dict,
        subtotal: Decimal,
        delivery_fee: Decimal,
        discount_amount: Decimal,
        total_amount: Decimal,
        customer_notes: str | None,
        session: AsyncSession,
    ) -> Order:
        order = Order(
            order_number=OrderRepository.generate_order_number(),
            customer_id=customer_id,
            pharmacy_id=pharmacy_id,
            delivery_address_id=delivery_address_id,
            status=OrderStatus.PENDING,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            discount_amount=discount_amount,
            total_amount=total_amount,
            customer_notes=customer_notes,
            **recipient_snapshot,
        )

        session.add(order)

        await session.flush()
        await session.refresh(order)

        return order

    @staticmethod
    async def add_order_item(
        order_id: int,
        pharmacy_medicine_id: int,
        medicine_name_snapshot: str,
        unit_price: Decimal,
        quantity: int,
        session: AsyncSession,
    ) -> OrderItem:
        item = OrderItem(
            order_id=order_id,
            pharmacy_medicine_id=pharmacy_medicine_id,
            medicine_name_snapshot=medicine_name_snapshot,
            unit_price=unit_price,
            quantity=quantity,
            subtotal=unit_price * quantity,
        )

        session.add(item)

        await session.flush()
        await session.refresh(item)

        return item

    @staticmethod
    async def create_payment(
        order_id: int,
        payment_method: str,
        amount: Decimal,
        session: AsyncSession,
    ) -> Payment:
        payment = Payment(
            order_id=order_id,
            payment_method=payment_method,
            amount=amount,
            status="pending",
        )

        session.add(payment)

        await session.flush()
        await session.refresh(payment)

        return payment

    @staticmethod
    async def add_payment_transaction(
        payment_id: int,
        transaction_type: str,
        amount: Decimal,
        status: str,
        session: AsyncSession,
    ) -> PaymentTransaction:
        transaction = PaymentTransaction(
            payment_id=payment_id,
            transaction_type=transaction_type,
            amount=amount,
            status=status,
        )

        session.add(transaction)

        await session.flush()

        return transaction

    @staticmethod
    async def create_prescription(
        customer_id: int,
        pharmacy_id: int,
        image_url: str,
        session: AsyncSession,
    ) -> Prescription:
        prescription = Prescription(
            customer_id=customer_id,
            pharmacy_id=pharmacy_id,
            image_url=image_url,
            status="pending_review",
        )

        session.add(prescription)

        await session.flush()
        await session.refresh(prescription)

        return prescription

    @staticmethod
    async def add_prescription_item(
        prescription_id: int,
        medicine_id: int | None,
        medicine_name_text: str,
        quantity: int,
        session: AsyncSession,
    ) -> PrescriptionItem:
        item = PrescriptionItem(
            prescription_id=prescription_id,
            medicine_id=medicine_id,
            medicine_name_text=medicine_name_text,
            quantity=quantity,
        )

        session.add(item)

        await session.flush()

        return item

    @staticmethod
    async def create_invoice(
        order_id: int,
        invoice_number: str,
        file_path: str,
        file_url: str,
        session: AsyncSession,
    ) -> Invoice:
        invoice = Invoice(
            order_id=order_id,
            invoice_number=invoice_number,
            file_path=file_path,
            file_url=file_url,
        )

        session.add(invoice)

        await session.flush()
        await session.refresh(invoice)

        return invoice

    # ------------------------------------------------------------------ reads
    @staticmethod
    def _full_order_query():
        return select(Order).options(
            selectinload(Order.items),
            selectinload(Order.payment),
            selectinload(Order.prescription),
            selectinload(Order.invoice),
            selectinload(Order.customer),
            selectinload(Order.pharmacy),
        )

    @staticmethod
    async def get_by_id(order_id: int, session: AsyncSession) -> Order | None:
        query = OrderRepository._full_order_query().where(Order.id == order_id)

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_order_number(order_number: str, session: AsyncSession) -> Order | None:
        query = OrderRepository._full_order_query().where(Order.order_number == order_number)

        result = await session.execute(query)

        return result.scalar_one_or_none()

    @staticmethod
    async def list_for_customer(customer_id: int, session: AsyncSession) -> Sequence[Order]:
        query = (
            OrderRepository._full_order_query()
            .where(Order.customer_id == customer_id)
            .order_by(Order.created_at.desc())
        )

        result = await session.execute(query)

        return result.scalars().all()

    @staticmethod
    async def list_for_pharmacy(pharmacy_id: int, session: AsyncSession, status: OrderStatus | None = None) -> Sequence[Order]:
        query = OrderRepository._full_order_query().where(Order.pharmacy_id == pharmacy_id)

        if status is not None:
            query = query.where(Order.status == status)

        query = query.order_by(Order.created_at.desc())

        result = await session.execute(query)

        return result.scalars().all()

    @staticmethod
    async def save(session: AsyncSession) -> None:
        await session.flush()
