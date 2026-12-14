from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import UniqueConstraint, ForeignKey, Integer, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.cart_model import Cart
    from app.models.pharmacy_medicine_model import PharmacyMedicine


class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (
        UniqueConstraint("cart_id", "pharmacy_medicine_id"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    cart_id: Mapped[int] = mapped_column(ForeignKey("carts.id", ondelete="CASCADE"), nullable=False)
    pharmacy_medicine_id: Mapped[int] = mapped_column(
        ForeignKey("pharmacy_medicines.id", ondelete="CASCADE"), nullable=False
    )
    quantity: Mapped[int] = mapped_column(Integer, server_default="1")
    added_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    cart: Mapped["Cart"] = relationship(back_populates="items")
    pharmacy_medicine: Mapped["PharmacyMedicine"] = relationship(back_populates="cart_items")


