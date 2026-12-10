import { tmdb } from './http'
import { todayLocal } from '@/utils/dates'

// TMDB no entrega más allá de la página 500
const MAX_PAGES = 500

/** Normaliza una respuesta paginada de TMDB. */
function toPage(data) {
  return {
    results: data.results ?? [],
    page: data.page ?? 1,
    totalPages: Math.min(data.total_pages ?? 1, MAX_PAGES),
    totalResults: data.total_results ?? 0,
  }
}

async function getPage(url, params = {}, signal) {
  const { data } = await tmdb.get(url, { params, signal })
  return toPage(data)
}

/* ---------- Home ---------- */

export const getPopular = ({ page = 1, signal } = {}) =>
  getPage('/movie/popular', { page }, signal)

export const getTopRated = ({ page = 1, signal } = {}) =>
  getPage('/movie/top_rated', { page }, signal)

/**
 * Upcoming releases sorted by date. /movie/upcoming sometimes includes movies released
 * days ago: those are dropped (unless that would leave the list empty).
 */
export async function getUpcoming({ page = 1, signal } = {}) {
  const result = await getPage('/movie/upcoming', { page }, signal)
  const today = todayLocal()
  const future = result.results
    .filter((m) => m.release_date && m.release_date >= today)
    .sort((a, b) => a.release_date.localeCompare(b.release_date))
  return { ...result, results: future.length ? future : result.results }
}

/* ---------- Búsqueda y filtros ---------- */

/** Búsqueda por título (TMDB no permite filtrar por género ni ordenar aquí). */
export const searchMovies = ({ query, page = 1, signal } = {}) =>
  getPage('/search/movie', { query, page, include_adult: false }, signal)

/**
 * Explorar con filtros de género y orden (sin texto).
 * @param {{ genre?: number|string, sort?: string, page?: number, signal?: AbortSignal }} options
 */
export function discoverMovies({ genre, sort = 'popularity.desc', page = 1, signal } = {}) {
  const params = { sort_by: sort, page, include_adult: false }

  if (genre) params.with_genres = genre

  // Sin mínimo de votos, "mejor calificadas" se llena de películas con un solo voto de 10
  if (sort.startsWith('vote_average')) params['vote_count.gte'] = 200

  // Sin tope, "más recientes" muestra películas anunciadas para dentro de años
  if (sort.startsWith('primary_release_date')) {
    params['primary_release_date.lte'] = todayLocal()
    params['vote_count.gte'] = 10
  }

  return getPage('/discover/movie', params, signal)
}

/* ---------- Detalle ---------- */

/**
 * Detalle con reparto, videos, recomendaciones y similares en una sola petición.
 * Si no hay sinopsis en español, se pide la versión en inglés (overviewLang = 'en').
 */
export async function getMovieDetail(id, { signal } = {}) {
  const { data } = await tmdb.get(`/movie/${id}`, {
    signal,
    params: {
      append_to_response: 'credits,videos,recommendations,similar',
      // Tráilers en español y, si no hay, en inglés
      include_video_language: 'es,en,null',
    },
  })

  data.overviewLang = 'es'
  if (!data.overview) {
    const { data: en } = await tmdb.get(`/movie/${id}`, { signal, params: { language: 'en-US' } })
    if (en.overview) {
      data.overview = en.overview
      data.overviewLang = 'en'
    }
  }

  return data
}

/* ---------- Catálogos ---------- */

export async function getGenres({ signal } = {}) {
  const { data } = await tmdb.get('/genre/movie/list', { signal })
  return data.genres ?? []
}
