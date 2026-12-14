from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import String, ForeignKey, Boolean, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.category_model import Category
    from app.models.medicine_category_model import MedicineCategory
    from app.models.medicine_image_model import MedicineImage
    from app.models.pharmacy_medicine_model import PharmacyMedicine
    from app.models.prescription_item_model import PrescriptionItem
    from app.models.review_model import Review


class Medicine(Base):
    __tablename__ = "medicines"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    generic_name: Mapped[str | None] = mapped_column(String(255))
    category_id: Mapped[int | None] = mapped_column(
        ForeignKey("categories.id", ondelete="SET NULL"),
        nullable=True
    )
    medicine_categories_id: Mapped[int] = mapped_column(
        ForeignKey("medicine_categories.id"),
        nullable=False
    )
    manufacturer: Mapped[str | None] = mapped_column(String(255), nullable=True)
    brand: Mapped[str | None] = mapped_column(String(255), nullable=True)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    composition: Mapped[str | None] = mapped_column(String(500), nullable=True)
    strength: Mapped[str | None] = mapped_column(String(50), nullable=True)
    pack_size: Mapped[str | None] = mapped_column(String(50), nullable=True)
    requires_prescription: Mapped[bool] = mapped_column(Boolean, server_default="false", nullable=False,default=False)
    is_controlled_substance: Mapped[bool] = mapped_column(Boolean, server_default="false", nullable=False,default=False)
    storage_instructions: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    category: Mapped["Category | None"] = relationship(back_populates="medicines")
    medicine_category: Mapped["MedicineCategory"] = relationship(back_populates="medicines")
    images: Mapped[list["MedicineImage"]] = relationship(back_populates="medicine", cascade="all, delete-orphan")
    pharmacy_medicines: Mapped[list["PharmacyMedicine"]] = relationship(back_populates="medicine")
    prescription_items: Mapped[list["PrescriptionItem"]] = relationship(back_populates="medicine")
    reviews: Mapped[list["Review"]] = relationship(back_populates="medicine")
