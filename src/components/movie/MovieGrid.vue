<script setup>
import MovieCard from './MovieCard.vue'
import SkeletonCard from '@/components/common/SkeletonCard.vue'

defineProps({
  movies: { type: Array, default: () => [] },
  /** Si es true, agrega esqueletos al final (sirve para la carga inicial y para el scroll infinito) */
  loading: { type: Boolean, default: false },
  skeletonCount: { type: Number, default: 12 },
})
</script>

<template>
  <div class="grid" :aria-busy="loading">
    <MovieCard v-for="movie in movies" :key="movie.id" :movie="movie">
      <template #actions>
        <slot name="actions" :movie="movie" />
      </template>
    </MovieCard>

    <template v-if="loading">
      <SkeletonCard v-for="n in skeletonCount" :key="`sk-${n}`" />
    </template>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--card-min-width), 1fr));
  gap: var(--space-lg) var(--space-md);
}
</style>
