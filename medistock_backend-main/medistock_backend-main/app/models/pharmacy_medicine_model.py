from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import UniqueConstraint, ForeignKey, String, Numeric, Integer, Date, Boolean, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.pharmacy_model import Pharmacy
    from app.models.medicine_model import Medicine
    from app.models.order_item_model import OrderItem
    from app.models.wishlist_item_model import WishlistItem
    from app.models.inventory_transaction_model import InventoryTransaction
    from app.models.cart_item_model import CartItem


class PharmacyMedicine(Base):
    __tablename__ = "pharmacy_medicines"
    __table_args__ = (
        UniqueConstraint("pharmacy_id", "medicine_id", "batch_number"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    pharmacy_id: Mapped[int] = mapped_column(ForeignKey("pharmacies.id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[int] = mapped_column(ForeignKey("medicines.id", ondelete="CASCADE"), nullable=False)
    sku: Mapped[str | None] = mapped_column(String(100), nullable=True)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    discount_price: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    stock_quantity: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)
    reorder_level: Mapped[int] = mapped_column(Integer, server_default="10", nullable=False)
    batch_number: Mapped[str] = mapped_column(String(100), nullable=False)
    expiry_date: Mapped[date] = mapped_column(Date, nullable=False)
    is_available: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(),
                                             nullable=False)

    pharmacy: Mapped["Pharmacy"] = relationship(back_populates="pharmacy_medicines")
    medicine: Mapped["Medicine"] = relationship(back_populates="pharmacy_medicines")

    order_items: Mapped[list["OrderItem"]] = relationship(back_populates="pharmacy_medicine")
    wishlist_items: Mapped[list["WishlistItem"]] = relationship(back_populates="pharmacy_medicine")
    inventory_transactions: Mapped[list["InventoryTransaction"]] = relationship(back_populates="pharmacy_medicine")
    cart_items: Mapped[list["CartItem"]] = relationship(back_populates="pharmacy_medicine")





