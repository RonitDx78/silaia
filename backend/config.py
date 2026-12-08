from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "sqlite:///./silaia.db"
    secret_key: str = "dev-secret-key-change-in-production-xxxxxxxx"
    access_token_expire_minutes: int = 10080  # 7 days
    # Comma-separated exact origins allowed in prod (e.g. your custom domain).
    # Vercel preview/prod *.vercel.app domains are matched by regex in main.py.
    frontend_origins: str = "http://localhost:3000"

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.frontend_origins.split(",") if o.strip()]

    class Config:
        env_file = ".env"

settings = Settings()
