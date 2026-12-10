"""Cliente de DeepSeek (API compatible con OpenAI) con respuestas en streaming.

Es el ÚNICO archivo que sabe de DeepSeek: para cambiar de proveedor solo se modifica este.
"""
import json
import logging
from collections.abc import AsyncIterator

import httpx

from .config import settings

log = logging.getLogger("ai.llm")


class LLMError(Exception):
    """Error con un mensaje apto para mostrarse al usuario."""

    def __init__(self, user_message: str):
        super().__init__(user_message)
        self.user_message = user_message


_STATUS_MESSAGES = {
    401: "La API key de DeepSeek no es válida. Revisa DEEPSEEK_API_KEY en server/.env.",
    402: "La cuenta de DeepSeek no tiene saldo suficiente.",
    429: "DeepSeek recibió demasiadas solicitudes. Espera un momento e intenta de nuevo.",
}


async def stream_completion(
    client: httpx.AsyncClient,
    messages: list[dict],
    *,
    max_tokens: int = 900,
    temperature: float = 0.7,
) -> AsyncIterator[str]:
    """Genera el texto de la respuesta pedazo a pedazo."""
    payload = {
        "model": settings.deepseek_model,
        "messages": messages,
        "stream": True,
        "max_tokens": max_tokens,
        "temperature": temperature,
    }
    headers = {"Authorization": f"Bearer {settings.deepseek_api_key}", "Content-Type": "application/json"}

    try:
        async with client.stream(
            "POST",
            f"{settings.deepseek_base_url}/chat/completions",
            json=payload,
            headers=headers,
            timeout=httpx.Timeout(90, connect=10),
        ) as resp:
            if resp.status_code != 200:
                body = (await resp.aread()).decode(errors="replace")[:300]
                log.warning("DeepSeek %s: %s", resp.status_code, body)
                raise LLMError(
                    _STATUS_MESSAGES.get(resp.status_code, "El servicio de IA no respondió correctamente.")
                )

            async for line in resp.aiter_lines():
                # DeepSeek manda líneas vacías y comentarios ": keep-alive" mientras piensa
                if not line.startswith("data:"):
                    continue
                data = line[5:].strip()
                if data == "[DONE]":
                    break
                try:
                    chunk = json.loads(data)
                except json.JSONDecodeError:
                    continue
                choices = chunk.get("choices") or []
                delta = (choices[0].get("delta") or {}).get("content") if choices else None
                if delta:
                    yield delta
    except httpx.TimeoutException as exc:
        raise LLMError("La IA tardó demasiado en responder. Intenta de nuevo.") from exc
    except httpx.HTTPError as exc:
        log.warning("Error de red con DeepSeek: %s", exc)
        raise LLMError("No se pudo conectar con el servicio de IA.") from exc
