from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.category_schema import CategoryResponse
from app.schemas.medicine_category_schema import MedicineCategoryResponse
from app.schemas.medicine_image_schema import MedicineImageResponse
from app.schemas.pharmacy_medicine_schema import PharmacyMedicineResponse
from app.schemas.review_schema import ReviewResponse


class MedicineBase(BaseModel):
    name: str = Field(..., max_length=255)
    generic_name: str | None = Field(None, max_length=255)
    category_id: int | None = None
    medicine_categories_id: int
    manufacturer: str | None = Field(None, max_length=255)
    brand: str | None = Field(None, max_length=255)
    description: str | None = Field(None, max_length=500)
    composition: str | None = Field(None, max_length=500)
    strength: str | None = Field(None, max_length=50)
    pack_size: str | None = Field(None, max_length=50)
    requires_prescription: bool = False
    is_controlled_substance: bool = False
    storage_instructions: str | None = Field(None, max_length=500)
    is_active: bool = True

class MedicineCreate(MedicineBase):
    pass


class MedicineUpdate(BaseModel):
    name: str | None = Field(None, max_length=255)
    generic_name: str | None = Field(None, max_length=255)
    category_id: str | None = None
    medicine_categories_id: int | None = None
    manufacturer: str | None = Field(None, max_length=255)
    brand: str | None = Field(None, max_length=255)
    description: str | None = Field(None, max_length=500)
    composition: str | None = Field(None, max_length=500)
    strength: str | None = Field(None, max_length=50)
    pack_size: str | None = Field(None, max_length=50)
    requires_prescription: bool | None = None
    is_controlled_substance: bool | None = None
    storage_instructions: str | None = Field(None, max_length=500)
    is_active: bool | None = None


class MedicineResponse(MedicineBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None = None


class MedicineDetail(MedicineResponse):
    model_config = ConfigDict(from_attributes=True)

    category: CategoryResponse | None = None
    medicine_category: MedicineCategoryResponse
    images: list[MedicineImageResponse] = Field(default_factory=list)
    # pharmacy_medicines: list[PharmacyMedicineRead] = Field(default_factory=list)
    reviews: list[ReviewResponse] =  Field(default_factory=list)


class MedicineSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    generic_name: str | None = None
    brand: str | None = None
    strength: str | None = None
    pack_size: str | None = None
    requires_prescription: bool
    is_active: bool