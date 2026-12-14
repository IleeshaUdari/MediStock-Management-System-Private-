from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CategoryBase(BaseModel):
    name: str = Field(..., max_length=150)
    slug: str = Field(..., max_length=180)
    description: str | None = None
    icon_url: str | None = Field(None, max_length=500)
    display_order: int = 0
    is_active: bool = True


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = Field(None, max_length=150)
    slug: str | None = Field(None, max_length=180)
    description: str | None = None
    icon_url: str | None = Field(None, max_length=500)
    display_order: int | None = None
    is_active: bool | None = None


class CategoryResponse(CategoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime