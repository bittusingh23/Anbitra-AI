
import json
import re
import logging

from app.services.prompts import (
    TUTOR_PROMPT,
    NOTES_PROMPT,
    PDF_PROMPT,
    build_system_prompt
)

from typing import Any
from datetime import datetime, timedelta, timezone

from fastapi import Request as HTTPRequest
from app.core.rate_limiter import (
    limiter,
    get_user_key,
    check_ai_limit
)

import jwt

from groq import (
    Groq,
    AuthenticationError,
    RateLimitError,
    APIConnectionError,
    APITimeoutError,
    APIStatusError
)

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session
from sqlalchemy import select
from pydantic import BaseModel, Field

from app.db.session import get_db
from app.models.user import User
from app.models.learning import LearningRecord
from app.core.config import settings
from app.core.security import verify_password, hash_password
from app.services.auth_service import get_user_by_email
from app.schemas.user import UserLogin, UserResponse


# Router and Logger

router = APIRouter(prefix="/api")
bearer = HTTPBearer()

logger = logging.getLogger("uvicorn.error")


# ==========================================
# AUTHENTICATION
# ==========================================

def current_user(
    request: HTTPRequest,
    token: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db)
):

    try:

        payload = jwt.decode(
            token.credentials,
            settings.JWT_SECRET,
            algorithms=["HS256"],
            options={"require": ["sub", "exp"]}
        )

        user = db.get(User, int(payload["sub"]))

    except (jwt.InvalidTokenError, ValueError, KeyError):

        user = None

    if not user or not user.is_active:

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session"
        )

    request.state.user_id = user.id

    return user
# Login

