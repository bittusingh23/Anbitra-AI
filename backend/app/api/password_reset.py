
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.rate_limiter import limiter

from app.schemas.password_reset import (
    ForgotPasswordRequest,
    ResetPasswordRequest
)

from app.services.password_reset_service import (
    request_password_reset,
    reset_password
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Password Recovery"]
)


# ==========================================
# FORGOT PASSWORD
# ==========================================

@router.post("/forgot-password")
@limiter.limit("3/10 minutes")
def forgot_password(
    request: Request,
    data: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):

    return request_password_reset(
        db=db,
        email=data.email
    )


# ==========================================
# RESET PASSWORD
# ==========================================

@router.post("/reset-password")
@limiter.limit("5/10 minutes")
def change_forgotten_password(
    request: Request,
    data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):

    return reset_password(
        db=db,
        email=data.email,
        otp=data.otp,
        new_password=data.new_password
    )
