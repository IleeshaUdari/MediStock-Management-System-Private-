from datetime import datetime
from enum import StrEnum
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, func, Numeric
from sqlalchemy import Enum as SQLEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.user_model import User
    from app.models.pharmacy_medicine_model import PharmacyMedicine
    from app.models.pharmacy_document_model import PharmacyDocument
    from app.models.pharmacy_operating_hours_model import PharmacyOperatingHours
    from app.models.pharmacy_staff_model import PharmacyStaff
    from app.models.order_model import Order
    from app.models.prescription_model import Prescription
    from app.models.review_model import Review

class PharmacyStatus(StrEnum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    SUSPENDED = "suspended"


class Pharmacy(Base):
    __tablename__ = "pharmacies"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    owner_user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    pharmacy_name: Mapped[str] = mapped_column(String(200), nullable=False)
    pharmacy_registration_no: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    nmra_license_number: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    business_email: Mapped[str] = mapped_column(String(255), nullable=False)
    business_phone: Mapped[str] = mapped_column(String(20), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    open_24_hours: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    delivery_available: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    additional_address_line1: Mapped[str | None] = mapped_column(String(255), nullable=True)
    additional_address_line2: Mapped[str | None] = mapped_column(String(255), nullable=True)
    additional_city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    additional_district: Mapped[str | None] = mapped_column(String(100), nullable=True)
    additional_postal_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    latitude: Mapped[float | None] = mapped_column(Numeric(9, 6), nullable=True)
    longitude: Mapped[float | None] = mapped_column(Numeric(9, 6), nullable=True)

    nmra_document_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    business_registration_document_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    status: Mapped[PharmacyStatus] = mapped_column(SQLEnum(PharmacyStatus, name="pharmacy_status_enum"), nullable=False, default=PharmacyStatus.PENDING)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    owner: Mapped["User"] = relationship(back_populates="pharmacy")
    documents: Mapped[list["PharmacyDocument"]] = relationship(back_populates="pharmacy", cascade="all, delete-orphan")
    pharmacy_medicines: Mapped[list["PharmacyMedicine"]] = relationship(back_populates="pharmacy",
                                                                        cascade="all, delete-orphan")
    operating_hours: Mapped[list["PharmacyOperatingHours"]] = relationship(back_populates="pharmacy",
                                                                           cascade="all, delete-orphan")
    staff: Mapped[list["PharmacyStaff"]] = relationship(back_populates="pharmacy", cascade="all, delete-orphan")
    orders: Mapped[list["Order"]] = relationship(back_populates="pharmacy")
    prescriptions: Mapped[list["Prescription"]] = relationship(back_populates="pharmacy")
    reviews: Mapped[list["Review"]] = relationship(back_populates="pharmacy")