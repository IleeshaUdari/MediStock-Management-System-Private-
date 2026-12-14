import urllib.parse
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str
    APP_VERSION: str
    DEBUG: bool = False

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    DB_HOST: str
    DB_PORT: int
    DB_USER: str
    DB_PASSWORD: str
    DB_NAME: str

    UPLOAD_DIR: str = "uploads"
    UPLOAD_BASE_URL: str = "/uploads"
    MAX_AVATAR_SIZE_MB: int = 5

    REDIS_URL: str

    ALLOWED_ORIGINS: str

    SUPABASE_URL: str

    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USE_TLS: bool = True
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    SMTP_FROM_NAME: str = "MediStock"

    CONTACT_NOTIFICATION_EMAIL: str

    MAX_PRESCRIPTION_SIZE_MB: int = 10
    DELIVERY_FEE: float = 45.00
    ORDER_DELIVERY_SLA_DAYS: int = 2
    INVOICE_SUBDIR: str = "invoices"
    PRESCRIPTION_SUBDIR: str = "prescriptions"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @property
    def DATABASE_URL(self) -> str:
        password = urllib.parse.quote_plus(self.DB_PASSWORD)

        return (
            f"postgresql+asyncpg://{self.DB_USER}:{password}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )

    @property
    def CORS_ORIGINS(self) -> List[str]:
        return [
            origin.strip()
            for origin in self.ALLOWED_ORIGINS.split(",")
        ]


settings = Settings()