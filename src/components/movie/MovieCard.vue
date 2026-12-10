<script setup>
import { computed, ref } from 'vue'
import { Star, Film } from 'lucide-vue-next'
import { imageUrl, formatYear, formatDate, formatRating } from '@/utils/formatters'

const props = defineProps({
  /** Película con la forma de TMDB: { id, title, poster_path, release_date, vote_average } */
  movie: { type: Object, required: true },
  /** 'year' -> "2024"; 'full' -> "1 de marzo de 2024" (útil en próximos estrenos) */
  dateFormat: { type: String, default: 'year', validator: (v) => ['year', 'full'].includes(v) },
})

const imageFailed = ref(false)
const poster = computed(() => (imageFailed.value ? null : imageUrl(props.movie.poster_path, 'w342')))
const date = computed(() =>
  props.dateFormat === 'full' ? formatDate(props.movie.release_date) : formatYear(props.movie.release_date),
)
const hasRating = computed(() => props.movie.vote_average > 0)
const rating = computed(() => formatRating(props.movie.vote_average))
</script>

<template>
  <article class="card">
    <RouterLink :to="{ name: 'movie', params: { id: movie.id } }" class="card__link">
      <div class="card__poster">
        <img
          v-if="poster"
          :src="poster"
          :alt="`Póster de ${movie.title}`"
          loading="lazy"
          decoding="async"
          @error="imageFailed = true"
        />
        <div v-else class="card__fallback" aria-hidden="true">
          <Film :size="36" />
        </div>

        <span v-if="hasRating" class="card__rating" :aria-label="`Calificación ${rating} de 10`">
          <Star :size="13" fill="currentColor" aria-hidden="true" />
          {{ rating }}
        </span>
      </div>

      <h3 class="card__title">{{ movie.title }}</h3>
    </RouterLink>
    <p class="card__year">{{ date }}</p>

    <!-- Fase 6: botones de "Por ver" / "Vista" -->
    <slot name="actions" />
  </article>
</template>

<style scoped>
.card {
  display: grid;
  align-content: start;
  gap: var(--space-xs);
  min-width: 0;
}

.card__link {
  display: grid;
  gap: var(--space-sm);
}

.card__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.card__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 300ms var(--ease-out-3);
}

.card__link:hover .card__poster img,
.card__link:focus-visible .card__poster img {
  transform: scale(1.05);
}

.card__fallback {
  display: grid;
  place-items: center;
  height: 100%;
  color: var(--color-text-muted);
}

.card__rating {
  position: absolute;
  top: var(--space-sm);
  left: var(--space-sm);
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px var(--space-sm);
  border-radius: var(--radius-round);
  background: rgb(0 0 0 / 0.75);
  color: var(--color-accent);
  font-size: 0.8rem;
  font-weight: 700;
}

.card__title {
  font-family: var(--font-body);
  font-size: 0.95rem;
  font-weight: 500;
  letter-spacing: normal;
  line-height: 1.3;
  margin: 0;
  /* Máximo 2 líneas */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card__link:hover .card__title {
  color: var(--color-accent);
}

.card__year {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  margin: 0;
}
</style>
