from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.contact_repository import ContactRepository as repo
from app.schemas import ContactMessageCreate, ContactMessageResponse
from app.services.email_service import send_contact_notification_email, send_contact_acknowledgement_email


class ContactService:
    @staticmethod
    async def submit_message(payload: ContactMessageCreate, session: AsyncSession) -> ContactMessageResponse:
        contact_message = await repo.create(message=payload,session=session)

        await session.commit()

        send_contact_notification_email(
            full_name=contact_message.full_name,
            sender_email=contact_message.email,
            subject=contact_message.subject,
            message_body=contact_message.message,
            phone=contact_message.phone,
        )

        send_contact_acknowledgement_email(
            to_email=contact_message.email,
            full_name=contact_message.full_name,
            subject=contact_message.subject,
        )

        return ContactMessageResponse.model_validate(contact_message)