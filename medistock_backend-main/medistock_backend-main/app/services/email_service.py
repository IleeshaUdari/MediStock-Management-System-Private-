import logging
from email.message import EmailMessage
import aiosmtplib
from app.core.settings import settings
import asyncio

logger = logging.getLogger("medistock.email")

async def _send_email(to_email: str, subject: str, html_body: str, text_body: str) -> None:
    if not settings.SMTP_HOST:

        logger.warning( "SMTP_HOST is not configured -- email NOT sent. " 
                        "Subject: %r  To: %s  Body: %s",
                   subject, to_email, text_body,
        )
        return

    message = EmailMessage()
    message["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")

    try:
        await aiosmtplib.send(
            message,
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            username=settings.SMTP_USERNAME or None,
            password=settings.SMTP_PASSWORD or None,
            start_tls=settings.SMTP_USE_TLS,
        )
    except Exception:

        logger.exception("Failed to send email to %s (subject=%r)", to_email, subject)


def send_verification_email(to_email: str, code: str) -> None:
    subject = "Your MediStock verification code"

    text_body = (
        f"Your MediStock email verification code is: {code}\n\n"
        f"This code expires in 15 minutes. If you didn't request this, "
        f"you can safely ignore this email."
    )

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock</h2>
        <p>Your email verification code is:</p>
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color:#1e3a8a;">{code}</p>
        <p style="color:#6b7280; font-size: 14px;">This code expires in 15 minutes.
        If you didn't request this, you can safely ignore this email.</p>
    </div>
    """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))


def send_password_reset_email(to_email: str, raw_token: str) -> None:
    subject = "Reset your MediStock password"

    reset_url = f"{settings.ALLOWED_ORIGINS.rstrip('/')}/reset-password?token={raw_token}"

    text_body = (
        f"We received a request to reset your MediStock password.\n\n"
        f"Open this link to set a new password:\n{reset_url}\n\n"
        f"This link expires in 30 minutes. If you didn't request this, "
        f"you can safely ignore this email."
    )

    html_body = f"""
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
            <h2 style="color:#1e3a8a;">MediStock</h2>
            <p>We received a request to reset your password. Click the button
            below to set a new one:</p>
            <p style="text-align:center; margin: 28px 0;">
                <a href="{reset_url}"
                   style="background:#1e3a8a; color:#ffffff; text-decoration:none;
                          padding:12px 28px; border-radius:8px; font-weight:bold;
                          display:inline-block;">
                    Reset Password
                </a>
            </p>
            <p style="color:#6b7280; font-size: 13px;">Or copy and paste this link into your browser:</p>
            <p style="font-size: 13px; word-break: break-all; color:#1e3a8a;">{reset_url}</p>
            <p style="color:#6b7280; font-size: 14px;">This link expires in 30 minutes.
            If you didn't request this, you can safely ignore this email.</p>
        </div>
        """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))


async def _send_email_with_reply_to(to_email: str, subject: str, html_body: str, text_body: str, reply_to: str | None = None) -> None:


    if not settings.SMTP_HOST:
        logger.warning("SMTP_HOST is not configured -- email NOT sent. "
                       "Subject: %r  To: %s  Body: %s",
                       subject, to_email, text_body,
                       )
        return

    message = EmailMessage()
    message["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
    message["To"] = to_email
    message["Subject"] = subject

    if reply_to:
        message["Reply-To"] = reply_to

    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")

    try:
        await aiosmtplib.send(
            message,
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            username=settings.SMTP_USERNAME or None,
            password=settings.SMTP_PASSWORD or None,
            start_tls=settings.SMTP_USE_TLS,
        )
    except Exception:

        logger.exception("Failed to send email to %s (subject=%r)", to_email, subject)


def send_contact_notification_email( full_name: str, sender_email: str, subject: str, message_body: str, phone: str | None = None) -> None:


    notify_to = settings.CONTACT_NOTIFICATION_EMAIL or settings.SMTP_FROM_EMAIL

    if not notify_to:
        logger.warning(
            "CONTACT_NOTIFICATION_EMAIL is not configured -- contact notification NOT sent. "
            "From: %s <%s>  Subject: %r",
            full_name, sender_email, subject,
        )
        return

    email_subject = f"[Contact Us] {subject}"

    text_body = (
        f"New contact us message received.\n\n"
        f"Name: {full_name}\n"
        f"Email: {sender_email}\n"
        f"Phone: {phone or 'N/A'}\n"
        f"Subject: {subject}\n\n"
        f"Message:\n{message_body}\n"
    )

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock - New Contact Us Message</h2>
        <table style="width:100%; border-collapse: collapse; font-size: 14px; color:#1f2937;">
            <tr><td style="padding:4px 0; font-weight:bold; width:100px;">Name</td><td>{full_name}</td></tr>
            <tr><td style="padding:4px 0; font-weight:bold;">Email</td><td>{sender_email}</td></tr>
            <tr><td style="padding:4px 0; font-weight:bold;">Phone</td><td>{phone or 'N/A'}</td></tr>
            <tr><td style="padding:4px 0; font-weight:bold;">Subject</td><td>{subject}</td></tr>
        </table>
        <p style="font-weight:bold; margin-top:16px; color:#1f2937;">Message:</p>
        <p style="white-space: pre-wrap; color:#374151; font-size: 14px;">{message_body}</p>
    </div>
    """

    asyncio.create_task(
        _send_email_with_reply_to(notify_to, email_subject, html_body, text_body, reply_to=sender_email)
    )


