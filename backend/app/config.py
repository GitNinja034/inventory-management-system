import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # This reads DATABASE_URL from environment variables.
    # PostgreSQL URL format: postgresql://username:password@hostname:port/database_name
    # Default is a fallback value for local development.
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://postgres:postgres@localhost:5432/inventory_db"
    )

    class Config:
        env_file = ".env"

settings = Settings()
