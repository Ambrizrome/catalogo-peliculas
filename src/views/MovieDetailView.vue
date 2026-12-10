<script setup>
import { computed, ref, watch } from 'vue'
import { Star, Clock, Calendar, Play, Film, Bot } from 'lucide-vue-next'
import { useAsync } from '@/composables/useAsync'
import { getMovieDetail } from '@/api/movies'
import { imageUrl, formatDate, formatYear, formatRuntime, formatRating } from '@/utils/formatters'
import { pickTrailer } from '@/utils/videos'
import { APP_NAME } from '@/utils/constants'
import CastList from '@/components/movie/CastList.vue'
import MovieRow from '@/components/movie/MovieRow.vue'
import TrailerModal from '@/components/movie/TrailerModal.vue'
import ListActions from '@/components/movie/ListActions.vue'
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

const backdrop = computed(() => imageUrl(movie.value?.backdrop_path, 'w1280'))
const poster = computed(() => imageUrl(movie.value?.poster_path, 'w500'))
const trailer = computed(() => pickTrailer(movie.value?.videos?.results))

const directors = computed(() =>
  (movie.value?.credits?.crew ?? []).filter((p) => p.job === 'Director').map((p) => p.name),
)

const languageNames = new Intl.DisplayNames(['es'], { type: 'language' })
const originalLanguage = computed(() => {
  const code = movie.value?.original_language
  if (!code) return null
  try {
    const name = languageNames.of(code)
    return name.charAt(0).toUpperCase() + name.slice(1)
  } catch {
    return code.toUpperCase()
  }
})

// Las recomendaciones de TMDB suelen ser mejores que "similar"; si no hay, se usa "similar"
const similarMovies = computed(() => {
  const recommended = movie.value?.recommendations?.results ?? []
  return recommended.length ? recommended : (movie.value?.similar?.results ?? [])
})

const isNotFound = computed(() => errorStatus.value === 404)

function scrollToAssistant() {
  document.getElementById('ai-assistant')?.scrollIntoView({ behavior: 'smooth' })
}

watch(movie, (m) => {
  if (m) document.title = `${m.title} (${formatYear(m.release_date)}) · ${APP_NAME}`
})
</script>

<template>
  <!-- Cargando -->
  <div v-if="loading && !movie" class="container detail" aria-busy="true">
    <div class="detail__hero detail__hero--skeleton">
      <div class="skeleton detail__poster-skeleton" />
      <div class="detail__info">
        <div class="skeleton" style="height: 3rem; width: 70%" />
        <div class="skeleton" style="height: 1rem; width: 40%" />
        <div class="skeleton" style="height: 1rem; width: 90%" />
        <div class="skeleton" style="height: 1rem; width: 85%" />
        <div class="skeleton" style="height: 1rem; width: 60%" />
      </div>
    </div>
  </div>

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
    <div class="detail__backdrop" :style="backdrop ? { backgroundImage: `url(${backdrop})` } : null">
      <div class="container detail__hero">
        <div class="detail__poster">
          <img v-if="poster" :src="poster" :alt="`Póster de ${movie.title}`" />
          <Film v-else :size="48" aria-hidden="true" />
        </div>

        <div class="detail__info">
          <h1 class="detail__title">{{ movie.title }}</h1>
          <p v-if="movie.original_title !== movie.title" class="detail__original">
            {{ movie.original_title }}
          </p>
          <p v-if="movie.tagline" class="detail__tagline">“{{ movie.tagline }}”</p>

          <ul class="detail__meta">
            <li v-if="movie.vote_average > 0" class="detail__rating">
              <Star :size="16" fill="currentColor" aria-hidden="true" />
              {{ formatRating(movie.vote_average) }}
              <span class="detail__votes">({{ movie.vote_count.toLocaleString('es-MX') }} votos)</span>
            </li>
            <li>
              <Calendar :size="16" aria-hidden="true" />
              {{ formatDate(movie.release_date) }}
            </li>
            <li>
              <Clock :size="16" aria-hidden="true" />
              {{ formatRuntime(movie.runtime) }}
            </li>
          </ul>

          <ul v-if="movie.genres?.length" class="detail__genres" aria-label="Géneros">
            <li v-for="g in movie.genres" :key="g.id">
              <RouterLink :to="{ name: 'search', query: { genre: g.id } }" class="chip">{{ g.name }}</RouterLink>
            </li>
          </ul>

          <div class="detail__actions">
            <button v-if="trailer" type="button" class="btn btn--primary" @click="trailerOpen = true">
              <Play :size="18" fill="currentColor" aria-hidden="true" />
              Ver tráiler
            </button>
            <span v-else class="detail__no-trailer">Tráiler no disponible</span>
            <ListActions :movie="movie" />
            <a href="#ai-assistant" class="btn" @click.prevent="scrollToAssistant">
              <Bot :size="18" aria-hidden="true" /> Preguntar a la IA
            </a>
          </div>
        </div>
      </div>
    </div>

    <div class="container detail__body">
      <section class="detail__section detail__overview" aria-labelledby="overview-heading">
        <h2 id="overview-heading">Sinopsis</h2>
        <p v-if="movie.overview" :lang="movie.overviewLang">{{ movie.overview }}</p>
        <p v-else class="muted">Sinopsis no disponible.</p>
        <p v-if="movie.overviewLang === 'en'" class="muted detail__note">
          Sinopsis en inglés: no hay traducción al español en TMDB.
        </p>

        <dl class="detail__facts">
          <div v-if="directors.length">
            <dt>Dirección</dt>
            <dd>{{ directors.join(', ') }}</dd>
          </div>
          <div v-if="originalLanguage">
            <dt>Idioma original</dt>
            <dd>{{ originalLanguage }}</dd>
          </div>
          <div v-if="movie.production_countries?.length">
            <dt>País</dt>
            <dd>{{ movie.production_countries.map((c) => c.name).join(', ') }}</dd>
          </div>
        </dl>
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

