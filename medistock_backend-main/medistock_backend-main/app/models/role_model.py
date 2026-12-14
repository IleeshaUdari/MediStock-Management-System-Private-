from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, SmallInteger, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user_model import User


class Role(Base):
    __tablename__ = "roles"

    id: Mapped[int] = mapped_column(SmallInteger,primary_key=True,autoincrement=True,index=True,)
    name: Mapped[str] = mapped_column(String(50),unique=True,nullable=False,index=True,)
    description: Mapped[str | None] = mapped_column(String(255),nullable=True,)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True),server_default=func.now(),nullable=False,)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True),server_default=func.now(),onupdate=func.now(),nullable=False,)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True),nullable=True,index=True,)

    users: Mapped[list["User"]] = relationship("User",back_populates="role",)
