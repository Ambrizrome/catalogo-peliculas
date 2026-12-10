# CineCatálogo

Catálogo de películas hecho con **Vue 3 + Vite**, con datos de **TMDB** y, como extra, un **asistente de IA sin spoilers** (DeepSeek).

Proyecto de Frontend II · CESUN.

## Qué hace

| Ruta | Funcionalidad |
|---|---|
| `/` | Película destacada y carruseles: populares, mejor valoradas y próximos estrenos |
| `/search` | Búsqueda por título, filtro por género y orden, con scroll infinito. Los filtros viven en la URL. |
| `/movie/:id` | Detalle con sinopsis, reparto, tráiler, similares, reseña propia con estrellas y asistente de IA |
| `/my-lists` | Listas "Por ver" y "Vistas", y reseñas guardadas (en `localStorage`) |

**Además:**
- skeletons de carga;
- estados de error con "Reintentar" y estados vacíos;
- avisos (toasts);
- diseño responsive (de 390 a 1440 px);
- accesibilidad: teclado, `aria-*` y contraste AA.

## Tecnologías

- **Vue 3** (`<script setup>`), **Vite**, **Vue Router** y **Pinia**
- **Axios** para TMDB; `fetch` con streaming para la IA
- **CSS propio** con variables de diseño (`tokens.css`), apoyado en Open Props, modern-normalize, iconos Lucide y fuentes Inter y Bebas Neue
- **ESLint** (flat config para Vue 3)
- **IA (extra):** servidor Python con FastAPI y DeepSeek, para que la API key nunca llegue al navegador

## Arquitectura

```
src/
├── views/        # Una vista por ruta
├── components/   # common, movie, search, review, ai (componentes reutilizables)
├── composables/  # Lógica reutilizable: useAsync, useMovieSearch, useSearchFilters,
│                 # useInfiniteScroll, useDebounce, useAiChat, useAiReview
├── stores/       # Pinia: listas, reseñas, géneros, IA y avisos
├── services/     # Clientes HTTP de TMDB y del servidor de IA
├── router/       # Rutas con parámetros y query
├── utils/        # Formatos, fechas, almacenamiento local
└── assets/styles # tokens.css (tema), base.css, utilities.css
server/           # FastAPI + DeepSeek: /api/ai/chat y /api/ai/review
```

Flujo: **vista → composable → service (API) → store (estado persistido) → componentes**.

## Decisiones técnicas

- **La URL es la fuente de verdad de la búsqueda** (`?q=&genre=&sort=`). Con `KeepAlive`, al volver desde un detalle se conservan los resultados y el scroll.
- **Scroll infinito** con `IntersectionObserver`. Cancela las peticiones viejas con `AbortController`.
- **TMDB no combina texto con filtros:**
  - sin texto se usa `/discover`;
  - con texto se usa `/search`, y el género y el orden se aplican en el navegador.
- **Reglas de negocio en los stores:** al reseñar una película, se marca como "Vista" automáticamente.
- **IA sin spoilers:** el navegador solo envía el `movie_id`, y el servidor arma el contexto con reglas contra spoilers.

## Cómo ejecutarlo

```bash
npm install
cp .env.example .env   # pega tu token de lectura de TMDB (VITE_TMDB_TOKEN)
npm run dev            # sitio en http://localhost:5173
```

Opcional, para la IA:
1. Ejecuta `npm run setup:ai` una sola vez.
2. Llena `server/.env` con `DEEPSEEK_API_KEY` y `TMDB_TOKEN`.

Sin estos pasos, el catálogo funciona completo y la sección de IA aparece como "no disponible".

| Comando | Qué hace |
|---|---|
| `npm run dev` | Sitio y servidor de IA juntos |
| `npm run dev:web` | Solo el sitio |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run lint` | Revisión de código con ESLint |

Los archivos `.env` están en `.gitignore`; en el repositorio solo se suben los `.env.example`.

## Créditos

Datos e imágenes proporcionados por [TMDB](https://www.themoviedb.org). Este producto usa la API de TMDB pero no está respaldado ni certificado por TMDB.