@router.post("/auth/login")
@limiter.limit("5/minute")
def login(
    request: HTTPRequest,
    data: UserLogin,
    db: Session = Depends(get_db)
):

    user = get_user_by_email(db, str(data.email))

    if (
        not user
        or not user.is_active
        or not verify_password(
            data.password,
            user.hashed_password
        )
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    access_token = jwt.encode(
        {
            "sub": str(user.id),
            "exp": datetime.now(timezone.utc)
            + timedelta(
                minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
            )
        },
        settings.JWT_SECRET,
        algorithm="HS256"
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# Current User

@router.get("/auth/me", response_model=UserResponse)
def me(user: User = Depends(current_user)):

    return user


# ==========================================
# USER PROFILE
# ==========================================

class Profile(BaseModel):

    full_name: str = Field(
        min_length=2,
        max_length=100
    )


@router.patch("/auth/me", response_model=UserResponse)
def profile(
    data: Profile,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    user.full_name = data.full_name.strip()

    db.commit()
    db.refresh(user)

    return user


# ==========================================
# CHANGE PASSWORD
# ==========================================

class PasswordChange(BaseModel):

    current_password: str

    new_password: str = Field(
        min_length=8,
        max_length=128
    )


@router.post("/auth/password")
def password(
    data: PasswordChange,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    if not verify_password(
        data.current_password,
        user.hashed_password
    ):

        raise HTTPException(
            status_code=400,
            detail="Incorrect current password"
        )

    user.hashed_password = hash_password(
        data.new_password
    )

    db.commit()

    return {"ok": True}


# ==========================================
# AI REQUEST SCHEMA
# ==========================================

class Request(BaseModel):

    topic: str = Field(
        min_length=1,
        max_length=12000
    )

    options: dict[str, Any] = Field(
        default_factory=dict
    )


# ==========================================
# GROQ LLM INTEGRATION
# ==========================================

def llm(prompt: str, system: str) -> str:

    if not settings.GROQ_API_KEY:

        logger.error("Groq API key is not configured")

        raise HTTPException(
            status_code=503,
            detail="Groq API key is not configured."
        )

    try:

        logger.info(
            "Sending request to Groq model: %s",
            settings.GROQ_MODEL
        )

        client = Groq(
            api_key=settings.GROQ_API_KEY,
            timeout=45,
            max_retries=1
        )

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,

            messages=[
                {
                    "role": "system",
                    "content": system
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],

            temperature=0.3,
            max_tokens=4096
        )

        if not response.choices:

            raise HTTPException(
                status_code=502,
                detail="AI returned no response choices."
            )

        content = response.choices[0].message.content

        if not content or not content.strip():

            logger.error("Groq returned an empty response")

            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response."
            )

        logger.info(
            "Groq API response received successfully"
        )

        return content.strip()

    except AuthenticationError as exc:

        logger.error("Groq authentication failed")

        raise HTTPException(
            status_code=503,
            detail="Invalid Groq API key."
        ) from exc

    except RateLimitError as exc:

        logger.warning("Groq API rate limit exceeded")

        raise HTTPException(
            status_code=429,
            detail="AI request limit exceeded. Try again later."
        ) from exc

    except APITimeoutError as exc:

        logger.error("Groq API request timed out")

        raise HTTPException(
            status_code=504,
            detail="AI response timed out. Please retry."
        ) from exc

    except APIConnectionError as exc:

        logger.error("Unable to connect to Groq API")

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to the AI provider."
        ) from exc

    except APIStatusError as exc:

        logger.error(
            "Groq API error: status=%s, code=%s",
            exc.status_code,
            getattr(exc, "code", None)
        )

        raise HTTPException(
            status_code=502,
            detail=(
                "AI provider rejected the request. "
                "Check model configuration."
            )
        ) from exc

    except HTTPException:

        raise

    except Exception as exc:

        logger.error(
            "Unexpected AI error: %s",
            type(exc).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="Unexpected AI processing error."
        ) from exc


# ==========================================
# SAVE LEARNING RECORD
# ==========================================

def save(
    db: Session,
    user: User,
    kind: str,
    payload: dict[str, Any]
):

    try:

        record = LearningRecord(
            user_id=user.id,
            kind=kind,
            payload=payload
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        logger.info(
            "Learning record saved: kind=%s, id=%s",
            kind,
            record.id
        )

        return record.id

    except Exception as exc:

        db.rollback()

        logger.error(
            "Database record saving failed: %s",
            type(exc).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to save learning record."
        ) from exc


# ==========================================
# AI GENERATION ENDPOINT
# ==========================================

@router.post("/ai/{kind}")
def generate(
    kind: str,
    data: Request,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    instructions = {

       "tutor": TUTOR_PROMPT,

       "notes": NOTES_PROMPT,

        "flashcards": (
            "Return only a valid JSON array of objects "
            "with question and answer strings. "
            "Do not include Markdown or extra text."
        ),

        "quiz": (
            "Return only a valid JSON array of objects. "
            "Each object must contain question, options "
            "(an array of four strings), correct "
            "(zero-based integer), and explanation. "
            "Do not include Markdown or extra text."
        ),

        "roadmap": (
            "Create a personalized learning roadmap based "
            "on the career goal, skill level and daily study hours. "
            "Generate 6 to 12 sequential learning phases. "
            "Start at the user's current skill level. "
            "Include practical learning and relevant projects. "
            "Return only a valid JSON array. "
            "Each object must contain exactly these fields: "
            "title (string), "
            "estimatedHours (positive integer), "
            "duration (positive integer days). "
            "Calculate duration according to daily study hours. "
            "Do not include Markdown, code fences or extra text."
        )

    }

    if kind not in instructions:

        raise HTTPException(
            status_code=404,
            detail="Unknown AI tool"
        )
    check_ai_limit(user.id, kind)

    logger.info(
        "AI generation requested: %s",
        kind
    )

    raw_result = llm(
    json.dumps(
        data.model_dump(),
        ensure_ascii=False
    ),
    build_system_prompt(instructions[kind])
)
    result: Any = raw_result

    # Validate structured AI responses

    if kind in ("flashcards", "quiz", "roadmap"):

        try:

            cleaned_result = re.sub(
                r"^```(?:json)?\s*|\s*```$",
                "",
                raw_result.strip(),
                flags=re.IGNORECASE
            )

            result = json.loads(cleaned_result)

            if (
                not isinstance(result, list)
                or not 0 < len(result) <= 30
            ):

                raise ValueError(
                    "Expected a non-empty JSON array"
                )

            for i, item in enumerate(result):

                if not isinstance(item, dict):

                    raise ValueError(
                        "Invalid JSON object"
                    )

                # Flashcards validation

                if kind == "flashcards":

                    if not all(
                        isinstance(item[k], str)
                        for k in ("question", "answer")
                    ):

                        raise ValueError(
                            "Invalid flashcard fields"
                        )

                # Quiz validation

                elif kind == "quiz":

                    if not (
                        isinstance(item["question"], str)
                        and isinstance(item["explanation"], str)
                        and isinstance(item["options"], list)
                        and len(item["options"]) == 4
                        and all(
                            isinstance(x, str)
                            for x in item["options"]
                        )
                        and type(item["correct"]) is int
                        and 0 <= item["correct"] < 4
                    ):

                        raise ValueError(
                            "Invalid quiz fields"
                        )

                # Roadmap validation

                elif kind == "roadmap":

                    if not (
                        isinstance(item["title"], str)
                        and item["title"].strip()
                        and all(
                            type(item[k]) is int
                            and item[k] > 0
                            for k in (
                                "estimatedHours",
                                "duration"
                            )
                        )
                    ):

                        raise ValueError(
                            "Invalid roadmap fields"
                        )

                    item["id"] = i + 1

            logger.info(
                "Structured AI response validated: %s",
                kind
            )

        except (ValueError, KeyError, TypeError) as exc:

            logger.error(
                "AI response validation failed: kind=%s, error=%s",
                kind,
                type(exc).__name__
            )

            raise HTTPException(
                status_code=502,
                detail=(
                    "AI returned invalid structured data. "
                    "Please try again."
                )
            ) from exc

    record_id = save(
        db,
        user,
        kind,
        {
            "request": data.model_dump(),
            "result": result
        }
    )

    return {
        "result": result,
        "id": record_id
    }


# ==========================================
# LEARNING HISTORY
# ==========================================

@router.get("/learning")
def history(
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    records = db.scalars(
        select(LearningRecord)
        .where(LearningRecord.user_id == user.id)
        .order_by(LearningRecord.id.desc())
        .limit(200)
    )

    return [
        {
            "id": r.id,
            "kind": r.kind,
            "payload": r.payload,
            "created_at": r.created_at
        }
        for r in records
    ]


# ==========================================
# LEARNING PROGRESS
# ==========================================

@router.post("/learning/{kind}")
def record(
    kind: str,
    data: dict[str, Any],
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    allowed_types = (
        "quiz_result",
        "course",
        "preferences",
        "roadmap_progress",
        "flashcard_progress"
    )

    if kind not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail="Invalid record type"
        )

    if len(json.dumps(data)) > 100000:

        raise HTTPException(
            status_code=413,
            detail="Record too large"
        )

    return {
        "id": save(db, user, kind, data)
    }


# ==========================================
# PDF ASSISTANT / RAG
# ==========================================

@router.post("/documents/ask")
def document(
    question: str = Form(
        ...,
        min_length=1,
        max_length=4000
    ),

    file: UploadFile = File(...),

    user: User = Depends(current_user),

    db: Session = Depends(get_db)
):
    check_ai_limit(user.id, "pdf")
    from app.services.retrieval import retrieve

    raw = file.file.read(
        20 * 1024 * 1024 + 1
    )

    if len(raw) > 20 * 1024 * 1024:

        raise HTTPException(
            status_code=413,
            detail="PDF exceeds 20 MB"
        )

    if not raw.startswith(b"%PDF-"):

        raise HTTPException(
            status_code=422,
            detail="Upload a PDF file"
        )

    try:

        ranked = retrieve(
            raw,
            user.id,
            question
        )

    except ValueError as exc:

        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

    except Exception as exc:

        logger.error(
            "PDF retrieval failed: %s",
            type(exc).__name__
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "PDF indexing failed; check OCR "
                "and embedding model installation"
            )
        ) from exc

    context = "\n".join(
        f"[Page {p}] {t}"
        for p, t in ranked
    )

    answer = llm(
    f"Question: {question}\n\n"
    f"Document excerpts:\n{context}",

    build_system_prompt(PDF_PROMPT)
)

    save(
    db,
    user,
    "document",
    {
        "filename": file.filename,
        "question": question,
        "answer": answer,
        "pages": sorted({
            p for p, _ in ranked
            if isinstance(p, int) and not isinstance(p, bool)
        })
    }
)

    return {
    "result": answer
}

# ==========================================
# DELETE ACCOUNT
# ==========================================

class DeleteRequest(BaseModel):

    password: str = Field(
        min_length=1,
        max_length=128
    )


@router.post("/auth/delete")
def delete_account(
    data: DeleteRequest,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    if not verify_password(
        data.password,
        user.hashed_password
    ):

        raise HTTPException(
            status_code=400,
            detail="Incorrect password"
        )

    from app.services.retrieval import delete_user_documents

    delete_user_documents(user.id)

    db.delete(user)
    db.commit()

    return {
        "ok": True
    }
