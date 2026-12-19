import secrets

from datetime import datetime, timedelta, timezone

from sqlalchemy import select, update
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.core.config import settings
from app.core.security import hash_password, verify_password

from app.models.user import User
from app.models.password_reset import PasswordReset

from app.services.email_service import send_otp_email


def generate_otp() -> str:
    return f"{secrets.randbelow(1000000):06d}"


def request_password_reset(db: Session, email: str):

    user = db.scalar(
        select(User).where(
            User.email == email.strip().lower()
        ).with_for_update()
    )

    response = {
        "message": "If the account exists, an OTP will be sent."
    }

    if not user:
        return response

    now = datetime.now(timezone.utc)

    latest_request = db.scalar(
        select(PasswordReset)
        .where(PasswordReset.user_id == user.id)
        .order_by(PasswordReset.id.desc())
        .limit(1)
    )

    # Prevent repeated OTP requests
    if latest_request:
        elapsed = (
            now - latest_request.created_at
        ).total_seconds()

        if elapsed < 60:
            return response

    # Invalidate previous OTPs
    db.execute(
        update(PasswordReset)
        .where(
            PasswordReset.user_id == user.id,
            PasswordReset.is_used.is_(False)
        )
        .values(is_used=True)
    )

    otp = generate_otp()

    reset_request = PasswordReset(
        user_id=user.id,
        otp_hash=hash_password(otp),
        attempts=0,
        is_used=False,
        expires_at=now + timedelta(
            minutes=settings.OTP_EXPIRE_MINUTES
        )
    )

    db.add(reset_request)

    try:
        db.flush()
        send_otp_email(user.email, otp)
        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=503,
            detail="Unable to send email. Try again later."
        )

    return response


def reset_password(
    db: Session,
    email: str,
    otp: str,
    new_password: str
):

    if len(new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters."
        )

    user = db.scalar(
        select(User).where(
            User.email == email.strip().lower()
        ).with_for_update()
    )

    invalid_otp = HTTPException(
        status_code=400,
        detail="Invalid or expired OTP."
    )

    if not user:
        raise invalid_otp

    reset_request = db.scalar(
        select(PasswordReset)
        .where(
            PasswordReset.user_id == user.id,
            PasswordReset.is_used.is_(False)
        )
        .order_by(PasswordReset.id.desc())
        .limit(1)
        .with_for_update()
    )

    if not reset_request:
        raise invalid_otp

    now = datetime.now(timezone.utc)

    if reset_request.expires_at <= now:
        raise invalid_otp

    if reset_request.attempts >= settings.OTP_MAX_ATTEMPTS:
        raise invalid_otp

    if not verify_password(otp, reset_request.otp_hash):

        reset_request.attempts += 1

        if reset_request.attempts >= settings.OTP_MAX_ATTEMPTS:
            reset_request.is_used = True

        db.commit()

        raise invalid_otp

    # Update user password
    user.hashed_password = hash_password(new_password)

    # Prevent OTP reuse
    reset_request.is_used = True

    db.commit()

    return {
        "message": "Password reset successfully."
    }