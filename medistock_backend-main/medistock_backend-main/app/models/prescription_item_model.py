from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.prescription_model import Prescription
    from app.models.medicine_model import Medicine


class PrescriptionItem(Base):
    __tablename__ = "prescription_items"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    prescription_id: Mapped[int] = mapped_column(ForeignKey("prescriptions.id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[int | None] = mapped_column(ForeignKey("medicines.id"))
    medicine_name_text: Mapped[str | None] = mapped_column(String(255))
    quantity: Mapped[int] = mapped_column(Integer, server_default="1", nullable=False)
    dosage_instructions: Mapped[str | None] = mapped_column(String(500), nullable=True)

    prescription: Mapped["Prescription"] = relationship(back_populates="items")
    medicine: Mapped["Medicine | None"] = relationship(back_populates="prescription_items")
