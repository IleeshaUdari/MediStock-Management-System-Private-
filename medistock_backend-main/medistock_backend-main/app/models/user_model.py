from typing import TYPE_CHECKING, List
from datetime import date, datetime
from enum import StrEnum
import uuid as uuid_lib
from sqlalchemy import Enum as SQLEnum, Integer, Boolean
from sqlalchemy import String, Date, DateTime, SmallInteger, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.refresh_token_model import RefreshToken

from app.database import Base


if TYPE_CHECKING:
    from app.models.pharmacy_model import Pharmacy
    from app.models.role_model import Role
    from app.models.refresh_token_model import RefreshToken
    from app.models.cart_model import Cart
    from app.models.wishlist_model import Wishlist
    from app.models.order_model import Order
    from app.models.review_model import Review
    from app.models.prescription_model import Prescription
    from app.models.notification_model import Notification
    from app.models.support_ticket_model import SupportTicket
    from app.models.support_ticket_message_model import SupportTicketMessage
    from app.models.pharmacy_staff_model import PharmacyStaff
    from app.models.pharmacy_document_model import PharmacyDocument
    from app.models.user_address_model import UserAddress
    from app.models.refund_model import Refund
    from app.models.delivery_partner_model import DeliveryPartner
    from app.models.inventory_transaction_model import InventoryTransaction

class UserStatus(StrEnum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    SUSPENDED = "suspended"
    PENDING = "pending"

class UserRoleId:
    CUSTOMER = 1
    PHARMACY_OWNER = 2
    ADMIN = 3

ROLE_ID_TO_NAME = {
    UserRoleId.CUSTOMER: "customer",
    UserRoleId.PHARMACY_OWNER: "pharmacy",
    UserRoleId.ADMIN: "admin",
}

ROLE_NAME_TO_ID = {name: role_id for role_id, name in ROLE_ID_TO_NAME.items()}


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[UserStatus] = mapped_column(SQLEnum(UserStatus, name="user_status_enum"), nullable=False,
                                               default=UserStatus.PENDING)
    nic_number: Mapped[str | None] = mapped_column(String(20), unique=True, nullable=True)
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True)
    profile_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    role_id: Mapped[int] = mapped_column(SmallInteger,ForeignKey("roles.id"), nullable=False, default=UserRoleId.CUSTOMER, index=True)
    email_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    is_email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    email_verification_code: Mapped[str | None] = mapped_column(String(10), nullable=True)
    email_verification_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    password_reset_token_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    password_reset_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_login_ip: Mapped[str | None] = mapped_column(String(100), nullable=True)
    failed_login_attempts: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    supabase_user_id: Mapped[uuid_lib.UUID | None] = mapped_column(UUID(as_uuid=True), unique=True, nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


    # Relationships

    refresh_tokens: Mapped[list["RefreshToken"]] = relationship(back_populates="user", cascade="all, delete-orphan")

    pharmacy: Mapped["Pharmacy | None"] = relationship(back_populates="owner", uselist=False)

    role: Mapped["Role"] = relationship(back_populates="users", lazy="selectin", )
    pharmacy_staff_memberships: Mapped[list["PharmacyStaff"]] = relationship(
        back_populates="user", foreign_keys="PharmacyStaff.user_id"
    )
    staff_invitations_sent: Mapped[list["PharmacyStaff"]] = relationship(
        back_populates="inviter", foreign_keys="PharmacyStaff.invited_by"
    )
    pharmacy_documents_verified: Mapped[list["PharmacyDocument"]] = relationship(back_populates="verifier")
    orders: Mapped[list["Order"]] = relationship(back_populates="customer")
    addresses: Mapped[list["UserAddress"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    prescriptions: Mapped[list["Prescription"]] = relationship(
        back_populates="customer", foreign_keys="Prescription.customer_id"
    )
    prescriptions_reviewed: Mapped[list["Prescription"]] = relationship(
        back_populates="reviewer", foreign_keys="Prescription.reviewed_by"
    )
    refunds_processed: Mapped[list["Refund"]] = relationship(back_populates="processed_by_user")
    reviews: Mapped[list["Review"]] = relationship(back_populates="customer")
    support_tickets: Mapped[list["SupportTicket"]] = relationship(
        back_populates="user", foreign_keys="SupportTicket.user_id"
    )
    support_tickets_assigned: Mapped[list["SupportTicket"]] = relationship(
        back_populates="assignee", foreign_keys="SupportTicket.assigned_to"
    )
    support_ticket_messages_sent: Mapped[list["SupportTicketMessage"]] = relationship(back_populates="sender")
    delivery_partner_profile: Mapped["DeliveryPartner | None"] = relationship(back_populates="user")
    notifications: Mapped[list["Notification"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    wishlist: Mapped["Wishlist | None"] = relationship(back_populates="customer", cascade="all, delete-orphan")
    inventory_transactions_performed: Mapped[list["InventoryTransaction"]] = relationship(
        back_populates="performed_by_user"
    )
    cart: Mapped["Cart | None"] = relationship(back_populates="customer", cascade="all, delete-orphan")



