from pydantic import BaseModel, ConfigDict, Field


class MedicineImageBase(BaseModel):
    image_url: str = Field(..., max_length=500)
    is_primary: bool = False
    display_order: int = 0


class MedicineImageCreate(MedicineImageBase):
    medicine_id: int


class MedicineImageUpdate(BaseModel):
    image_url: str | None = Field(None, max_length=500)
    is_primary: bool | None = None
    display_order: int | None = None


class MedicineImageResponse(MedicineImageBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    medicine_id: int