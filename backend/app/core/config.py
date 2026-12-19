
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict # type: ignore
from sqlalchemy import URL
from sqlalchemy.engine import make_url


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):

    # Application Environment
    APP_ENV: str = "development"

    # Local PostgreSQL Configuration
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = ""
    DB_USER: str = ""
    DB_PASSWORD: str = ""

    # Cloud PostgreSQL Configuration
    CLOUD_DATABASE_URL: str = ""

    # Frontend Configuration
    FRONTEND_URL: str = "http://localhost:5173"

    # Authentication
    JWT_SECRET: str = Field(min_length=32)
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # Groq AI Configuration
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    # Email SMTP Configuration
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_EMAIL: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_NAME: str = "Anbitra AI"

    # OTP Configuration
    OTP_EXPIRE_MINUTES: int = 5
    OTP_MAX_ATTEMPTS: int = 3

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def DATABASE_URL(self) -> URL:

        # Production Cloud Database
        if self.APP_ENV == "production":

            if not self.CLOUD_DATABASE_URL:
                raise ValueError(
                    "CLOUD_DATABASE_URL is required in production"
                )

            return make_url(
                self.CLOUD_DATABASE_URL
            ).set(drivername="postgresql+psycopg")

        # Local Development Database
        if not all([
            self.DB_NAME,
            self.DB_USER,
            self.DB_PASSWORD
        ]):
            raise ValueError(
                "Local database configuration is incomplete"
            )

        return URL.create(
            drivername="postgresql+psycopg",
            username=self.DB_USER,
            password=self.DB_PASSWORD,
            host=self.DB_HOST,
            port=self.DB_PORT,
            database=self.DB_NAME
        )


settings = Settings()  # pyright: ignore[reportCallIssue]
