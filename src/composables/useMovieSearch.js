import { ref, shallowRef, computed, watch, onScopeDispose } from 'vue'
import axios from 'axios'
import { searchMovies, discoverMovies } from '@/services/movies'

// Si 3 páginas seguidas no aportan resultados visibles (p. ej. un filtro de género muy
// restrictivo sobre una búsqueda), se pausa la carga automática y se ofrece un botón.
const MAX_EMPTY_PAGES = 3

// Al ordenar por calificación en una búsqueda, las películas con pocos votos van al final
const MIN_VOTES_FOR_RATING = 50

/**
 * Orden en el navegador para el modo búsqueda (TMDB no ordena /search/movie).
 * '' = relevancia: se respeta el orden que da TMDB.
 */
function sortLocally(movies, sort) {
  if (!sort) return movies

  const list = [...movies]
  if (sort.startsWith('popularity')) {
    list.sort((a, b) => b.popularity - a.popularity)
  } else if (sort.startsWith('primary_release_date')) {
    list.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''))
  } else if (sort.startsWith('vote_average')) {
    const score = (m) => (m.vote_count >= MIN_VOTES_FOR_RATING ? m.vote_average : m.vote_average - 10)
    list.sort((a, b) => score(b) - score(a))
  }
  return list
}

/**
 * Búsqueda con scroll infinito.
 *
 * - Sin texto  -> /discover/movie: TMDB filtra por género y ordena.
 * - Con texto  -> /search/movie: el género y el orden se aplican aquí sobre lo ya cargado.
 *
 * @param {import('vue').Ref<{ query: string, genre: number|null, sort: string }>} filters
 */
export function useMovieSearch(filters) {
  const items = shallowRef([]) // todo lo recibido, sin repetidos
  const page = ref(0)
  const totalPages = ref(1)
  const totalResults = ref(0)
  const loading = ref(false)
  const error = ref(null)
  const emptyStreak = ref(0)

  const seenIds = new Set()
  let controller = new AbortController()

  const mode = computed(() => (filters.value.query ? 'search' : 'discover'))
  const hasMore = computed(() => page.value < totalPages.value)
  const autoLoadPaused = computed(() => emptyStreak.value >= MAX_EMPTY_PAGES)

  /** Lo que se muestra: en modo búsqueda se filtra y ordena localmente. */
  const movies = computed(() => {
    if (mode.value === 'discover') return items.value

    const { genre, sort } = filters.value
    const filtered = genre ? items.value.filter((m) => m.genre_ids?.includes(genre)) : items.value
    return sortLocally(filtered, sort)
  })

  async function loadMore() {
    if (loading.value || !hasMore.value) return

    const current = controller
    const { query, genre, sort } = filters.value
    const nextPage = page.value + 1
    const visibleBefore = movies.value.length

    loading.value = true
    error.value = null

    try {
      const result =
        mode.value === 'search'
          ? await searchMovies({ query, page: nextPage, signal: current.signal })
          : await discoverMovies({ genre, sort: sort || 'popularity.desc', page: nextPage, signal: current.signal })

      if (current !== controller) return // llegó tarde: los filtros ya cambiaron

      // TMDB a veces repite películas entre páginas; se descartan para no duplicar keys
      const fresh = result.results.filter((m) => {
        if (seenIds.has(m.id)) return false
        seenIds.add(m.id)
        return true
      })

      items.value = [...items.value, ...fresh]
      page.value = result.page
      totalPages.value = result.totalPages
      totalResults.value = result.totalResults

      emptyStreak.value = movies.value.length > visibleBefore ? 0 : emptyStreak.value + 1
    } catch (err) {
      if (axios.isCancel(err) || current !== controller) return
      error.value = err?.userMessage ?? 'No se pudieron cargar más películas.'
    } finally {
      if (current === controller) loading.value = false
    }
  }

  /** Carga manual (botón "Seguir buscando"): reinicia la pausa automática. */
  function resumeLoading() {
    emptyStreak.value = 0
    loadMore()
  }

  function reset() {
    controller.abort()
    controller = new AbortController()
    seenIds.clear()
    items.value = []
    page.value = 0
    totalPages.value = 1
    totalResults.value = 0
    loading.value = false
    error.value = null
    emptyStreak.value = 0
  }

  // Restart from page 1 when the query, genre or sort changes.
  // Multi-source watch: each primitive field is compared on its own, so a new
  // filters object with the same values does not trigger a reload.
  watch(
    [() => filters.value.query, () => filters.value.genre, () => filters.value.sort],
    () => {
      reset()
      loadMore()
    },
    { immediate: true },
  )

  onScopeDispose(() => controller.abort())

  return {
    movies,
    mode,
    loading,
    error,
    hasMore,
    totalResults,
    autoLoadPaused,
    /** true mientras se carga la primera página (para mostrar solo esqueletos) */
    isFirstLoad: computed(() => loading.value && items.value.length === 0),
    loadMore,
    resumeLoading,
    retry: loadMore,
  }
}
