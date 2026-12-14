from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, Date, Enum, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user_model import User
    from app.models.pharmacy_model import Pharmacy
    from app.models.order_model import Order
    from app.models.prescription_item_model import PrescriptionItem

class Prescription(Base):
    __tablename__ = "prescriptions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    doctor_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    hospital_clinic: Mapped[str | None] = mapped_column(String(255), nullable=True)
    issued_date: Mapped[date | None] = mapped_column(Date,nullable=True)
    status: Mapped[str] = mapped_column(
        Enum("pending_review", "approved", "rejected", "expired", "cancelled", name="prescription_status"),
        server_default="pending_review",
    )
    reviewed_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    pharmacy_id: Mapped[int | None] = mapped_column(ForeignKey("pharmacies.id"))
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True),nullable=True)
    rejection_reason: Mapped[str | None] = mapped_column(String(500))
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(),
                                                 onupdate=func.now(), nullable=False)

    customer: Mapped["User"] = relationship(back_populates="prescriptions", foreign_keys=[customer_id])
    reviewer: Mapped["User | None"] = relationship(back_populates="prescriptions_reviewed", foreign_keys=[reviewed_by])
    pharmacy: Mapped["Pharmacy | None"] = relationship(back_populates="prescriptions")

    items: Mapped[list["PrescriptionItem"]] = relationship(back_populates="prescription", cascade="all, delete-orphan")
    orders: Mapped[list["Order"]] = relationship(back_populates="prescription")