def send_contact_acknowledgement_email(to_email: str, full_name: str, subject: str) -> None:

    email_subject = "We received your message - MediStock Support"

    text_body = (
        f"Hi {full_name},\n\n"
        f"Thanks for reaching out to MediStock about '{subject}'. "
        f"Our support team has received your message and will get back to you shortly.\n\n"
        f"MediStock Support"
    )

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock</h2>
        <p>Hi {full_name},</p>
        <p>Thanks for reaching out to MediStock about <strong>{subject}</strong>.
        Our support team has received your message and will get back to you shortly.</p>
        <p style="color:#6b7280; font-size: 14px;">MediStock Support</p>
    </div>
    """

    asyncio.create_task(_send_email(to_email, email_subject, html_body, text_body))


def send_password_reset_email(to_email: str, raw_token: str) -> None:
    subject = "Reset your MediStock password"

    reset_url = f"{settings.ALLOWED_ORIGINS.rstrip('/')}/reset-password?token={raw_token}"

    text_body = (
        f"We received a request to reset your MediStock password.\n\n"
        f"Open this link to set a new password:\n{reset_url}\n\n"
        f"This link expires in 30 minutes. If you didn't request this, "
        f"you can safely ignore this email."
    )

    html_body = f"""
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
            <h2 style="color:#1e3a8a;">MediStock</h2>
            <p>We received a request to reset your password. Click the button
            below to set a new one:</p>
            <p style="text-align:center; margin: 28px 0;">
                <a href="{reset_url}"
                   style="background:#1e3a8a; color:#ffffff; text-decoration:none;
                          padding:12px 28px; border-radius:8px; font-weight:bold;
                          display:inline-block;">
                    Reset Password
                </a>
            </p>
            <p style="color:#6b7280; font-size: 13px;">Or copy and paste this link into your browser:</p>
            <p style="font-size: 13px; word-break: break-all; color:#1e3a8a;">{reset_url}</p>
            <p style="color:#6b7280; font-size: 14px;">This link expires in 30 minutes.
            If you didn't request this, you can safely ignore this email.</p>
        </div>
        """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))

def send_pharmacy_verified_email(to_email: str, pharmacy_name: str) -> None:
    subject = "Your pharmacy has been verified on MediStock"

    dashboard_url = f"{settings.ALLOWED_ORIGINS.rstrip('/')}/pharmacy/dashboard"

    text_body = (
        f"Good news! Your pharmacy \"{pharmacy_name}\" has been reviewed and "
        f"verified by the MediStock team.\n\n"
        f"Your pharmacy is now live and visible to customers on MediStock.\n\n"
        f"You can manage your storefront here: {dashboard_url}"
    )

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock</h2>
        <p>Good news! Your pharmacy <strong>{pharmacy_name}</strong> has been
        reviewed and verified by the MediStock team.</p>
        <p>Your pharmacy is now <strong>live</strong> and visible to customers
        browsing MediStock.</p>
        <p style="text-align:center; margin: 28px 0;">
            <a href="{dashboard_url}"
               style="background:#1e3a8a; color:#ffffff; text-decoration:none;
                      padding:12px 28px; border-radius:8px; font-weight:bold;
                      display:inline-block;">
                Go to Pharmacy Dashboard
            </a>
        </p>
        <p style="color:#6b7280; font-size: 14px;">Thank you for partnering with MediStock.</p>
    </div>
    """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))

