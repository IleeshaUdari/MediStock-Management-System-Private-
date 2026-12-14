import re
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field, EmailStr, field_validator, ConfigDict
from app.models.user_model import UserStatus


def validate_password_strength(value: str) -> str:
    value = value.strip()

    if len(value) < 8:
        raise ValueError("Password must contain at least 8 characters.")
    if not re.search(r"[A-Z]", value):
        raise ValueError("Password must contain at least one uppercase letter.")
    if not re.search(r"[a-z]", value):
        raise ValueError("Password must contain at least one lowercase letter.")
    if not re.search(r"\d", value):
        raise ValueError("Password must contain at least one number.")
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>_\-+=/\\[\]]", value):
        raise ValueError("Password must contain at least one special character.")

    return value

def validate_date_of_birth(value: date) -> date:
    today = date.today()
    if value > today:
        raise ValueError("Date of birth cannot be in the future.")
    age = today.year - value.year - ((today.month, today.day) < (value.month, value.day))
    if age < 16:
        raise ValueError("User must be at least 16 years old.")
    if age > 120:
        raise ValueError("Invalid date of birth.")
    return value

def validate_nic_format(value: Optional[str]) -> Optional[str]:
    if value is None:
        return value
    value = value.strip().upper()
    if not value:
        return None
    old_nic_pattern = r"^\d{9}[VX]$"
    new_nic_pattern = r"^\d{12}$"

    if not (re.fullmatch(old_nic_pattern, value) or re.fullmatch(new_nic_pattern, value)):
        raise ValueError("NIC must be in the format 123456789V or 200012345678.")
    return value

def validate_sl_phone(value: Optional[str]) -> Optional[str]:
    if value is None:
        return value
    value = value.strip()
    if not value:
        return None
    pattern = r"^(?:\+94|0)(7[01245678]\d{7})$"
    if not re.fullmatch(pattern, value):
        raise ValueError("Phone number must be a valid Sri Lankan mobile number.")
    return value


class UserBase(BaseModel):
    email: EmailStr = Field(...,description="User's email address")
    phone: Optional[str] = Field(default=None,min_length=10,max_length=13,description="User's phone number")
    first_name: str =  Field(...,min_length=2,max_length=100,description="The first name of the user")
    last_name: str =  Field(...,min_length=3,max_length=100,description="The last name of the user")
    nic_number: Optional[str] = Field(default=None, min_length=10, max_length=12, description="The nic number of the user")
    date_of_birth: Optional[date] = Field(default=None, description="Date of birth of the user")
    profile_image_url: Optional[str] = Field(default=None, max_length=500, description="The nic number of the user")

    @field_validator("nic_number")
    @classmethod
    def validate_nic(cls, value: Optional[str]) -> Optional[str]:
        return validate_nic_format(value)

    @field_validator("first_name")
    @classmethod
    def validate_first_name(cls, value: str) -> str:
        value = value.strip()

        if not re.fullmatch(r"^[A-Za-z\s.'-]+$", value):
            raise ValueError("Full name contains invalid characters.")

        return value

    @field_validator("last_name")
    @classmethod
    def validate_last_name(cls, value: str) -> str:
        value = value.strip()

        if not re.fullmatch(r"^[A-Za-z\s.'-]+$", value):
            raise ValueError("Full name contains invalid characters.")

        return value

    @field_validator("phone")
    @classmethod
    def validate_phone_number(cls, value: Optional[str]) -> Optional[str]:
        return validate_sl_phone(value)

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, value: Optional[date]) -> Optional[date]:
        if value is not None:
            return validate_date_of_birth(value)

        return value

class UserCreate(UserBase):
    phone: str = Field(...,min_length=10,max_length=13,description="User's phone number")
    nic_number: str = Field(..., min_length=10, max_length=12, description="The nic number of the user")
    password: str = Field(..., min_length=8, max_length=128, description="User's password")
    role_id: int = Field(..., gt=0, description="User's Role ID")

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return validate_password_strength(value)

class UserResponse(UserBase):
    id: int
    profile_image_url: Optional[str] = Field(default=None, alias="avatar_url")
    status: UserStatus
    role_id: int
    email_verified_at: Optional[datetime] = None
    is_email_verified: bool
    last_login_at: Optional[datetime] = None
    last_login_ip: Optional[str] = None
    failed_login_attempts: int
    locked_until: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    deleted_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

class UserUpdate(UserBase):
    pass


class UserPatch(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    nic_number: Optional[str] = None
    date_of_birth: Optional[date] = None
    profile_image_url: Optional[str] = None

    @field_validator("nic_number")
    @classmethod
    def validate_nic(cls, value: str) -> str:
        return validate_nic_format(value)

    @field_validator("first_name")
    @classmethod
    def validate_first_name(cls, value: str) -> str:
        value = value.strip()

        if not re.fullmatch(r"^[A-Za-z\s.'-]+$", value):
            raise ValueError("Full name contains invalid characters.")

        return value

    @field_validator("last_name")
    @classmethod
    def validate_last_name(cls, value: str) -> str:
        value = value.strip()

        if not re.fullmatch(r"^[A-Za-z\s.'-]+$", value):
            raise ValueError("Full name contains invalid characters.")

        return value

    @field_validator("phone")
    @classmethod
    def validate_phone_number(cls, value: str) -> str:
        return validate_sl_phone(value)

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, value: Optional[date]) -> Optional[date]:
        if value is not None:
            return validate_date_of_birth(value)

        return value

class UserProfileSelfPatch(BaseModel):

    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    nic_number: Optional[str] = None
    date_of_birth: Optional[date] = None

    @field_validator("nic_number")
    @classmethod
    def validate_nic(cls, value: Optional[str]) -> Optional[str]:
        return validate_nic_format(value)

    @field_validator("first_name")
    @classmethod
    def validate_first_name(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value
        value = value.strip()

        if not re.fullmatch(r"^[A-Za-z\s.'-]+$", value):
            raise ValueError("Full name contains invalid characters.")

        return value

    @field_validator("last_name")
    @classmethod
    def validate_last_name(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value
        value = value.strip()

        if not re.fullmatch(r"^[A-Za-z\s.'-]+$", value):
            raise ValueError("Full name contains invalid characters.")

        return value

    @field_validator("phone")
    @classmethod
    def validate_phone_number(cls, value: Optional[str]) -> Optional[str]:
        return validate_sl_phone(value)

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, value: Optional[date]) -> Optional[date]:
        if value is not None:
            return validate_date_of_birth(value)

        return value


class UserPasswordPatch(BaseModel):
    current_password: str = Field(...,min_length=8)
    new_password: str = Field(...,min_length=8,max_length=128)

    @field_validator("new_password")
    @classmethod
    def password_validator(cls,value):
        return validate_password_strength(value)

class UserRolePatch(BaseModel):
    role_id: int = Field(..., gt=0, description="User's new Role ID")

class UserStatusPatch(BaseModel):
    status: UserStatus = Field(..., description="The new account status for the user")