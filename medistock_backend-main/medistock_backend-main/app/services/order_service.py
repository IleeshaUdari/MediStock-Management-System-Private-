from datetime import datetime, timedelta, timezone
from decimal import Decimal
from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.settings import settings
from app.exceptions import (
    EmptyOrderException,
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
)
from app.models.order_model import Order, OrderStatus
from app.models.user_model import User, UserRoleId
from app.repositories.order_repository import OrderRepository as repo
from app.repositories.pharmacy_repository import PharmacyRepository
from app.schemas.order_schema import (
    CheckoutPaymentMethod,
    OrderCreateRequest,
    OrderResponse,
    OrderListItemResponse,
    PrescriptionReviewRequest,
    OrderStatusUpdateRequest,
)
from app.services import email_service
from app.services.invoice_service import InvoiceService
from app.utils.file_storage import save_prescription_image

_PAYMENT_METHOD_MAP = {
    CheckoutPaymentMethod.CASH_ON_DELIVERY: "cash_on_delivery",
    CheckoutPaymentMethod.ONLINE: "card",
}


_FULFILLMENT_LADDER = [
    OrderStatus.CONFIRMED,
    OrderStatus.PROCESSING,
    OrderStatus.READY_FOR_PICKUP,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.COMPLETED,
]


def _to_order_response(order: Order) -> OrderResponse:
    return OrderResponse.model_validate(order)


def _to_list_item(order: Order) -> OrderListItemResponse:
    customer_name = order.recipient_name or (
        f"{order.customer.first_name} {order.customer.last_name}".strip() if order.customer else "Customer"
    )
    customer_email = order.recipient_email or (order.customer.email if order.customer else None)

    return OrderListItemResponse(
        id=order.id,
        order_number=order.order_number,
        status=order.status.value if hasattr(order.status, "value") else order.status,
        total_amount=order.total_amount,
        item_count=sum(item.quantity for item in order.items),
        requires_prescription_review=order.prescription_id is not None,
        payment_method=order.payment.payment_method if order.payment else None,
        payment_status=order.payment.status if order.payment else None,
        customer_name=customer_name,
        customer_email=customer_email,
        created_at=order.created_at,
    )


