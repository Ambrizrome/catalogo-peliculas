"""Configuración leída de variables de entorno (server/.env)."""
import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    deepseek_api_key: str = os.getenv("DEEPSEEK_API_KEY", "").strip()
    deepseek_model: str = os.getenv("DEEPSEEK_MODEL", "deepseek-chat").strip()
    deepseek_base_url: str = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com").rstrip("/")
    tmdb_token: str = os.getenv("TMDB_TOKEN", "").strip()
    cors_origins: tuple[str, ...] = tuple(
        o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()
    )
    # Límite de peticiones a la IA por cliente (protege tu saldo de DeepSeek)
    rate_limit_per_minute: int = int(os.getenv("AI_RATE_LIMIT_PER_MINUTE", "20"))

    @property
    def ai_configured(self) -> bool:
        return bool(self.deepseek_api_key)


settings = Settings()
