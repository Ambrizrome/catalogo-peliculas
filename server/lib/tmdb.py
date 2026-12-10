"""Datos de la película desde TMDB para dar contexto a la IA.

El cliente solo manda el id: el servidor pide los datos reales, así nadie puede
inyectar un contexto falso desde el navegador.
"""
import time

import httpx

from .config import settings

TMDB_BASE = "https://api.themoviedb.org/3"
CACHE_TTL_SECONDS = 30 * 60
_cache: dict[int, tuple[float, dict]] = {}


class MovieNotFound(Exception):
    pass


class TMDBError(Exception):
    pass


async def _get(client: httpx.AsyncClient, path: str, params: dict) -> dict:
    resp = await client.get(
        f"{TMDB_BASE}{path}",
        params=params,
        headers={"Authorization": f"Bearer {settings.tmdb_token}", "Accept": "application/json"},
        timeout=10,
    )
    if resp.status_code == 404:
        raise MovieNotFound()
    if resp.status_code != 200:
        raise TMDBError(f"TMDB respondió {resp.status_code}")
    return resp.json()


async def get_movie_context(client: httpx.AsyncClient, movie_id: int) -> dict:
    """Resumen de la película (con caché de 30 min para no pedirla en cada mensaje)."""
    cached = _cache.get(movie_id)
    if cached and time.time() - cached[0] < CACHE_TTL_SECONDS:
        return cached[1]

    data = await _get(client, f"/movie/{movie_id}", {"language": "es-MX", "append_to_response": "credits"})

    overview = data.get("overview") or ""
    if not overview:
        en = await _get(client, f"/movie/{movie_id}", {"language": "en-US"})
        overview = en.get("overview") or ""

    credits = data.get("credits") or {}
    cast = sorted(credits.get("cast") or [], key=lambda p: p.get("order", 999))[:8]

    context = {
        "id": movie_id,
        "title": data.get("title") or data.get("original_title") or "Sin título",
        "original_title": data.get("original_title") or "",
        "release_date": data.get("release_date") or "",
        "status": data.get("status") or "",
        "runtime": data.get("runtime") or 0,
        "genres": [g["name"] for g in data.get("genres") or []],
        "directors": [p["name"] for p in credits.get("crew") or [] if p.get("job") == "Director"],
        "cast": [
            f'{p["name"]} como {p["character"]}' if p.get("character") else p["name"] for p in cast
        ],
        "tagline": data.get("tagline") or "",
        "overview": overview,
        "vote_average": data.get("vote_average") or 0,
        "vote_count": data.get("vote_count") or 0,
        "countries": [c["name"] for c in data.get("production_countries") or []],
    }

    _cache[movie_id] = (time.time(), context)
    return context
