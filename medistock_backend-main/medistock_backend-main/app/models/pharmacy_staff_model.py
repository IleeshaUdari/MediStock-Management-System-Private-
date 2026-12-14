from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import UniqueConstraint, ForeignKey, String, Boolean, DateTime, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.pharmacy_model import Pharmacy
    from app.models.user_model import User


class PharmacyStaff(Base):
    __tablename__ = "pharmacy_staff"
    __table_args__ = (
        UniqueConstraint("pharmacy_id", "user_id"),
    )
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    pharmacy_id: Mapped[int] = mapped_column(ForeignKey("pharmacies.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    position: Mapped[str | None] = mapped_column(String(100), server_default="Pharmacist", nullable=False)
    permissions: Mapped[dict] = mapped_column(JSONB, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False, default=True)
    invited_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(),
                                                 onupdate=func.now(), nullable=False)

    pharmacy: Mapped["Pharmacy"] = relationship(back_populates="staff")
    user: Mapped["User"] = relationship(back_populates="pharmacy_staff_memberships", foreign_keys=[user_id])
    inviter: Mapped["User | None"] = relationship(back_populates="staff_invitations_sent", foreign_keys=[invited_by])


