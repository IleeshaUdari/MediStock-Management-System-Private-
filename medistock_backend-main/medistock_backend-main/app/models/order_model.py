import enum
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import String, ForeignKey, Enum, Numeric, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user_model import User
    from app.models.pharmacy_model import Pharmacy
    from app.models.user_address_model import UserAddress
    from app.models.prescription_model import Prescription
    from app.models.order_item_model import OrderItem
    from app.models.payment_model import Payment
    from app.models.refund_model import Refund
    from app.models.review_model import Review
    from app.models.support_ticket_model import SupportTicket
    from app.models.delivery_model import Delivery
    from app.models.invoice_model import Invoice

class OrderStatus(str, enum.Enum):
    PENDING = "pending"
    PENDING_PAYMENT = "pending_payment"
    CONFIRMED = "confirmed"
    PROCESSING = "processing"
    READY_FOR_PICKUP = "ready_for_pickup"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    RETURNED = "returned"
    REFUNDED = "refunded"

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    order_number: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    pharmacy_id: Mapped[int] = mapped_column(ForeignKey("pharmacies.id"), nullable=False)
    delivery_address_id: Mapped[int | None] = mapped_column(ForeignKey("user_addresses.id"))
    prescription_id: Mapped[int | None] = mapped_column(ForeignKey("prescriptions.id"))
    status: Mapped[OrderStatus] = mapped_column(
        Enum(OrderStatus, name="order_status", values_callable=lambda e: [m.value for m in e]),
        server_default=OrderStatus.PENDING.value,
        nullable=False,
    )

    subtotal: Mapped[Decimal] = mapped_column(Numeric(12, 2), server_default="0.00", nullable=False)
    delivery_fee: Mapped[Decimal] = mapped_column(Numeric(10, 2), server_default="0.00", nullable=False)
    discount_amount: Mapped[Decimal] = mapped_column(Numeric(10, 2), server_default="0.00", nullable=False)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), server_default="0.00", nullable=False)
    customer_notes: Mapped[str | None] = mapped_column(String(500), nullable=True)
    cancelled_reason: Mapped[str | None] = mapped_column(String(500), nullable=True)

    recipient_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    recipient_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    recipient_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    delivery_address_line1: Mapped[str | None] = mapped_column(String(255), nullable=True)
    delivery_address_line2: Mapped[str | None] = mapped_column(String(255), nullable=True)
    delivery_city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    delivery_district: Mapped[str | None] = mapped_column(String(100), nullable=True)

    confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expected_delivery_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    ready_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True),nullable=True)
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True),nullable=True)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True),nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(),
                                                 onupdate=func.now(), nullable=False)

    customer: Mapped["User"] = relationship(back_populates="orders")
    pharmacy: Mapped["Pharmacy"] = relationship(back_populates="orders")
    delivery_address: Mapped["UserAddress | None"] = relationship(back_populates="orders")
    prescription: Mapped["Prescription | None"] = relationship(back_populates="orders")

    items: Mapped[list["OrderItem"]] = relationship(back_populates="order", cascade="all, delete-orphan")
    payment: Mapped["Payment | None"] = relationship(back_populates="order", cascade="all, delete-orphan")
    refunds: Mapped[list["Refund"]] = relationship(back_populates="order")
    reviews: Mapped[list["Review"]] = relationship(back_populates="order")
    support_tickets: Mapped[list["SupportTicket"]] = relationship(back_populates="order")
    delivery: Mapped["Delivery | None"] = relationship(back_populates="order", cascade="all, delete-orphan")
    invoice: Mapped["Invoice | None"] = relationship(back_populates="order", cascade="all, delete-orphan")

