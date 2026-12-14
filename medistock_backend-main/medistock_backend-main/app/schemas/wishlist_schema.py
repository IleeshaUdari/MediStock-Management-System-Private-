from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class StockStatus(StrEnum):
    IN_STOCK = "in_stock"
    LOW_STOCK = "low_stock"
    OUT_OF_STOCK = "out_of_stock"


class WishlistItemAdd(BaseModel):
    pharmacy_medicine_id: int = Field(
        ...,
        gt=0,
        description="ID of the pharmacy medicine listing to add to the wishlist",
    )


class WishlistItemResponse(BaseModel):
    id: int
    pharmacy_medicine_id: int
    medicine_id: int
    name: str
    category: str | None = None
    price: Decimal
    rating: float = 0.0
    image_url: str | None = None
    stock_status: StockStatus
    added_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WishlistResponse(BaseModel):
    id: int
    customer_id: int
    items: list[WishlistItemResponse]
    total: int = Field(..., ge=0, description="Total number of items in the wishlist")
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
