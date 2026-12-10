"""Servidor de IA de CineCatálogo: chat y reseñas sin spoilers con DeepSeek."""
import logging
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from lib.config import settings
from routes.ai import router as ai_router

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Un solo cliente HTTP reutilizable para TMDB y DeepSeek
    app.state.http = httpx.AsyncClient()
    yield
    await app.state.http.aclose()


app = FastAPI(title="CineCatálogo · IA", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(ai_router)


@app.get("/api/health")
def health():
    """El frontend consulta esto para saber si el asistente está disponible."""
    return {
        "status": "ok",
        "ai_configured": settings.ai_configured,
        "model": settings.deepseek_model,
    }
