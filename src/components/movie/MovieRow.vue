<script setup>
import { ref, useId, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-vue-next'
import MovieCard from './MovieCard.vue'
import SkeletonCard from '@/components/common/SkeletonCard.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import EmptyState from '@/components/common/EmptyState.vue'

/*
 * Fila horizontal de películas con scroll-snap nativo.
 * Es presentacional: recibe los datos y avisa con "retry". Se reutiliza en el Home
 * y en "Películas similares" del detalle.
 */
const props = defineProps({
  title: { type: String, required: true },
  movies: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: String, default: null },
  /** Ruta del enlace "Ver todo" (opcional) */
  seeAllTo: { type: [String, Object], default: null },
  emptyMessage: { type: String, default: 'No hay películas para mostrar.' },
  dateFormat: { type: String, default: 'year' },
  skeletonCount: { type: Number, default: 8 },
})

defineEmits(['retry'])

const headingId = useId()
const track = ref(null)
const canPrev = ref(false)
const canNext = ref(false)

function updateArrows() {
  const el = track.value
  if (!el) return
  canPrev.value = el.scrollLeft > 4
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}

function scrollByPage(direction) {
  const el = track.value
  if (!el) return
  el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: 'smooth' })
}

// Recalcula las flechas cuando llegan los datos o cambia el tamaño de la ventana
watch(() => [props.movies.length, props.loading], () => nextTick(updateArrows))
onMounted(() => {
  updateArrows()
  window.addEventListener('resize', updateArrows)
})
onBeforeUnmount(() => window.removeEventListener('resize', updateArrows))
</script>

<template>
  <section class="row" :aria-labelledby="headingId">
    <header class="row__header">
      <h2 :id="headingId" class="row__title">{{ title }}</h2>

      <RouterLink v-if="seeAllTo" :to="seeAllTo" class="row__see-all">
        Ver todo <ArrowRight :size="16" aria-hidden="true" />
      </RouterLink>

      <div v-if="!error && (loading || movies.length)" class="row__controls">
        <button
          type="button"
          class="row__arrow"
          :disabled="!canPrev"
          aria-label="Desplazar a la izquierda"
          @click="scrollByPage(-1)"
        >
          <ChevronLeft :size="20" />
        </button>
        <button
          type="button"
          class="row__arrow"
          :disabled="!canNext"
          aria-label="Desplazar a la derecha"
          @click="scrollByPage(1)"
        >
          <ChevronRight :size="20" />
        </button>
      </div>
    </header>

    <ErrorState v-if="error" compact :message="error" @retry="$emit('retry')" />

    <EmptyState v-else-if="!loading && !movies.length" :title="emptyMessage" />

    <div
      v-else
      ref="track"
      class="row__track"
      tabindex="0"
      :aria-busy="loading"
      @scroll.passive="updateArrows"
    >
      <template v-if="loading">
        <SkeletonCard v-for="n in skeletonCount" :key="`sk-${n}`" class="row__item" />
      </template>
      <template v-else>
        <MovieCard
          v-for="movie in movies"
          :key="movie.id"
          :movie="movie"
          :date-format="dateFormat"
          class="row__item"
        />
      </template>
    </div>
  </section>
</template>

<style scoped>
.row {
  --row-card-width: 140px;
  display: grid;
  gap: var(--space-md);
}

@media (min-width: 768px) {
  .row {
    --row-card-width: 180px;
  }
}

.row__header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.row__title {
  margin: 0;
}

.row__see-all {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  color: var(--color-accent);
  font-size: 0.9rem;
  font-weight: 500;
}

.row__see-all:hover {
  text-decoration: underline;
}

.row__controls {
  display: none;
  gap: var(--space-xs);
  margin-left: auto;
}

/* Flechas solo en escritorio; en móvil se desliza con el dedo */
@media (hover: hover) and (min-width: 768px) {
  .row__controls {
    display: flex;
  }
}

.row__arrow {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-round);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  transition: border-color var(--transition-fast), opacity var(--transition-fast);
}

.row__arrow:hover:not(:disabled) {
  border-color: var(--color-accent);
}

.row__arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.row__track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: var(--row-card-width);
  gap: var(--space-md);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  padding-bottom: var(--space-sm);
  scrollbar-width: thin;
  scrollbar-color: var(--color-border) transparent;
}

.row__item {
  scroll-snap-align: start;
}
</style>
