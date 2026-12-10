<script setup>
import { computed } from 'vue'
import { Film } from 'lucide-vue-next'
import StarRating from '@/components/common/StarRating.vue'
import { imageUrl, formatYear } from '@/utils/formatters'

const props = defineProps({
  /** { rating, comment, createdAt, updatedAt, movie } */
  review: { type: Object, required: true },
  /** Muestra póster y título (en "Mis reseñas"); en el detalle no hace falta */
  showMovie: { type: Boolean, default: false },
})

const dateFormatter = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' })
const dateText = computed(() => {
  const { createdAt, updatedAt } = props.review
  const prefix = updatedAt - createdAt > 60_000 ? 'Editada el' : 'Escrita el'
  return `${prefix} ${dateFormatter.format(updatedAt)}`
})
</script>

<template>
  <article class="review" :class="{ 'review--with-movie': showMovie }">
    <RouterLink
      v-if="showMovie"
      :to="{ name: 'movie', params: { id: review.movie.id } }"
      class="review__poster"
      :aria-label="`Ver ${review.movie.title}`"
    >
      <img
        v-if="review.movie.poster_path"
        :src="imageUrl(review.movie.poster_path, 'w185')"
        alt=""
        loading="lazy"
      />
      <Film v-else :size="28" aria-hidden="true" />
    </RouterLink>

    <div class="review__body">
      <h3 v-if="showMovie" class="review__title">
        <RouterLink :to="{ name: 'movie', params: { id: review.movie.id } }">
          {{ review.movie.title }}
        </RouterLink>
        <span class="review__year">({{ formatYear(review.movie.release_date) }})</span>
      </h3>

      <StarRating :model-value="review.rating" readonly :size="18" />
      <p v-if="review.comment" class="review__comment">{{ review.comment }}</p>
      <p v-else class="review__comment review__comment--empty">Sin comentario.</p>
      <p class="review__date">{{ dateText }}</p>

      <div v-if="$slots.actions" class="review__actions">
        <slot name="actions" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.review {
  display: grid;
  gap: var(--space-md);
  padding: var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}

.review--with-movie {
  grid-template-columns: 80px 1fr;
}

.review__poster {
  display: grid;
  place-items: center;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border-radius: var(--radius-2);
  background: var(--color-surface-2);
  color: var(--color-text-muted);
}

.review__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.review__body {
  display: grid;
  align-content: start;
  gap: var(--space-sm);
  min-width: 0;
}

.review__title {
  margin: 0;
  font-family: var(--font-body);
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: normal;
}

.review__title a:hover {
  color: var(--color-accent);
}

.review__year {
  color: var(--color-text-muted);
  font-weight: 400;
}

.review__comment {
  margin: 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.review__comment--empty,
.review__date {
  color: var(--color-text-muted);
}

.review__date {
  margin: 0;
  font-size: 0.8rem;
}

.review__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}
</style>
