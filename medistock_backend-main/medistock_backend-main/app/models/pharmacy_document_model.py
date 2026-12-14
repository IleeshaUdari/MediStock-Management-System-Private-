from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from .pharmacy_model import Pharmacy
    from .user_model import User


class PharmacyDocument(Base):
    __tablename__ = "pharmacy_documents"

    id: Mapped[int] = mapped_column(Integer,primary_key=True,autoincrement=True)
    pharmacy_id: Mapped[int] = mapped_column(
        ForeignKey("pharmacies.id", ondelete="CASCADE"),nullable=False,index=True)
    document_url: Mapped[str] = mapped_column(String(500),nullable=False)
    document_type: Mapped[str] = mapped_column(String(100),nullable=False)
    verified: Mapped[bool] = mapped_column(Boolean,nullable=False,default=False,server_default="false")
    verified_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"),nullable=True,index=True)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True),nullable=True)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True),server_default=func.now(),nullable=False)

    pharmacy: Mapped["Pharmacy"] = relationship("Pharmacy",back_populates="documents",foreign_keys=[pharmacy_id])
    verifier: Mapped["User | None"] = relationship(back_populates="pharmacy_documents_verified", foreign_keys=[verified_by])