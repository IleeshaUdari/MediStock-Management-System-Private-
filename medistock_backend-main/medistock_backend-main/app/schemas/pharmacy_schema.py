from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, EmailStr, field_validator, ConfigDict

from app.models.pharmacy_model import PharmacyStatus
from app.schemas.user_schema import validate_sl_phone


class PharmacyBase(BaseModel):
    pharmacy_name: str = Field(..., min_length=2, max_length=200)
    pharmacy_registration_no: str = Field(..., min_length=2, max_length=100)
    nmra_license_number: str = Field(..., min_length=2, max_length=100)
    business_email: EmailStr
    business_phone: str = Field(..., max_length=20)
    description: Optional[str] = Field(default=None, max_length=2000)
    open_24_hours: bool = False
    delivery_available: bool = False

    additional_address_line1: Optional[str] = Field(default=None, max_length=255)
    additional_address_line2: Optional[str] = Field(default=None, max_length=255)
    additional_city: Optional[str] = Field(default=None, max_length=100)
    additional_district: Optional[str] = Field(default=None, max_length=100)
    additional_postal_code: Optional[str] = Field(default=None, max_length=20)

    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)

    @field_validator("business_phone")
    @classmethod
    def validate_business_phone(cls, value: str) -> str:
        return validate_sl_phone(value)


class PharmacyCreateByAdmin(PharmacyBase):
    owner_user_id: int = Field(..., gt=0, description="User ID of the pharmacy owner")
    nmra_document_url: Optional[str] = Field(default=None, max_length=500)
    business_registration_document_url: Optional[str] = Field(default=None, max_length=500)


class PharmacyUpdate(PharmacyBase):
    nmra_document_url: Optional[str] = Field(default=None, max_length=500)
    business_registration_document_url: Optional[str] = Field(default=None, max_length=500)


class PharmacyStatusPatch(BaseModel):
    status: PharmacyStatus = Field(..., description="New pharmacy status")
    reason: Optional[str] = Field(default=None, max_length=500)


class PharmacyOwnerSummary(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str

    model_config = ConfigDict(from_attributes=True)


class PharmacyResponse(PharmacyBase):
    id: int
    owner_user_id: int
    nmra_document_url: Optional[str] = None
    business_registration_document_url: Optional[str] = None
    status: PharmacyStatus
    owner: Optional[PharmacyOwnerSummary] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
