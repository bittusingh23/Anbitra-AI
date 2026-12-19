
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import hash_password


def get_user_by_email(
    db: Session,
    email: str
) -> User | None:

    statement = select(User).where(
        User.email == email.strip().lower()
    )

    return db.scalar(statement)


def register_user(
    db: Session,
    user_data: UserCreate
) -> User:

    email = str(user_data.email).strip().lower()

    existing_user = get_user_by_email(db, email)

    if existing_user is not None:
        raise ValueError("Email already registered")

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        hashed_password=hash_password(
            user_data.password
        )
    )

    db.add(new_user)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        if get_user_by_email(db, email) is not None:
            raise ValueError(
                "Email already registered"
            )

        raise

    db.refresh(new_user)

    return new_user
