from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class PharmacyMedicineBase(BaseModel):
    pharmacy_id: int
    medicine_id: int
    sku: str | None = Field(None, max_length=100)
    price: Decimal = Field(..., max_digits=10, decimal_places=2)
    discount_price: Decimal | None = Field(None, max_digits=10, decimal_places=2)
    stock_quantity: int = Field(default=0, ge=0)
    reorder_level: int = Field(default=10, ge=0)
    batch_number: str | None = Field(None, max_length=100)
    expiry_date: date | None = None
    is_available: bool = True


class PharmacyMedicineCreate(PharmacyMedicineBase):
    pass


class PharmacyMedicineUpdate(BaseModel):
    sku: str | None = Field(None, max_length=100)
    price: Decimal | None = Field(None, max_digits=10, decimal_places=2)
    discount_price: Decimal | None = Field(None, max_digits=10, decimal_places=2)
    stock_quantity: int | None = Field(None, ge=0)
    reorder_level: int | None = Field(None, ge=0)
    batch_number: str | None = Field(None, max_length=100)
    expiry_date: date | None = None
    is_available: bool | None = None


class PharmacyMedicineResponse(PharmacyMedicineBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime