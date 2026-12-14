from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, Boolean, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.medicine_model import Medicine


class MedicineImage(Base):
    __tablename__ = "medicine_images"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    medicine_id: Mapped[int] = mapped_column(ForeignKey("medicines.id", ondelete="CASCADE"), nullable=False)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    is_primary: Mapped[bool] = mapped_column(Boolean, server_default="false", nullable=False, default=False)
    display_order: Mapped[int] = mapped_column(Integer, server_default="0")

    medicine: Mapped["Medicine"] = relationship(back_populates="images")