.detail__backdrop {
  position: relative;
  background-color: var(--color-surface);
  background-size: cover;
  background-position: center top;
}

.detail__backdrop::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to top, var(--color-bg) 0%, rgb(11 13 18 / 0.75) 50%, rgb(11 13 18 / 0.55) 100%),
    linear-gradient(to right, rgb(11 13 18 / 0.9) 0%, transparent 80%);
}

.detail__hero {
  position: relative;
  display: grid;
  gap: var(--space-lg);
  padding-block: var(--space-xl);
}

.detail__hero--skeleton {
  padding-block: var(--space-xl);
}

.detail__poster,
.detail__poster-skeleton {
  width: min(220px, 55vw);
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-card);
}

.detail__poster {
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--color-surface-2);
  color: var(--color-text-muted);
  box-shadow: var(--shadow-5);
}

.detail__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail__info {
  display: grid;
  align-content: end;
  gap: var(--space-md);
}

.detail__title {
  margin: 0;
  font-size: clamp(2.25rem, 6vw, 4rem);
}

.detail__original,
.detail__tagline {
  margin: 0;
  color: var(--color-text-muted);
}

.detail__tagline {
  font-style: italic;
}

.detail__meta,
.detail__genres {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm) var(--space-lg);
  margin: 0;
  padding: 0;
  list-style: none;
}

.detail__meta li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
}

.detail__rating {
  color: var(--color-accent);
  font-weight: 700;
}

.detail__votes {
  color: var(--color-text-muted);
  font-weight: 400;
  font-size: 0.85rem;
}

.detail__genres {
  gap: var(--space-sm);
}

.chip {
  display: inline-block;
  padding: var(--space-xs) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-round);
  background: rgb(255 255 255 / 0.05);
  font-size: 0.85rem;
  transition: border-color var(--transition-fast), color var(--transition-fast);
}

.chip:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.detail__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
}

.detail__no-trailer {
  color: var(--color-text-muted);
  font-size: 0.9rem;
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

.muted {
  color: var(--color-text-muted);
}

.detail__facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md) var(--space-xl);
  margin: var(--space-lg) 0 0;
}

.detail__facts dt {
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

.detail__facts dd {
  margin: 0;
  font-weight: 500;
}

.detail__back {
  margin-top: var(--space-md);
  text-align: center;
}

/* Escritorio: póster a la izquierda, información a la derecha */
@media (min-width: 768px) {
  .detail__hero {
    grid-template-columns: 260px 1fr;
    align-items: end;
    gap: var(--space-xl);
    padding-block: calc(var(--space-xl) * 2) var(--space-xl);
  }

  .detail__poster,
  .detail__poster-skeleton {
    width: 100%;
  }
}
</style>
