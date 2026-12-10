"""Rutas de IA: chat sobre una película y reseña sin spoilers.

Las respuestas llegan en streaming como NDJSON (un JSON por línea):
  {"type": "delta", "text": "..."}   pedazo de texto
  {"type": "error", "message": "..."} error a mitad de la respuesta
  {"type": "done"}                    fin
"""
import json
import logging
from collections.abc import AsyncIterator
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from lib.config import settings
from lib.llm import LLMError, stream_completion
from lib.prompts import chat_system_prompt, review_messages
from lib.rate_limit import RateLimiter
from lib.tmdb import MovieNotFound, get_movie_context

log = logging.getLogger("ai.routes")
router = APIRouter(prefix="/api/ai", tags=["ai"])

MAX_HISTORY = 12  # mensajes previos que se envían a la IA (controla el costo)
limiter = RateLimiter(settings.rate_limit_per_minute)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    movie_id: int = Field(gt=0)
    messages: list[ChatMessage] = Field(min_length=1, max_length=50)


class ReviewRequest(BaseModel):
    movie_id: int = Field(gt=0)


def guard(request: Request) -> None:
    """Verifica configuración y límite de peticiones antes de llamar a la IA."""
    if not settings.ai_configured:
        raise HTTPException(503, "El asistente no está configurado: falta DEEPSEEK_API_KEY en server/.env.")
    client_ip = request.client.host if request.client else "desconocido"
    if not limiter.allow(client_ip):
        raise HTTPException(429, "Hiciste muchas preguntas seguidas. Espera un minuto e intenta de nuevo.")


async def load_context(request: Request, movie_id: int) -> dict:
    try:
        return await get_movie_context(request.app.state.http, movie_id)
    except MovieNotFound:
        raise HTTPException(404, "No encontramos esa película en TMDB.")
    except Exception as exc:  # noqa: BLE001 - TMDBError, red, etc.: se informa igual
        log.warning("Error obteniendo contexto de TMDB: %s", exc)
        raise HTTPException(502, "No se pudieron obtener los datos de la película.")


def ndjson(chunks: AsyncIterator[str]) -> StreamingResponse:
    async def body():
        try:
            async for text in chunks:
                yield json.dumps({"type": "delta", "text": text}, ensure_ascii=False) + "\n"
            yield '{"type": "done"}\n'
        except LLMError as exc:
            yield json.dumps({"type": "error", "message": exc.user_message}, ensure_ascii=False) + "\n"
        except Exception:  # noqa: BLE001
            log.exception("Error inesperado durante el streaming")
            yield json.dumps({"type": "error", "message": "Ocurrió un error inesperado."}, ensure_ascii=False) + "\n"

    return StreamingResponse(
        body(),
        media_type="application/x-ndjson",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.post("/chat", dependencies=[Depends(guard)])
async def chat(payload: ChatRequest, request: Request):
    if payload.messages[-1].role != "user":
        raise HTTPException(422, "El último mensaje debe ser del usuario.")

    ctx = await load_context(request, payload.movie_id)
    history = [m.model_dump() for m in payload.messages[-MAX_HISTORY:]]
    messages = [{"role": "system", "content": chat_system_prompt(ctx)}, *history]

    return ndjson(stream_completion(request.app.state.http, messages, max_tokens=700))


@router.post("/review", dependencies=[Depends(guard)])
async def review(payload: ReviewRequest, request: Request):
    ctx = await load_context(request, payload.movie_id)
    return ndjson(stream_completion(request.app.state.http, review_messages(ctx), max_tokens=900, temperature=0.8))
