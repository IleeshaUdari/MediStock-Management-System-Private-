from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field

class ContactMessageCreate(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=150, description="Sender's full name")
    email: EmailStr = Field(..., description="Sender's email address, used to reply back")
    phone: str | None = Field(None, max_length=30, description="Optional contact phone number")
    subject: str = Field(..., min_length=1, max_length=150, description="Reason for contacting support")
    message: str = Field(..., min_length=10, max_length=2000, description="The message body")

class ContactMessageResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str | None = None
    subject: str
    message: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)