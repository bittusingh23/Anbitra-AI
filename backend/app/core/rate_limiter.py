from slowapi import Limiter
from slowapi.util import get_remote_address
from fastapi import Request
from limits import parse
from limits.storage import MemoryStorage
from limits.strategies import FixedWindowRateLimiter


limiter = Limiter(
    key_func=get_remote_address,
    storage_uri="memory://",
    default_limits=[]
)


def get_user_key(request: Request) -> str:
    user_id = getattr(request.state, "user_id", None)

    if user_id is not None:
        return f"user:{user_id}"

    return f"ip:{get_remote_address(request)}"


AI_LIMITS = {
    "tutor": "20/minute",
    "roadmap": "5/minute",
    "flashcards": "10/minute",
    "notes": "10/minute",
    "quiz": "10/minute",
    "pdf": "5/minute"
}


ai_storage = MemoryStorage()
ai_limiter = FixedWindowRateLimiter(ai_storage)


def check_ai_limit(user_id: int, kind: str):

    from fastapi import HTTPException

    limit = AI_LIMITS.get(kind)

    if limit is None:
        return

    allowed = ai_limiter.hit(
        parse(limit),
        str(user_id),
        kind
    )

    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded for {kind}. "
                   "Please try again later."
        )