def send_order_received_email(to_email: str, order_number: str, requires_prescription_review: bool) -> None:

    subject = f"We received your order {order_number}"

    if requires_prescription_review:
        status_line = (
            "Your order is pending while our pharmacist reviews the prescription you uploaded. "
            "We'll email you as soon as it's confirmed."
        )
    else:
        status_line = "Your order is pending confirmation from the pharmacy. We'll email you shortly."

    text_body = (
        f"Thank you for your order {order_number}.\n\n{status_line}\n\n"
        f"An invoice for this order has been generated and is available in your account."
    )

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock</h2>
        <p>Thank you for your order <strong>{order_number}</strong>.</p>
        <p>{status_line}</p>
        <p style="color:#6b7280; font-size: 14px;">An invoice for this order has been generated
        and is available in your account.</p>
    </div>
    """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))


def send_order_confirmed_email(to_email: str, order_number: str, expected_delivery_at) -> None:

    subject = f"Your order {order_number} is confirmed"

    eta = expected_delivery_at.strftime("%d %b %Y") if expected_delivery_at else "within 2 days"

    text_body = (
        f"Good news! Your order {order_number} has been confirmed by the pharmacy "
        f"and is being prepared. Expected delivery: {eta}."
    )

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock</h2>
        <p>Good news! Your order <strong>{order_number}</strong> has been confirmed by the
        pharmacy and is now being prepared.</p>
        <p style="color:#065f46; font-weight:bold;">Expected delivery: {eta}</p>
    </div>
    """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))


def send_prescription_rejected_email(to_email: str, order_number: str, reason: str) -> None:
    subject = f"Update on your order {order_number}"

    text_body = (
        f"We're sorry, but the prescription submitted for order {order_number} could not "
        f"be accepted by the pharmacy.\n\nReason: {reason}\n\n"
        f"This order has been cancelled. Please place a new order with a valid prescription."
    )

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock</h2>
        <p>We're sorry, but the prescription submitted for order
        <strong>{order_number}</strong> could not be accepted by the pharmacy.</p>
        <p style="color:#991b1b;"><strong>Reason:</strong> {reason}</p>
        <p style="color:#6b7280; font-size: 14px;">This order has been cancelled. Please place a
        new order with a valid prescription.</p>
    </div>
    """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))


def send_order_cancelled_email(to_email: str, order_number: str, reason: str | None) -> None:
    subject = f"Your order {order_number} has been cancelled"

    reason_text = reason or "No reason was provided."

    text_body = f"Your order {order_number} has been cancelled.\n\nReason: {reason_text}"

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#1e3a8a;">MediStock</h2>
        <p>Your order <strong>{order_number}</strong> has been cancelled.</p>
        <p style="color:#6b7280; font-size: 14px;"><strong>Reason:</strong> {reason_text}</p>
    </div>
    """

    asyncio.create_task(_send_email(to_email, subject, html_body, text_body))
