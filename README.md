# CineCatálogo

Catálogo de películas hecho con Vue 3 y Vite, con datos de TMDB y un asistente de IA sin spoilers (DeepSeek).

## Requisitos

- Node 20+ y npm
- Token de lectura de TMDB: https://www.themoviedb.org/settings/api
- (Opcional, para la IA) Python 3.10+ y una API key de DeepSeek. Docker es opcional.

## Puesta en marcha

```bash
npm install
cp .env.example .env              # pega tu VITE_TMDB_TOKEN
npm run setup:ai                  # (opcional, una sola vez) instala el servidor de IA en server/.venv
                                  # y pega DEEPSEEK_API_KEY en server/.env
npm run dev                       # inicia el sitio y el servidor de IA juntos
```

Abre http://localhost:5173. Para detener todo, presiona **Ctrl+C** en la terminal.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Sitio (Vite) + servidor de IA (FastAPI) en la misma terminal |
| `npm run dev:web` | Solo el sitio, sin IA |
| `npm run dev:ai` | Solo el servidor de IA |
| `npm run setup:ai` | Crea `server/.venv` e instala las dependencias de Python |
| `npm run build` | Compila el sitio para producción |

**No se necesita Docker.** Si no ejecutas `setup:ai`, el catálogo funciona completo y la sección de IA muestra "no disponible".

## Servidor de IA (`server/`)

Chat y reseñas sin spoilers con DeepSeek (FastAPI). Existe para que la API key de DeepSeek nunca llegue al navegador.

Alternativa con Docker, en lugar de `setup:ai`:

```bash
docker compose up -d --build   # crear y encender el contenedor "catalogo-ia"
docker compose stop / start    # pausar / reanudar
docker compose down            # apagar y borrar el contenedor
```

Si usas Docker, inicia el sitio con `npm run dev:web` para no ocupar dos veces el puerto 8000.

En desarrollo, Vite redirige `/api/*` a `http://localhost:8000`.

| Endpoint | Descripción |
|---|---|
| `GET /api/health` | Estado del servidor y si la API key está configurada |
| `POST /api/ai/chat` | `{ movie_id, messages[] }`: respuesta en streaming (NDJSON) |
| `POST /api/ai/review` | `{ movie_id }`: reseña sin spoilers en streaming (NDJSON) |

## Estructura

```
src/
├── api/          # Cliente de TMDB y del servidor de IA
├── assets/styles # tokens.css, base.css, utilities.css
├── components/   # common, movie, search, review, ai
├── composables/  # useAsync, useInfiniteScroll, useDebounce…
├── router/
├── stores/       # Pinia: listas, reseñas, géneros, IA, avisos
├── utils/
└── views/
scripts/          # setup-ai / run-ai: instalan e inician el servidor de IA
server/           # FastAPI + DeepSeek
```
