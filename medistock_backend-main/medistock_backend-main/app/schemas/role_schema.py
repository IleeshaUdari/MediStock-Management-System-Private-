from datetime import datetime
import re

from pydantic import BaseModel, ConfigDict, Field, field_validator


def validate_role_name(value: str) -> str:
    value = value.strip()

    if not value:
        raise ValueError("Role name cannot be empty.")

    if not re.fullmatch(r"^[A-Za-z][A-Za-z0-9 _-]*$", value):
        raise ValueError("Role name can only contain letters, numbers, spaces, underscores, and hyphens.")

    return value


class RoleCreate(BaseModel):
    name: str = Field(...,min_length=2,max_length=50,description="Name of the role",)

    description: str | None = Field(default=None,max_length=255,description="Description of the role",)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        return validate_role_name(value)

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()

            if not value:
                return None

        return value


class RoleUpdate(BaseModel):
    name: str | None = Field(default=None,min_length=2,max_length=50,description="Updated name of the role",)

    description: str | None = Field(default=None,max_length=255,description="Updated description of the role",)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is not None:
            return validate_role_name(value)

        return value

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()

            if not value:
                return None

        return value


class RoleResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class RoleListResponse(BaseModel):
    roles: list[RoleResponse]
    total: int = Field(...,ge=0,description="Total number of roles",)

    model_config = ConfigDict(from_attributes=True)
