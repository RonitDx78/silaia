from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "sqlite:///./silaia.db"
    secret_key: str = "dev-secret-key-change-in-production-xxxxxxxx"
    access_token_expire_minutes: int = 10080  # 7 days

    class Config:
        env_file = ".env"

settings = Settings()
