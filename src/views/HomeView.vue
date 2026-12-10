<script setup>
import { computed } from 'vue'
import { useAsync } from '@/composables/useAsync'
import { getPopular, getTopRated, getUpcoming } from '@/api/movies'
import { todayLocal } from '@/utils/dates'
import HomeHero from '@/components/movie/HomeHero.vue'
import MovieRow from '@/components/movie/MovieRow.vue'

// Cada sección carga por su cuenta: si una falla, las demás siguen funcionando
const popular = useAsync((signal) => getPopular({ signal }))
const topRated = useAsync((signal) => getTopRated({ signal }))
const upcoming = useAsync((signal) => getUpcoming({ signal }))

// La destacada es la primera popular que tenga imagen de fondo
const featured = computed(() => popular.data.value?.results.find((m) => m.backdrop_path) ?? null)

// /movie/upcoming a veces incluye estrenos de días pasados: se quitan y se ordenan por fecha
const upcomingMovies = computed(() => {
  const results = upcoming.data.value?.results ?? []
  const today = todayLocal()
  const future = results
    .filter((m) => m.release_date && m.release_date >= today)
    .sort((a, b) => a.release_date.localeCompare(b.release_date))
  return future.length ? future : results
})
</script>

<template>
  <div class="container home">
    <HomeHero :movie="featured" :loading="popular.loading.value" />

    <MovieRow
      title="Populares"
      :movies="popular.data.value?.results ?? []"
      :loading="popular.loading.value"
      :error="popular.error.value"
      :see-all-to="{ name: 'search', query: { sort: 'popularity.desc' } }"
      @retry="popular.retry"
    />

    <MovieRow
      title="Mejor valoradas"
      :movies="topRated.data.value?.results ?? []"
      :loading="topRated.loading.value"
      :error="topRated.error.value"
      :see-all-to="{ name: 'search', query: { sort: 'vote_average.desc' } }"
      @retry="topRated.retry"
    />

    <MovieRow
      title="Próximos estrenos"
      :movies="upcomingMovies"
      :loading="upcoming.loading.value"
      :error="upcoming.error.value"
      date-format="full"
      empty-message="No hay estrenos anunciados por ahora."
      @retry="upcoming.retry"
    />
  </div>
</template>

<style scoped>
.home {
  display: grid;
  gap: var(--space-xl);
}
</style>
