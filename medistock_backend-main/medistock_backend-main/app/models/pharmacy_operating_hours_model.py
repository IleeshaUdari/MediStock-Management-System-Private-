from datetime import time
from typing import TYPE_CHECKING

from sqlalchemy import UniqueConstraint, ForeignKey, SmallInteger, Time, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.pharmacy_model import Pharmacy


class PharmacyOperatingHours(Base):
    __tablename__ = "pharmacy_operating_hours"
    __table_args__ = (
        UniqueConstraint("pharmacy_id", "day_of_week"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    pharmacy_id: Mapped[int] = mapped_column(ForeignKey("pharmacies.id", ondelete="CASCADE"),nullable=False)
    day_of_week: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    open_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    close_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    is_closed: Mapped[bool] = mapped_column(Boolean, server_default="false", nullable=False, default=False)

    pharmacy: Mapped["Pharmacy"] = relationship(back_populates="operating_hours")
