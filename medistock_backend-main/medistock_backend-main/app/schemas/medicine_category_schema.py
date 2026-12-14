from pydantic import BaseModel, ConfigDict, Field


class MedicineCategoryBase(BaseModel):
    name: str = Field(..., max_length=45)


class MedicineCategoryCreate(MedicineCategoryBase):
    pass


class MedicineCategoryUpdate(BaseModel):
    name: str | None = Field(None, max_length=45)


class MedicineCategoryResponse(MedicineCategoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int