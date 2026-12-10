<script setup>
import { computed } from 'vue'
import { Star, Info } from 'lucide-vue-next'
import { imageUrl, formatYear, formatRating } from '@/utils/formatters'

const props = defineProps({
  movie: { type: Object, default: null },
  loading: { type: Boolean, default: false },
})

const backdrop = computed(() => imageUrl(props.movie?.backdrop_path, 'w1280'))
</script>

<template>
  <div v-if="loading" class="hero skeleton" aria-hidden="true" />

  <section
    v-else-if="movie"
    class="hero"
    :style="backdrop ? { backgroundImage: `url(${backdrop})` } : null"
    aria-label="Película destacada"
  >
    <div class="hero__content">
      <p class="hero__eyebrow">Destacada de la semana</p>
      <h1 class="hero__title">{{ movie.title }}</h1>
      <p class="hero__meta">
        <span>{{ formatYear(movie.release_date) }}</span>
        <span class="hero__rating">
          <Star :size="15" fill="currentColor" aria-hidden="true" />
          {{ formatRating(movie.vote_average) }}
        </span>
      </p>
      <p v-if="movie.overview" class="hero__overview">{{ movie.overview }}</p>
      <RouterLink :to="{ name: 'movie', params: { id: movie.id } }" class="btn btn--primary">
        <Info :size="18" aria-hidden="true" />
        Ver detalle
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: clamp(320px, 55vh, 520px);
  border-radius: var(--radius-card);
  overflow: hidden;
  background-color: var(--color-surface);
  background-size: cover;
  background-position: center top;
}

/* Degradado para que el texto se lea sobre cualquier imagen */
.hero:not(.skeleton)::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to top, var(--color-bg) 0%, rgb(11 13 18 / 0.6) 45%, transparent 100%),
    linear-gradient(to right, rgb(11 13 18 / 0.85) 0%, transparent 70%);
}

.hero__content {
  position: relative;
  display: grid;
  justify-items: start;
  gap: var(--space-sm);
  max-width: 60ch;
  padding: var(--space-lg);
}

.hero__eyebrow {
  margin: 0;
  color: var(--color-accent);
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}

.hero__title {
  margin: 0;
  font-size: clamp(2.25rem, 7vw, 4rem);
}

.hero__meta {
  display: flex;
  gap: var(--space-md);
  margin: 0;
  color: var(--color-text-muted);
}

.hero__rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-accent);
  font-weight: 700;
}

.hero__overview {
  margin: 0 0 var(--space-sm);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (min-width: 768px) {
  .hero__content {
    padding: var(--space-xl);
  }
}
</style>
