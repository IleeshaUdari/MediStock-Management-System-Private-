from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Enum, Numeric, String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.order_model import Order
    from app.models.payment_transaction_model import PaymentTransaction
    from app.models.refund_model import Refund

class Payment(Base):
    __tablename__ = "payments"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, unique=True)
    payment_method: Mapped[str] = mapped_column(
        Enum("card", "cash_on_delivery", "bank_transfer", "mobile_wallet", "wallet_credit", name="payment_method"),
        nullable=False,
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    status: Mapped[str] = mapped_column(
        Enum(
            "pending", "authorized", "paid", "failed", "partially_refunded", "refunded", "voided",
            name="payment_status",
        ),
        server_default="pending",
    )
    gateway_provider: Mapped[str | None] = mapped_column(String(50), nullable=True)
    gateway_reference: Mapped[str | None] = mapped_column(String(255), nullable=True)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(),
                                                 onupdate=func.now(), nullable=False)

    order: Mapped["Order"] = relationship(back_populates="payment")
    transactions: Mapped[list["PaymentTransaction"]] = relationship(back_populates="payment",
                                                                    cascade="all, delete-orphan")
    refunds: Mapped[list["Refund"]] = relationship(back_populates="payment")