class OrderService:


    @staticmethod
    def _assert_can_view(order: Order, current_user: User) -> None:
        if current_user.role_id == UserRoleId.ADMIN:
            return

        if current_user.role_id == UserRoleId.CUSTOMER and order.customer_id == current_user.id:
            return

        if current_user.role_id == UserRoleId.PHARMACY_OWNER and order.pharmacy and order.pharmacy.owner_user_id == current_user.id:
            return

        raise OrderAccessDeniedException()

    @staticmethod
    async def _get_pharmacy_owned_order(order_id: int, pharmacy_owner: User, session: AsyncSession) -> Order:
        order = await repo.get_by_id(order_id, session)

        if order is None:
            raise OrderNotFoundException()

        pharmacy = await PharmacyRepository.get_by_owner_id(pharmacy_owner.id, session)

        if pharmacy is None or order.pharmacy_id != pharmacy.id:
            raise OrderAccessDeniedException()

        return order

    @staticmethod
    async def place_order(  customer: User,  payload: OrderCreateRequest, prescription_image: UploadFile | None,   session: AsyncSession) -> OrderResponse:
        if not payload.items:
            raise EmptyOrderException()

        address = await repo.get_address_by_id(payload.delivery_address_id, customer.id, session)

        if address is None:
            raise DeliveryAddressNotFoundException()

        requested_ids = [item.pharmacy_medicine_id for item in payload.items]
        pharmacy_medicines = await repo.get_pharmacy_medicines_by_ids(requested_ids, session)
        pharmacy_medicines_by_id = {pm.id: pm for pm in pharmacy_medicines}

        if len(pharmacy_medicines_by_id) != len(set(requested_ids)):
            raise OrderPharmacyMedicineNotFoundException()

        if any(pm.pharmacy_id != payload.pharmacy_id for pm in pharmacy_medicines):
            raise MultiplePharmaciesInOrderException()

        requires_prescription = False
        subtotal = Decimal("0")

        for item in payload.items:
            pharmacy_medicine = pharmacy_medicines_by_id[item.pharmacy_medicine_id]

            if not pharmacy_medicine.is_available or item.quantity > pharmacy_medicine.stock_quantity:
                raise OrderInsufficientStockException(
                    f"Only {max(pharmacy_medicine.stock_quantity, 0)} unit(s) available "
                    f"for '{pharmacy_medicine.medicine.name}'."
                )

            if pharmacy_medicine.medicine.requires_prescription:
                requires_prescription = True

            unit_price = pharmacy_medicine.discount_price or pharmacy_medicine.price
            subtotal += unit_price * item.quantity

        if requires_prescription and prescription_image is None:
            raise PrescriptionRequiredException()

        delivery_fee = Decimal(str(settings.DELIVERY_FEE)) if subtotal > 0 else Decimal("0")
        discount_amount = Decimal("0")
        total_amount = subtotal + delivery_fee - discount_amount

        recipient_snapshot = {
            "recipient_name": address.recipient_name,
            "recipient_phone": address.recipient_phone,
            "recipient_email": customer.email,
            "delivery_address_line1": address.address_line1,
            "delivery_address_line2": address.address_line2,
            "delivery_city": address.city,
            "delivery_district": address.district,
        }

        order = await repo.create_order(
            customer_id=customer.id,
            pharmacy_id=payload.pharmacy_id,
            delivery_address_id=address.id,
            recipient_snapshot=recipient_snapshot,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            discount_amount=discount_amount,
            total_amount=total_amount,
            customer_notes=payload.customer_notes,
            session=session,
        )

        for item in payload.items:
            pharmacy_medicine = pharmacy_medicines_by_id[item.pharmacy_medicine_id]
            unit_price = pharmacy_medicine.discount_price or pharmacy_medicine.price

            await repo.add_order_item(
                order_id=order.id,
                pharmacy_medicine_id=pharmacy_medicine.id,
                medicine_name_snapshot=pharmacy_medicine.medicine.name,
                unit_price=unit_price,
                quantity=item.quantity,
                session=session,
            )

            await repo.decrement_stock(pharmacy_medicine, item.quantity, session)

        await repo.create_payment(
            order_id=order.id,
            payment_method=_PAYMENT_METHOD_MAP[payload.payment_method],
            amount=total_amount,
            session=session,
        )

        if requires_prescription:
            image_url = await save_prescription_image(customer.id, prescription_image)

            prescription = await repo.create_prescription(
                customer_id=customer.id,
                pharmacy_id=payload.pharmacy_id,
                image_url=image_url,
                session=session,
            )

            for item in payload.items:
                pharmacy_medicine = pharmacy_medicines_by_id[item.pharmacy_medicine_id]

                if pharmacy_medicine.medicine.requires_prescription:
                    await repo.add_prescription_item(
                        prescription_id=prescription.id,
                        medicine_id=pharmacy_medicine.medicine_id,
                        medicine_name_text=pharmacy_medicine.medicine.name,
                        quantity=item.quantity,
                        session=session,
                    )

            order.prescription_id = prescription.id

        await session.commit()

        order = await repo.get_by_id(order.id, session)

        await InvoiceService.generate_invoice(order, session)
        await session.commit()

        order = await repo.get_by_id(order.id, session)

        email_service.send_order_received_email(
            to_email=customer.email,
            order_number=order.order_number,
            requires_prescription_review=requires_prescription,
        )

        return _to_order_response(order)


    async def confirm_order(pharmacy_owner: User, order_id: int, session: AsyncSession) -> OrderResponse:
        order = await OrderService._get_pharmacy_owned_order(order_id, pharmacy_owner, session)

        if order.status != OrderStatus.PENDING:
            raise InvalidOrderStatusTransitionException("Only pending orders can be confirmed.")

        if order.prescription_id is not None:
            raise InvalidOrderStatusTransitionException(
                "This order has a prescription attached - use the prescription review endpoint instead."
            )

        await OrderService._mark_confirmed(order, session)

        await session.commit()

        order = await repo.get_by_id(order.id, session)

        return _to_order_response(order)

    @staticmethod
    async def _mark_confirmed(order: Order, session: AsyncSession) -> None:
        now = datetime.now(timezone.utc)

        order.status = OrderStatus.CONFIRMED
        order.confirmed_at = now
        order.expected_delivery_at = now + timedelta(days=settings.ORDER_DELIVERY_SLA_DAYS)

        if order.payment is not None and order.payment.payment_method == "card":
            order.payment.status = "paid"
            order.payment.paid_at = now

            await repo.add_payment_transaction(
                payment_id=order.payment.id,
                transaction_type="capture",
                amount=order.payment.amount,
                status="paid",
                session=session,
            )

        await session.flush()

        email_service.send_order_confirmed_email(
            to_email=order.recipient_email or order.customer.email,
            order_number=order.order_number,
            expected_delivery_at=order.expected_delivery_at,
        )

    @staticmethod
    async def review_prescription( pharmacy_owner: User, order_id: int,  review: PrescriptionReviewRequest, session: AsyncSession) -> OrderResponse:
        order = await OrderService._get_pharmacy_owned_order(order_id, pharmacy_owner, session)

        if order.prescription is None:
            raise PrescriptionNotFoundException()

        if order.prescription.status != "pending_review":
            raise PrescriptionAlreadyReviewedException()

        if order.status != OrderStatus.PENDING:
            raise InvalidOrderStatusTransitionException("Only pending orders can be reviewed.")

        now = datetime.now(timezone.utc)
        order.prescription.reviewed_by = pharmacy_owner.id
        order.prescription.reviewed_at = now

        if review.decision == "approved":
            order.prescription.status = "approved"

            await OrderService._mark_confirmed(order, session)

        else:
            if not review.rejection_reason:
                raise InvalidOrderStatusTransitionException("A rejection reason is required.")

            order.prescription.status = "rejected"
            order.prescription.rejection_reason = review.rejection_reason

            order.status = OrderStatus.CANCELLED
            order.cancelled_at = now
            order.cancelled_reason = f"Prescription rejected: {review.rejection_reason}"

            await OrderService._release_stock_and_void_payment(order, session)

            email_service.send_prescription_rejected_email(
                to_email=order.recipient_email or order.customer.email,
                order_number=order.order_number,
                reason=review.rejection_reason,
            )

        await session.commit()

        order = await repo.get_by_id(order.id, session)

        return _to_order_response(order)

    @staticmethod
    async def cancel_order(current_user: User, order_id: int, reason: str | None, session: AsyncSession) -> OrderResponse:
        order = await repo.get_by_id(order_id, session)

        if order is None:
            raise OrderNotFoundException()

        OrderService._assert_can_view(order, current_user)

        if order.status not in (OrderStatus.PENDING, OrderStatus.CONFIRMED):
            raise InvalidOrderStatusTransitionException("This order can no longer be cancelled.")

        now = datetime.now(timezone.utc)
        order.status = OrderStatus.CANCELLED
        order.cancelled_at = now
        order.cancelled_reason = reason or "Cancelled by request."

        await OrderService._release_stock_and_void_payment(order, session)

        email_service.send_order_cancelled_email(
            to_email=order.recipient_email or order.customer.email,
            order_number=order.order_number,
            reason=order.cancelled_reason,
        )

        await session.commit()

        order = await repo.get_by_id(order.id, session)

        return _to_order_response(order)

    @staticmethod
    async def _release_stock_and_void_payment(order: Order, session: AsyncSession) -> None:
        for item in order.items:
            if item.pharmacy_medicine_id is not None:
                pharmacy_medicine = await repo.get_pharmacy_medicines_by_ids([item.pharmacy_medicine_id], session)

                if pharmacy_medicine:
                    await repo.restock(pharmacy_medicine[0], item.quantity, session)

        if order.payment is not None and order.payment.status in ("pending", "authorized", "paid"):
            order.payment.status = "voided" if order.payment.status != "paid" else "refunded"

            await session.flush()


    @staticmethod
    async def update_status( pharmacy_owner: User, order_id: int,payload: OrderStatusUpdateRequest, session: AsyncSession) -> OrderResponse:
        order = await OrderService._get_pharmacy_owned_order(order_id, pharmacy_owner, session)

        target_status = OrderStatus(payload.status)
        ladder = _FULFILLMENT_LADDER

        if order.status not in ladder or target_status not in ladder:
            raise InvalidOrderStatusTransitionException(
                "This order's status can't be changed this way."
            )

        current_index = ladder.index(order.status)
        target_index = ladder.index(target_status)

        if target_index <= current_index:
            raise InvalidOrderStatusTransitionException(
                f"Order is already at '{order.status.value}' or further along; can't move backwards."
            )

        if target_index > current_index + 1 and target_status not in ( OrderStatus.READY_FOR_PICKUP, OrderStatus.OUT_FOR_DELIVERY):
            raise InvalidOrderStatusTransitionException(
                f"Can't jump from '{order.status.value}' straight to '{target_status.value}'."
            )

        now = datetime.now(timezone.utc)
        order.status = target_status

        if target_status == OrderStatus.DELIVERED:
            order.delivered_at = now

            if order.payment is not None and order.payment.payment_method == "cash_on_delivery":
                order.payment.status = "paid"
                order.payment.paid_at = now

                await repo.add_payment_transaction(
                    payment_id=order.payment.id,
                    transaction_type="capture",
                    amount=order.payment.amount,
                    status="paid",
                    session=session,
                )

        await session.commit()

        order = await repo.get_by_id(order.id, session)

        return _to_order_response(order)

    @staticmethod
    async def get_order(current_user: User, order_id: int, session: AsyncSession) -> OrderResponse:
        order = await repo.get_by_id(order_id, session)

        if order is None:
            raise OrderNotFoundException()

        OrderService._assert_can_view(order, current_user)

        return _to_order_response(order)

    @staticmethod
    async def list_customer_orders(customer: User, session: AsyncSession) -> list[OrderListItemResponse]:
        orders = await repo.list_for_customer(customer.id, session)

        return [_to_list_item(order) for order in orders]

    @staticmethod
    async def list_pharmacy_orders(
        pharmacy_owner: User,
        session: AsyncSession,
        status: OrderStatus | None = None,
    ) -> list[OrderListItemResponse]:
        pharmacy = await PharmacyRepository.get_by_owner_id(pharmacy_owner.id, session)

        if pharmacy is None:
            return []

        orders = await repo.list_for_pharmacy(pharmacy.id, session, status=status)

        return [_to_list_item(order) for order in orders]

    @staticmethod
    async def get_invoice_file_path(current_user: User, order_id: int, session: AsyncSession) -> str:
        order = await repo.get_by_id(order_id, session)

        if order is None:
            raise OrderNotFoundException()

        OrderService._assert_can_view(order, current_user)

        if order.invoice is None:
            raise InvoiceNotFoundException()

        return order.invoice.file_path