<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SearchX } from 'lucide-vue-next'
import { useDebouncedRef } from '@/composables/useDebounce'
import { useInfiniteScroll } from '@/composables/useInfiniteScroll'
import { useMovieSearch } from '@/composables/useMovieSearch'
import { SORT_OPTIONS } from '@/utils/constants'
import SearchBar from '@/components/search/SearchBar.vue'
import FilterBar from '@/components/search/FilterBar.vue'
import MovieGrid from '@/components/movie/MovieGrid.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'
import ListActions from '@/components/movie/ListActions.vue'

const route = useRoute()
const router = useRouter()

const VALID_SORTS = SORT_OPTIONS.map((o) => o.value)

/*
 * La URL es la única fuente de verdad: /search?q=batman&genre=28&sort=vote_average.desc
 * Así se puede compartir el enlace y el botón "atrás" restaura la búsqueda.
 */
let lastFilters = null
const filters = computed(() => {
  // Con <KeepAlive> esta vista sigue viva en otras rutas: ahí no debe reaccionar
  if (route.name !== 'search' && lastFilters) return lastFilters
  lastFilters = {
    query: String(route.query.q ?? '').trim(),
    genre: Number(route.query.genre) || null,
    sort: VALID_SORTS.includes(route.query.sort) ? route.query.sort : '',
  }
  return lastFilters
})

function updateQuery(patch) {
  // Una búsqueda pendiente (debounce) no debe sacarte del detalle si ya navegaste
  if (route.name !== 'search') return
  const query = { ...route.query, ...patch }
  for (const key of Object.keys(query)) {
    if (query[key] === '' || query[key] == null) delete query[key]
  }
  router.replace({ name: 'search', query })
}

/* ---------- Texto de búsqueda (con espera al teclear) ---------- */

const searchText = ref(filters.value.query)
const debouncedText = useDebouncedRef(searchText, 400)

watch(debouncedText, (text) => updateQuery({ q: text.trim() }))

// Si la URL cambia desde fuera (atrás/adelante), se actualiza el input
watch(
  () => filters.value.query,
  (q) => {
    if (q !== searchText.value.trim()) searchText.value = q
  },
)

function onSubmit(text) {
  updateQuery({ q: text.trim() })
}

/* ---------- Filtros ---------- */

const genre = computed({
  get: () => filters.value.genre,
  set: (value) => updateQuery({ genre: value }),
})

const sort = computed({
  get: () => filters.value.sort,
  set: (value) => updateQuery({ sort: value }),
})

function clearAll() {
  searchText.value = ''
  router.replace({ name: 'search' })
}

/* ---------- Resultados + scroll infinito ---------- */

const {
  movies,
  mode,
  loading,
  error,
  hasMore,
  totalResults,
  autoLoadPaused,
  isFirstLoad,
  loadMore,
  resumeLoading,
  retry,
} = useMovieSearch(filters)

const sentinel = ref(null)
useInfiniteScroll(sentinel, loadMore, {
  canLoad: () => !loading.value && !error.value && hasMore.value && !autoLoadPaused.value,
})

const isEmpty = computed(() => !loading.value && !error.value && !movies.value.length && !hasMore.value)

const title = computed(() =>
  filters.value.query ? `Resultados para “${filters.value.query}”` : 'Explorar películas',
)

const summary = computed(() => {
  if (isFirstLoad.value) return 'Buscando…'
  if (error.value && !movies.value.length) return ''
  const total = totalResults.value.toLocaleString('es-MX')
  if (mode.value === 'discover') return `${total} películas`
  if (filters.value.genre) return `${movies.value.length} del género elegido entre los resultados cargados`
  return `${total} resultados`
})

const emptyMessage = computed(() => {
  if (filters.value.query && filters.value.genre) {
    return 'Prueba con otro título o quita el filtro de género.'
  }
  if (filters.value.query) return 'Revisa la ortografía o prueba con otro título.'
  return 'Prueba con otro género.'
})
</script>

<template>
  <section class="container search-page">
    <header class="search-page__header">
      <h1>{{ title }}</h1>
      <SearchBar v-model="searchText" @submit="onSubmit" />
      <FilterBar v-model:genre="genre" v-model:sort="sort" :has-query="!!filters.query" />
      <p class="search-page__summary" aria-live="polite">{{ summary }}</p>
    </header>

    <ErrorState v-if="error && !movies.length" :message="error" @retry="retry" />

    <EmptyState
      v-else-if="isEmpty"
      :icon="SearchX"
      :title="filters.query ? `Sin resultados para “${filters.query}”` : 'Sin resultados'"
      :message="emptyMessage"
    >
      <button type="button" class="btn" @click="clearAll">Limpiar búsqueda y filtros</button>
    </EmptyState>

    <template v-else>
      <h2 class="visually-hidden">Resultados</h2>
      <MovieGrid :movies="movies" :loading="loading" :skeleton-count="isFirstLoad ? 12 : 6">
        <template #actions="{ movie }">
          <ListActions :movie="movie" compact />
        </template>
      </MovieGrid>

      <!-- Falló una página intermedia: se conserva lo cargado -->
      <ErrorState v-if="error" compact :message="error" @retry="retry" />

      <div v-else-if="autoLoadPaused && hasMore" class="search-page__notice">
        <p>Hay pocas coincidencias con el género elegido en estas páginas.</p>
        <button type="button" class="btn" @click="resumeLoading">Seguir buscando</button>
      </div>

      <p v-else-if="!hasMore && movies.length" class="search-page__notice">
        Llegaste al final de los resultados.
      </p>

      <div ref="sentinel" class="search-page__sentinel" aria-hidden="true" />
    </template>

    <ScrollTopButton />
  </section>
</template>

<style scoped>
.search-page {
  display: grid;
  gap: var(--space-lg);
}

.search-page__header {
  display: grid;
  gap: var(--space-md);
}

.search-page__header h1 {
  margin: 0;
  overflow-wrap: anywhere;
}

.search-page__summary {
  min-height: 1.5em;
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.search-page__notice {
  display: grid;
  justify-items: center;
  gap: var(--space-sm);
  margin: 0;
  padding: var(--space-md);
  color: var(--color-text-muted);
  text-align: center;
}

.search-page__notice p {
  margin: 0;
}

.search-page__sentinel {
  height: 1px;
}
</style>
