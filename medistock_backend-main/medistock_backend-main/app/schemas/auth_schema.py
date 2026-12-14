from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, Field, EmailStr, ConfigDict, field_validator
from app.models import ROLE_ID_TO_NAME

from app.schemas.user_schema import validate_password_strength, validate_date_of_birth, validate_nic_format, validate_sl_phone

class UserAuthResponse(BaseModel):
    id: str
    email: str
    role: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    email_verified: bool
    pharmacy_approved: Optional[bool] = None
    permissions: Optional[List[str]] = None
    avatar_url: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_user(cls, user, pharmacy_approved: Optional[bool] = None) -> "UserAuthResponse":
        return cls(
            id=str(user.id),
            email=user.email,
            role=ROLE_ID_TO_NAME.get(user.role_id, "customer"),
            first_name=user.first_name,
            last_name=user.last_name,
            phone=user.phone,
            email_verified=user.is_email_verified,
            pharmacy_approved=pharmacy_approved,
            permissions=None,
            avatar_url=user.profile_image_url,
            created_at=user.created_at,
        )

class AuthResponse(BaseModel):
    user: UserAuthResponse
    access_token: str
    expires_in: int
    has_refresh_session: bool

class AuthUserCreate(BaseModel):
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=20)
    password: str = Field(..., min_length=8, max_length=128)
    first_name: str = Field(..., min_length=3, max_length=100)
    last_name: str = Field(..., min_length=3, max_length=100)
    nic_number: str = Field(..., min_length=10, max_length=12)
    date_of_birth: Optional[date] = None
    role_id: int

    @field_validator("nic_number")
    @classmethod
    def validate_nic(cls, value: str) -> str:
        return validate_nic_format(value)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: Optional[str]) -> Optional[str]:
        return validate_sl_phone(value) if value else value

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, value: date) -> date:
        return validate_date_of_birth(value)

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return validate_password_strength(value)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class CustomerRegisterRequest(BaseModel):
    first_name: str = Field(..., min_length=3, max_length=100)
    last_name: str = Field(..., min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    phone: Optional[str] = Field(default=None, max_length=20)
    nic: str = Field(..., min_length=10, max_length=12)
    dob: date

    @field_validator("nic")
    @classmethod
    def validate_nic(cls, value: str) -> str:
        return validate_nic_format(value)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: Optional[str]) -> Optional[str]:
        return validate_sl_phone(value) if value else value

    @field_validator("dob")
    @classmethod
    def validate_dob(cls, value: date) -> date:
        return validate_date_of_birth(value)

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return validate_password_strength(value)


class PharmacyRegisterRequest(BaseModel):
    first_name: str = Field(..., min_length=3, max_length=100)
    last_name: str = Field(..., min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    phone: str = Field(..., max_length=20)
    nic: str = Field(..., min_length=10, max_length=12)

    pharmacy_name: str = Field(..., min_length=2, max_length=200)
    pharmacy_registration_no: str = Field(..., min_length=2, max_length=100)
    nmra_license_number: str = Field(..., min_length=2, max_length=100)
    business_email: EmailStr
    business_phone: str = Field(..., max_length=20)
    description: Optional[str] = None
    open_24_hours: bool = False
    delivery_available: bool = False

    additional_address_line1: Optional[str] = None
    additional_address_line2: Optional[str] = None
    additional_city: Optional[str] = None
    additional_district: Optional[str] = None
    additional_postal_code: Optional[str] = None

    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)

    @field_validator("nic")
    @classmethod
    def validate_nic(cls, value: str) -> str:
        return validate_nic_format(value)

    @field_validator("phone", "business_phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        return validate_sl_phone(value)

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return validate_password_strength(value)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return validate_password_strength(value)


class VerifyEmailOtpRequest(BaseModel):
    code: str = Field(..., min_length=4, max_length=10)


class OAuthExchangeRequest(BaseModel):
    provider: str
    supabase_access_token: str


class MessageResponse(BaseModel):
    message: str
