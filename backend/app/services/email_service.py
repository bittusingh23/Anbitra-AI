import smtplib
import ssl

from email.message import EmailMessage
from email.utils import formataddr

from app.core.config import settings


def send_email(
    recipient: str,
    subject: str,
    body: str
) -> None:

    if not settings.SMTP_EMAIL or not settings.SMTP_PASSWORD:
        raise RuntimeError("SMTP credentials are missing.")

    message = EmailMessage()

    message["Subject"] = subject

    message["From"] = formataddr(
        (
            settings.SMTP_FROM_NAME,
            settings.SMTP_EMAIL
        )
    )

    message["To"] = recipient
    message.set_content(body)

    context = ssl.create_default_context()

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
        timeout=30
    ) as server:

        server.ehlo()
        server.starttls(context=context)
        server.ehlo()

        server.login(
            settings.SMTP_EMAIL,
            settings.SMTP_PASSWORD
        )

        server.send_message(message)


def send_otp_email(recipient: str, otp: str) -> None:

    subject = "Anbitra AI - Password Reset OTP"

    body = f"""
Hello,

Your password reset OTP is: {otp}

This OTP will expire in
{settings.OTP_EXPIRE_MINUTES} minutes.

Do not share this OTP with anyone.

If you did not request a password reset,
please ignore this email.

Regards,
Anbitra AI Team
"""

    send_email(recipient, subject, body)