from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import Numeric, Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.order_model import Order
    from app.models.pharmacy_medicine_model import PharmacyMedicine


class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    pharmacy_medicine_id: Mapped[int | None] = mapped_column(ForeignKey("pharmacy_medicines.id"))
    medicine_name_snapshot: Mapped[str] = mapped_column(String(255), nullable=False)
    unit_price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    subtotal: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)

    order: Mapped["Order"] = relationship(back_populates="items")
    pharmacy_medicine: Mapped["PharmacyMedicine | None"] = relationship(back_populates="order_items")



