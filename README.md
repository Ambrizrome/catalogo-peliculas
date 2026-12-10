# CineCatálogo

Catálogo de películas hecho con **Vue 3 + Vite**, con datos de **TMDB** y un **asistente de IA sin spoilers** (DeepSeek) que conversa sobre la película elegida y genera reseñas.

Proyecto de Frontend II · CESUN.

## Funcionalidades

| Requisito | Dónde está |
|---|---|
| Inicio con populares, mejor valoradas y próximos estrenos | `/`: película destacada y tres carruseles |
| Búsqueda por título con scroll infinito | `/search?q=`: carga por páginas al acercarse al final, sin duplicados |
| Filtro por género y orden (popularidad, fecha, calificación) | `/search`: filtros guardados en la URL; se pueden compartir y sobreviven a "Atrás" |
| Detalle de la película | `/movie/:id`: sinopsis, reparto principal, duración, géneros, tráiler (YouTube) y similares |
| Listas "Por ver" y "Vistas" | Botones en cada tarjeta y en el detalle (agregar, mover, quitar); vista `/my-lists` |
| Reseña propia | Componente de estrellas reutilizable (`StarRating`) + comentario; editar y borrar |
| Persistencia local | `localStorage`, sincronizado entre pestañas abiertas |
| Estados de carga, error y vacío | Skeletons, spinner, mensajes con "Reintentar" y estados vacíos con acción |
| Diseño responsive | Probado en 390 px (móvil), 768 px (tablet) y 1440 px (escritorio) |
| **Extra:** asistente de IA | Chat sobre la película y reseña generada, **sin spoilers**, con respuesta en tiempo real |

## Tecnologías

**Sitio (`src/`)**

