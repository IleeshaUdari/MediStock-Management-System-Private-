from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class CartStockStatus(StrEnum):
    IN_STOCK = "in_stock"
    LOW_STOCK = "low_stock"
    OUT_OF_STOCK = "out_of_stock"


class CartItemAdd(BaseModel):
    pharmacy_medicine_id: int = Field(..., gt=0, description="ID of the pharmacy medicine listing to add to the cart",)
    quantity: int = Field( default=1, gt=0, description="Quantity to add. If the listing is already in the cart, this is added to the existing quantity.")


class CartItemQuantityUpdate(BaseModel):
    quantity: int = Field(..., gt=0, description="New quantity for this cart item")


class CartItemResponse(BaseModel):
    id: int
    pharmacy_medicine_id: int
    medicine_id: int
    name: str
    sku: str | None = None
    variant: str | None = None
    category: str | None = None
    unit_price: Decimal
    quantity: int
    line_subtotal: Decimal
    image_url: str | None = None
    stock_status: CartStockStatus
    available_stock: int
    added_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CartResponse(BaseModel):
    id: int
    customer_id: int
    items: list[CartItemResponse]
    item_count: int = Field(..., ge=0, description="Sum of quantities across all cart items")
    subtotal: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
