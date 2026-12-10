<script setup>
import { computed, ref, watch } from 'vue'
import { useAsync } from '@/composables/useAsync'
import { getMovieDetail } from '@/services/movies'
import { formatYear } from '@/utils/formatters'
import { pickTrailer } from '@/utils/videos'
import { APP_NAME } from '@/utils/constants'
import DetailSkeleton from '@/components/movie/DetailSkeleton.vue'
import MovieDetailHero from '@/components/movie/MovieDetailHero.vue'
import MovieFacts from '@/components/movie/MovieFacts.vue'
import CastList from '@/components/movie/CastList.vue'
import MovieRow from '@/components/movie/MovieRow.vue'
import TrailerModal from '@/components/movie/TrailerModal.vue'
import ReviewForm from '@/components/review/ReviewForm.vue'
import AiAssistant from '@/components/ai/AiAssistant.vue'
import ErrorState from '@/components/common/ErrorState.vue'

const props = defineProps({
  id: { type: Number, required: true },
})

// Se vuelve a pedir al cambiar de película (p. ej. al abrir una similar)
const { data: movie, loading, error, errorStatus, retry } = useAsync((signal) => getMovieDetail(props.id, { signal }), {
  watch: () => props.id,
})

const trailerOpen = ref(false)
watch(() => props.id, () => {
  trailerOpen.value = false
})

/* ---------- Datos derivados ---------- */

const trailer = computed(() => pickTrailer(movie.value?.videos?.results))

// Las recomendaciones de TMDB suelen ser mejores que "similar"; si no hay, se usa "similar"
const similarMovies = computed(() => {
  const recommended = movie.value?.recommendations?.results ?? []
  return recommended.length ? recommended : (movie.value?.similar?.results ?? [])
})

const isNotFound = computed(() => errorStatus.value === 404)

watch(movie, (m) => {
  if (m) document.title = `${m.title} (${formatYear(m.release_date)}) · ${APP_NAME}`
})
</script>

<template>
  <!-- Cargando -->
  <DetailSkeleton v-if="loading && !movie" />

  <!-- Error -->
  <div v-else-if="error" class="container">
    <ErrorState
      :title="isNotFound ? 'Película no encontrada' : 'No pudimos cargar la película'"
      :message="isNotFound ? 'Es posible que el enlace sea incorrecto o que la película ya no exista.' : error"
      :retryable="!isNotFound"
      @retry="retry"
    />
    <p class="detail__back">
      <RouterLink :to="{ name: 'home' }" class="btn">Volver al inicio</RouterLink>
    </p>
  </div>

  <!-- Detalle -->
  <article v-else-if="movie" class="detail" :class="{ 'detail--refreshing': loading }">
    <MovieDetailHero :movie="movie" :has-trailer="!!trailer" @play-trailer="trailerOpen = true" />

    <div class="container detail__body">
      <section class="detail__section detail__overview" aria-labelledby="overview-heading">
        <h2 id="overview-heading">Sinopsis</h2>
        <p v-if="movie.overview" :lang="movie.overviewLang">{{ movie.overview }}</p>
        <p v-else class="muted">Sinopsis no disponible.</p>
        <p v-if="movie.overviewLang === 'en'" class="muted detail__note">
          Sinopsis en inglés: no hay traducción al español en TMDB.
        </p>

        <MovieFacts :movie="movie" />
      </section>

      <CastList class="detail__section" :cast="movie.credits?.cast" />

      <ReviewForm class="detail__section" :movie="movie" />

      <AiAssistant class="detail__section" :movie="movie" />

      <MovieRow
        class="detail__section"
        title="Películas similares"
        :movies="similarMovies"
        empty-message="No encontramos películas similares."
      />
    </div>

    <TrailerModal
      v-if="trailer"
      :open="trailerOpen"
      :video-key="trailer.key"
      :title="movie.title"
      @close="trailerOpen = false"
    />
  </article>
</template>

<style scoped>
.detail {
  /* El hero ocupa todo el ancho: se compensa el padding superior del <main> */
  margin-top: calc(var(--space-lg) * -1);
  transition: opacity var(--transition-fast);
}

.detail--refreshing {
  opacity: 0.5;
  pointer-events: none;
}

.detail__body {
  display: grid;
  /* minmax(0, 1fr): sin esto los carruseles (reparto, similares) ensanchan la columna y desbordan en móvil */
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-xl);
  padding-block: var(--space-lg);
}

.detail__overview p {
  max-width: 75ch;
}

.detail__note {
  font-size: 0.85rem;
}

.detail__back {
  margin-top: var(--space-md);
  text-align: center;
}
</style>
