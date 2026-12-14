from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Enum, Integer, String, Text, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user_model import User
    from app.models.pharmacy_medicine_model import PharmacyMedicine


class InventoryTransaction(Base):
    __tablename__ = "inventory_transactions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    pharmacy_medicine_id: Mapped[int] = mapped_column(
        ForeignKey("pharmacy_medicines.id", ondelete="CASCADE"), nullable=False
    )
    transaction_type: Mapped[str] = mapped_column(
        Enum(
            "restock", "sale", "adjustment", "return", "expired_removal", "damaged_removal",
            name="inventory_transaction_type",
        ),
        nullable=False,
    )
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    previous_stock: Mapped[int] = mapped_column(Integer, nullable=False)
    new_stock: Mapped[int] = mapped_column(Integer, nullable=False)
    reference_id: Mapped[str | None] = mapped_column(String(36))
    performed_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    pharmacy_medicine: Mapped["PharmacyMedicine"] = relationship(back_populates="inventory_transactions")
    performed_by_user: Mapped["User | None"] = relationship(back_populates="inventory_transactions_performed")