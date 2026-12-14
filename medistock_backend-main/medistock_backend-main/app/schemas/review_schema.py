from pydantic import BaseModel, ConfigDict, Field

class ReviewBase(BaseModel):
    customer_id: int
    pharmacy_id: int | None = None
    medicine_id: int | None = None
    order_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: str | None = None


class ReviewCreate(ReviewBase):
    pass


class ReviewUpdate(BaseModel):
    rating: int | None = Field(None, ge=1, le=5)
    comment: str | None = None


class ReviewResponse(ReviewBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