- Vue 3 (`<script setup>`), Vite, Vue Router y Pinia
- Axios para TMDB; `fetch` con streaming para la IA
- CSS propio con variables de diseño (`tokens.css`), apoyado en:
  - [modern-normalize](https://github.com/sindresorhus/modern-normalize): reinicio de estilos
  - [Open Props](https://open-props.style): escalas de espaciado, sombras y curvas
  - [Lucide](https://lucide.dev): íconos
  - Fuentes Inter y Bebas Neue, instaladas localmente con Fontsource

**Servidor de IA (`server/`)**

- Python, FastAPI y httpx
- DeepSeek (`deepseek-chat`)

## Requisitos

- Node 20 o superior, y npm
- Token de TMDB: en https://www.themoviedb.org/settings/api copia el **"Token de acceso de lectura a la API"** (el texto largo que empieza con `eyJ…`). La "Clave de la API", de 32 caracteres, **no** funciona aquí.
- Opcional, solo para la IA: Python 3.10 o superior y una API key de [DeepSeek](https://platform.deepseek.com). Docker también es opcional.

## Puesta en marcha

```bash
npm install
cp .env.example .env              # pega tu VITE_TMDB_TOKEN
npm run setup:ai                  # (opcional, una sola vez) instala el servidor de IA en server/.venv
                                  # y después pega DEEPSEEK_API_KEY y TMDB_TOKEN en server/.env
npm run dev                       # inicia el sitio y el servidor de IA juntos
```

Abre http://localhost:5173. Para detener todo, presiona **Ctrl+C** en la terminal.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Sitio (Vite) + servidor de IA (FastAPI) en la misma terminal |
| `npm run dev:web` | Solo el sitio, sin IA |
| `npm run dev:ai` | Solo el servidor de IA |
| `npm run setup:ai` | Crea `server/.venv` e instala las dependencias de Python |
| `npm run build` | Compila el sitio para producción en `dist/` |
| `npm run preview` | Sirve la compilación de `dist/` para revisarla |

**No se necesita Docker.** Si no ejecutas `setup:ai`, el catálogo funciona completo y la sección de IA muestra "no disponible" con un botón para reintentar.

### Variables de entorno

| Archivo | Variable | Uso |
|---|---|---|
| `.env` | `VITE_TMDB_TOKEN` | Token de lectura de TMDB (obligatorio) |
| `.env` | `VITE_TMDB_LANG`, `VITE_TMDB_REGION` | Idioma y región (por defecto `es-MX`, `MX`) |
| `server/.env` | `DEEPSEEK_API_KEY` | API key de DeepSeek |
| `server/.env` | `TMDB_TOKEN` | El mismo token de TMDB: el servidor obtiene la ficha de la película |

Los dos `.env` están en `.gitignore`. En el repositorio solo se suben los `.env.example`.

## Servidor de IA (`server/`)

Existe para que la API key de DeepSeek **nunca llegue al navegador**. El servidor:

1. Recibe solo el `movie_id`.
2. Obtiene la ficha de la película desde TMDB y la guarda en caché 30 minutos.
3. Le pide a DeepSeek una respuesta con reglas estrictas contra los spoilers.
4. Devuelve el texto en streaming.

Además:

- Limita las peticiones a 20 por minuto por IP.
- Recorta el historial del chat a los últimos 12 mensajes.

En desarrollo, Vite redirige `/api/*` a `http://localhost:8000`.

| Endpoint | Descripción |
|---|---|
| `GET /api/health` | Estado del servidor y si la API key está configurada |
| `POST /api/ai/chat` | `{ movie_id, messages[] }`: respuesta en streaming (NDJSON) |
| `POST /api/ai/review` | `{ movie_id }`: reseña sin spoilers en streaming (NDJSON) |

Alternativa con Docker, en lugar de `setup:ai`:

```bash
docker compose up -d --build   # crear y encender el contenedor "catalogo-ia"
docker compose stop            # pausar
docker compose start           # reanudar
docker compose down            # apagar y borrar el contenedor
```

Si usas Docker, inicia el sitio con `npm run dev:web` para no ocupar dos veces el puerto 8000.

## Decisiones de diseño

- **La URL es la fuente de verdad de la búsqueda** (`?q=&genre=&sort=`). La página de resultados se mantiene viva con `KeepAlive`, así que al volver desde un detalle conserva los resultados y la posición del scroll.
- **Búsqueda y filtros:** TMDB no permite combinar búsqueda por texto con filtros.
  - Sin texto se usa `/discover`, que filtra y ordena en el servidor.
  - Con texto se usa `/search`, y el género y el orden se aplican en el navegador.
- **Scroll infinito:**
  - Usa `IntersectionObserver` y cancela peticiones viejas con `AbortController`.
  - Se pausa con un botón "Seguir buscando" si varias páginas seguidas no aportan resultados visibles.
- **Accesibilidad:**
  - Enlace "Saltar al contenido" y foco visible en todos los controles.
  - Navegación por teclado: pestañas con flechas, estrellas como `slider`, el menú móvil se cierra con Escape y el modal del tráiler usa `<dialog>`.
  - Contraste AA verificado en todos los colores del tema.
  - Se respeta `prefers-reduced-motion`.
- **Sin spoilers:** el servidor no envía a la IA datos que suelen revelar la trama, como las palabras clave de TMDB. Las instrucciones también le prohíben revelar giros y finales, aunque el usuario lo pida.

## Estructura

```
src/
├── api/          # Cliente de TMDB (axios) y del servidor de IA (streaming)
├── assets/styles # tokens.css (tema), base.css, utilities.css
├── components/
│   ├── common/   # Header, footer, estrellas, skeletons, estados de error/vacío, avisos
│   ├── movie/    # Tarjeta, grilla, carrusel, reparto, tráiler, botones de listas
│   ├── search/   # Barra de búsqueda y filtros
│   ├── review/   # Formulario y tarjeta de reseña
│   └── ai/       # Asistente, chat y reseña generada
├── composables/  # useAsync, useInfiniteScroll, useMovieSearch, useDebounce
├── router/
├── stores/       # Pinia: listas, reseñas, géneros, IA, avisos
├── utils/        # Formatos, almacenamiento local, selección de tráiler
└── views/        # Home, Search, MovieDetail, MyLists, NotFound
scripts/          # setup-ai / run-ai: instalan e inician el servidor de IA
server/           # FastAPI + DeepSeek
├── lib/          # Configuración, TMDB, LLM, prompts, límite de peticiones
└── routes/       # /api/ai/chat y /api/ai/review
```

## Solución de problemas

| Síntoma | Causa probable |
|---|---|
| "El token de TMDB no es válido" | Se usó la clave de 32 caracteres en lugar del token de lectura `eyJ…`, o falta reiniciar `npm run dev` después de editar `.env` |
| La IA dice "no disponible" | No se ejecutó `npm run setup:ai`, o el servidor no está encendido |
| La IA dice "sin configurar" | Falta `DEEPSEEK_API_KEY` en `server/.env` |
| La IA dice "no tiene saldo suficiente" | La cuenta de DeepSeek no tiene crédito |
| El puerto 8000 está ocupado | Ya hay otro servidor de IA corriendo, por ejemplo el contenedor de Docker |

## Créditos

Datos e imágenes proporcionados por [TMDB](https://www.themoviedb.org). Este producto usa la API de TMDB pero no está respaldado ni certificado por TMDB.
