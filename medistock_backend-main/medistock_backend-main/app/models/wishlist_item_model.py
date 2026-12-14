from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import UniqueConstraint, ForeignKey, func, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.wishlist_model import Wishlist
    from app.models.pharmacy_medicine_model import PharmacyMedicine


class WishlistItem(Base):
    __tablename__ = "wishlist_items"
    __table_args__ = (
        UniqueConstraint("wishlist_id", "pharmacy_medicine_id"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    wishlist_id: Mapped[int] = mapped_column(ForeignKey("wishlists.id", ondelete="CASCADE"),
                                                   nullable=False)
    pharmacy_medicine_id: Mapped[int] = mapped_column(
        ForeignKey("pharmacy_medicines.id", ondelete="CASCADE"), nullable=False
    )
    added_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    wishlist: Mapped["Wishlist"] = relationship(back_populates="items")
    pharmacy_medicine: Mapped["PharmacyMedicine"] = relationship(back_populates="wishlist_items")