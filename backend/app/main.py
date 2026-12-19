
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles

# Application Settings
from app.core.config import settings

# SlowAPI Rate Limiting
from slowapi import _rate_limit_exceeded_handler # type: ignore
from slowapi.errors import RateLimitExceeded # type: ignore
from app.core.rate_limiter import limiter

# Import API Routers
from app.api.routes.auth import router as auth_router
from app.api.routes.platform import router as platform_router
from app.api.password_reset import router as password_reset_router


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Anbitra AI API",
    description="AI Personalized Learning Platform",
    version="1.0.0"
)


# ==========================================
# RATE LIMITING CONFIGURATION
# ==========================================

app.state.limiter = limiter


def rate_limit_handler(
    request: Request,
    exc: Exception
) -> Response:

    if isinstance(exc, RateLimitExceeded):
        return _rate_limit_exceeded_handler(
            request,
            exc
        )

    raise exc


app.add_exception_handler(
    RateLimitExceeded,
    rate_limit_handler
)


# ==========================================
# DYNAMIC CORS CONFIGURATION
# ==========================================

allowed_origins = [
    settings.FRONTEND_URL.strip().rstrip("/")
]

if settings.APP_ENV == "development":

    allowed_origins.extend([
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://k8ps8lr8-5173.inc1.devtunnels.ms"
    ])


app.add_middleware(
    CORSMiddleware,
    allow_origins=list(set(allowed_origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REGISTER API ROUTERS
# ==========================================

app.include_router(auth_router)
app.include_router(platform_router)
app.include_router(password_reset_router)


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def root():
    return {
        "message": "Welcome to Anbitra AI API",
        "version": "1.0.0",
        "status": "running"
    }


# ==========================================
# HEALTH CHECK ENDPOINT
# ==========================================

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Anbitra AI Backend"
    }


# ==========================================
# PRODUCTION FRONTEND CONFIGURATION
# ==========================================

if os.getenv("SERVE_FRONTEND") == "1":

    web = Path(__file__).resolve().parents[1] / "web"

    app.router.routes[:] = [
        r for r in app.router.routes
        if getattr(r, "path", None) != "/"
    ]

    app.mount(
        "/assets",
        StaticFiles(directory=web / "assets"),
        name="assets"
    )

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):

        if path.startswith("api/"):
            raise HTTPException(
                status_code=404,
                detail="Not found"
            )

        candidate = (web / path).resolve()

        if candidate.is_relative_to(web) and candidate.is_file():
            return FileResponse(candidate)

        return FileResponse(web / "index.html")
