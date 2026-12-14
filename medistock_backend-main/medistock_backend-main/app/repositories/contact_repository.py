
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.contact_message_model import ContactMessage
from app.schemas import ContactMessageCreate


class ContactRepository:
    @staticmethod
    async def create(message: ContactMessageCreate,session: AsyncSession) -> ContactMessage:
        contact_message = ContactMessage(
            full_name=message.full_name,
            email=message.email,
            phone=message.phone,
            subject=message.subject,
            message=message.message,
        )

        session.add(contact_message)

        await session.flush()
        await session.refresh(contact_message)

        return contact_message

    @staticmethod
    async def mark_as_notified(contact_message: ContactMessage, session: AsyncSession) -> ContactMessage:
        contact_message.is_notified = True

        await session.flush()
        await session.refresh(contact_message)

        return contact_message

    @staticmethod
    async def get_by_id(contact_message_id: int, session: AsyncSession) -> ContactMessage | None:
        query = select(ContactMessage).where(ContactMessage.id == contact_message_id)

        result = await session.execute(query)

        return result.scalar_one_or_none()