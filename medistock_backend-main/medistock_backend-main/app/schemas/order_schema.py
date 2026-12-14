from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CheckoutPaymentMethod(StrEnum):

    CASH_ON_DELIVERY = "cash_on_delivery"
    ONLINE = "online"


class OrderItemInput(BaseModel):
    pharmacy_medicine_id: int = Field(..., gt=0)
    quantity: int = Field(..., gt=0)


class OrderCreateRequest(BaseModel):

    pharmacy_id: int = Field(..., gt=0)
    delivery_address_id: int = Field(..., gt=0, description="One of the customer's saved user_addresses.")
    items: list[OrderItemInput] = Field(..., min_length=1)
    payment_method: CheckoutPaymentMethod
    customer_notes: str | None = Field(None, max_length=500)


class OrderItemResponse(BaseModel):
    id: int
    pharmacy_medicine_id: int | None
    medicine_name_snapshot: str
    unit_price: Decimal
    quantity: int
    subtotal: Decimal

    model_config = ConfigDict(from_attributes=True)


class PaymentResponse(BaseModel):
    id: int
    payment_method: str
    amount: Decimal
    status: str
    gateway_provider: str | None = None
    gateway_reference: str | None = None
    paid_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class PrescriptionResponse(BaseModel):
    id: int
    image_url: str
    status: str
    rejection_reason: str | None = None
    reviewed_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class InvoiceResponse(BaseModel):
    id: int
    invoice_number: str
    file_url: str
    generated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    order_number: str
    customer_id: int
    pharmacy_id: int
    status: str

    subtotal: Decimal
    delivery_fee: Decimal
    discount_amount: Decimal
    total_amount: Decimal
    customer_notes: str | None = None
    cancelled_reason: str | None = None

    recipient_name: str | None = None
    recipient_phone: str | None = None
    recipient_email: str | None = None
    delivery_address_line1: str | None = None
    delivery_address_line2: str | None = None
    delivery_city: str | None = None
    delivery_district: str | None = None

    confirmed_at: datetime | None = None
    expected_delivery_at: datetime | None = None
    delivered_at: datetime | None = None
    cancelled_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

    items: list[OrderItemResponse] = []
    payment: PaymentResponse | None = None
    prescription: PrescriptionResponse | None = None
    invoice: InvoiceResponse | None = None

    model_config = ConfigDict(from_attributes=True)


class OrderListItemResponse(BaseModel):

    id: int
    order_number: str
    status: str
    total_amount: Decimal
    item_count: int
    requires_prescription_review: bool
    payment_method: str | None = None
    payment_status: str | None = None
    customer_name: str
    customer_email: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PrescriptionReviewRequest(BaseModel):
    decision: Literal["approved", "rejected"]
    rejection_reason: str | None = Field(
        None, max_length=500, description="Required when decision is 'rejected'."
    )


class OrderCancelRequest(BaseModel):
    reason: str | None = Field(None, max_length=500)

class OrderStatusUpdateRequest(BaseModel):
    status: Literal[
        "processing",
        "ready_for_pickup",
        "out_for_delivery",
        "delivered",
        "completed",
    ]