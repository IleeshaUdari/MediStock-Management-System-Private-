from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Enum, String, DateTime, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.delivery_partner_model import DeliveryPartner
    from app.models.order_model import Order
    from app.models.delivery_tracking_event_model import DeliveryTrackingEvent


class Delivery(Base):
    __tablename__ = "deliveries"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"), nullable=False,
                                                unique=True)
    delivery_partner_id: Mapped[int | None] = mapped_column(ForeignKey("delivery_partners.id"))
    status: Mapped[str] = mapped_column(
        Enum(
            "unassigned", "assigned", "picked_up", "in_transit", "delivered", "failed",
            "returned_to_pharmacy",
            name="delivery_status",
        ),
        server_default="unassigned",
    )
    tracking_number: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    estimated_delivery_time: Mapped[datetime | None] = mapped_column(DateTime)
    picked_up_at: Mapped[datetime | None] = mapped_column(DateTime)
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime)
    delivery_notes: Mapped[str | None] = mapped_column(Text)
    proof_of_delivery_url: Mapped[str | None] = mapped_column(String(500))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(),
                                                 onupdate=func.now(), nullable=False)

    order: Mapped["Order"] = relationship(back_populates="delivery")
    delivery_partner: Mapped["DeliveryPartner | None"] = relationship(back_populates="deliveries")
    tracking_events: Mapped[list["DeliveryTrackingEvent"]] = relationship(
        back_populates="delivery", cascade="all, delete-orphan"
    )
