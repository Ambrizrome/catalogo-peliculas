<script setup>
import { computed } from 'vue'
import { Star, Clock, Calendar, Play, Film, Bot } from 'lucide-vue-next'
import { imageUrl, formatDate, formatRuntime, formatRating } from '@/utils/formatters'
import ListActions from './ListActions.vue'

/*
 * Top of the movie detail page: backdrop, poster, title, metadata, genres and
 * actions (trailer, personal lists and a jump link to the AI assistant).
 */
const props = defineProps({
  movie: { type: Object, required: true },
  hasTrailer: { type: Boolean, default: false },
})

defineEmits(['play-trailer'])

const backdrop = computed(() => imageUrl(props.movie.backdrop_path, 'w1280'))
const poster = computed(() => imageUrl(props.movie.poster_path, 'w500'))

function scrollToAssistant() {
  document.getElementById('ai-assistant')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <div class="detail-hero" :style="backdrop ? { backgroundImage: `url(${backdrop})` } : null">
    <div class="container detail-hero__inner">
      <div class="detail-hero__poster">
        <img v-if="poster" :src="poster" :alt="`Póster de ${movie.title}`" />
        <Film v-else :size="48" aria-hidden="true" />
      </div>

      <div class="detail-hero__info">
        <h1 class="detail-hero__title">{{ movie.title }}</h1>
        <p v-if="movie.original_title !== movie.title" class="detail-hero__original">
          {{ movie.original_title }}
        </p>
        <p v-if="movie.tagline" class="detail-hero__tagline">“{{ movie.tagline }}”</p>

        <ul class="detail-hero__meta">
          <li v-if="movie.vote_average > 0" class="detail-hero__rating">
            <Star :size="16" fill="currentColor" aria-hidden="true" />
            {{ formatRating(movie.vote_average) }}
            <span class="detail-hero__votes">({{ movie.vote_count.toLocaleString('es-MX') }} votos)</span>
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

        <ul v-if="movie.genres?.length" class="detail-hero__genres" aria-label="Géneros">
          <li v-for="g in movie.genres" :key="g.id">
            <RouterLink :to="{ name: 'search', query: { genre: g.id } }" class="chip">{{ g.name }}</RouterLink>
          </li>
        </ul>

        <div class="detail-hero__actions">
          <button v-if="hasTrailer" type="button" class="btn btn--primary" @click="$emit('play-trailer')">
            <Play :size="18" fill="currentColor" aria-hidden="true" />
            Ver tráiler
          </button>
          <span v-else class="detail-hero__no-trailer">Tráiler no disponible</span>
          <ListActions :movie="movie" />
          <a href="#ai-assistant" class="btn" @click.prevent="scrollToAssistant">
            <Bot :size="18" aria-hidden="true" /> Preguntar a la IA
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-hero {
  position: relative;
  background-color: var(--color-surface);
  background-size: cover;
  background-position: center top;
}

.detail-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to top, var(--color-bg) 0%, rgb(11 13 18 / 0.75) 50%, rgb(11 13 18 / 0.55) 100%),
    linear-gradient(to right, rgb(11 13 18 / 0.9) 0%, transparent 80%);
}

.detail-hero__inner {
  position: relative;
  display: grid;
  gap: var(--space-lg);
  padding-block: var(--space-xl);
}

.detail-hero__poster {
  display: grid;
  place-items: center;
  width: min(220px, 55vw);
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border-radius: var(--radius-card);
  background: var(--color-surface-2);
  color: var(--color-text-muted);
  box-shadow: var(--shadow-5);
}

.detail-hero__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-hero__info {
  display: grid;
  align-content: end;
  gap: var(--space-md);
}

.detail-hero__title {
  margin: 0;
  font-size: clamp(2.25rem, 6vw, 4rem);
}

.detail-hero__original,
.detail-hero__tagline {
  margin: 0;
  color: var(--color-text-muted);
}

.detail-hero__tagline {
  font-style: italic;
}

.detail-hero__meta,
.detail-hero__genres {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm) var(--space-lg);
  margin: 0;
  padding: 0;
  list-style: none;
}

.detail-hero__meta li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
}

.detail-hero__rating {
  color: var(--color-accent);
  font-weight: 700;
}

.detail-hero__votes {
  color: var(--color-text-muted);
  font-weight: 400;
  font-size: 0.85rem;
}

.detail-hero__genres {
  gap: var(--space-sm);
}

.detail-hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
}

.detail-hero__no-trailer {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

/* Desktop: poster on the left, info on the right */
@media (min-width: 768px) {
  .detail-hero__inner {
    grid-template-columns: 260px 1fr;
    align-items: end;
    gap: var(--space-xl);
    padding-block: calc(var(--space-xl) * 2) var(--space-xl);
  }

  .detail-hero__poster {
    width: 100%;
  }
}
</style>
