from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.envelop import EnvelopeRoute
from app.database import get_db
from app.schemas import ContactMessageCreate, ContactMessageResponse
from app.services.contact_service import ContactService

router = APIRouter(prefix="/api/v1/contact", tags=["Contact"], route_class=EnvelopeRoute)


@router.post("", response_model=ContactMessageResponse, status_code=status.HTTP_201_CREATED)
async def submit_contact_message(payload: ContactMessageCreate, db: AsyncSession = Depends(get_db)):
    return await ContactService.submit_message(payload=payload, session=db)