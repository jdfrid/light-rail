from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./light_rail.db"
    admin_token: str = "dev-admin-change-me"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    # תיקיית build של Vite (Docker / Render); ריק = בלי שרת קבצים סטטיים
    frontend_dist: str = ""


settings = Settings()
