<script setup>
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { Bookmark, CircleCheck, MessageSquareText, Trash2 } from 'lucide-vue-next'
import { useListsStore } from '@/stores/lists'
import { useReviewsStore } from '@/stores/reviews'
import { useToastStore } from '@/stores/toast'
import MovieGrid from '@/components/movie/MovieGrid.vue'
import ListActions from '@/components/movie/ListActions.vue'
import ReviewCard from '@/components/review/ReviewCard.vue'
import StarRating from '@/components/common/StarRating.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const route = useRoute()
const router = useRouter()

const lists = useListsStore()
const reviewsStore = useReviewsStore()
const toast = useToastStore()
const { toWatch, watched } = storeToRefs(lists)
const { allReviews } = storeToRefs(reviewsStore)

const tabs = computed(() => [
  { id: 'to-watch', label: 'Por ver', icon: Bookmark, count: toWatch.value.length },
  { id: 'watched', label: 'Vistas', icon: CircleCheck, count: watched.value.length },
  { id: 'reviews', label: 'Mis reseñas', icon: MessageSquareText, count: allReviews.value.length },
])

// La pestaña activa vive en la URL (/my-lists?tab=watched) para poder enlazarla
const activeTab = computed(() =>
  tabs.value.some((t) => t.id === route.query.tab) ? route.query.tab : 'to-watch',
)

const tabRefs = ref([])

function selectTab(id) {
  router.replace({ query: { ...route.query, tab: id } })
}

/** Navegación con flechas entre pestañas (patrón ARIA de tabs) */
function onTabKeydown(event, index) {
  const keys = { ArrowRight: 1, ArrowLeft: -1 }
  if (!(event.key in keys)) return
  event.preventDefault()
  const next = (index + keys[event.key] + tabs.value.length) % tabs.value.length
  selectTab(tabs.value[next].id)
  nextTick(() => tabRefs.value[next]?.focus())
}

const ratingOf = (movieId) => reviewsStore.getReview(movieId)?.rating ?? 0

function deleteReview(review) {
  if (!window.confirm(`¿Eliminar tu reseña de “${review.movie.title}”?`)) return
  reviewsStore.removeReview(review.movie.id)
  toast.show('Reseña eliminada.', { type: 'info' })
}
</script>

<template>
  <section class="container my-lists">
    <h1>Mis listas</h1>

    <div class="tabs" role="tablist" aria-label="Mis listas">
      <button
        v-for="(tab, index) in tabs"
        :id="`tab-${tab.id}`"
        :key="tab.id"
        ref="tabRefs"
        type="button"
        role="tab"
        class="tab"
        :class="{ 'tab--active': activeTab === tab.id }"
        :aria-selected="activeTab === tab.id"
        :aria-controls="`panel-${tab.id}`"
        :tabindex="activeTab === tab.id ? 0 : -1"
        @click="selectTab(tab.id)"
        @keydown="onTabKeydown($event, index)"
      >
        <component :is="tab.icon" :size="18" aria-hidden="true" />
        {{ tab.label }}
        <span class="tab__count">{{ tab.count }}</span>
      </button>
    </div>

    <!-- Por ver -->
    <div
      v-if="activeTab === 'to-watch'"
      id="panel-to-watch"
      role="tabpanel"
      aria-labelledby="tab-to-watch"
      class="panel"
    >
      <EmptyState
        v-if="!toWatch.length"
        :icon="Bookmark"
        title="Tu lista “Por ver” está vacía"
        message="Guarda películas con el botón de marcador para verlas después."
      >
        <RouterLink :to="{ name: 'search' }" class="btn btn--primary">Explorar películas</RouterLink>
      </EmptyState>
      <MovieGrid v-else :movies="toWatch">
        <template #actions="{ movie }">
          <ListActions :movie="movie" compact />
        </template>
      </MovieGrid>
    </div>

    <!-- Vistas -->
    <div
      v-else-if="activeTab === 'watched'"
      id="panel-watched"
      role="tabpanel"
      aria-labelledby="tab-watched"
      class="panel"
    >
      <EmptyState
        v-if="!watched.length"
        :icon="CircleCheck"
        title="Aún no has marcado películas como vistas"
        message="Cuando veas una película, márcala con el botón del ojo o escribe tu reseña."
      >
        <RouterLink :to="{ name: 'home' }" class="btn btn--primary">Ir al inicio</RouterLink>
      </EmptyState>
      <MovieGrid v-else :movies="watched">
        <template #actions="{ movie }">
          <StarRating
            v-if="ratingOf(movie.id)"
            class="my-lists__rating"
            :model-value="ratingOf(movie.id)"
            readonly
            :size="14"
          />
          <ListActions :movie="movie" compact />
        </template>
      </MovieGrid>
    </div>

    <!-- Reseñas -->
    <div v-else id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" class="panel">
      <EmptyState
        v-if="!allReviews.length"
        :icon="MessageSquareText"
        title="Todavía no has escrito reseñas"
        message="Abre cualquier película y califícala con estrellas en la sección “Tu reseña”."
      />
      <div v-else class="reviews-list">
        <ReviewCard v-for="review in allReviews" :key="review.movie.id" :review="review" show-movie>
          <template #actions>
            <RouterLink :to="{ name: 'movie', params: { id: review.movie.id } }" class="btn">
              Ver película
            </RouterLink>
            <button type="button" class="btn btn--danger" @click="deleteReview(review)">
              <Trash2 :size="16" aria-hidden="true" /> Eliminar
            </button>
          </template>
        </ReviewCard>
      </div>
    </div>

    <p class="my-lists__note">
      Tus listas y reseñas se guardan solo en este navegador.
    </p>
  </section>
</template>

<style scoped>
.my-lists {
  display: grid;
  gap: var(--space-lg);
}

.my-lists h1 {
  margin: 0;
}

.tabs {
  display: flex;
  gap: var(--space-xs);
  overflow-x: auto;
  border-bottom: 1px solid var(--color-border);
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border: none;
  border-bottom: 3px solid transparent;
  background: none;
  color: var(--color-text-muted);
  white-space: nowrap;
  transition: color var(--transition-fast), border-color var(--transition-fast);
}

/* Móvil: las tres pestañas caben sin desplazamiento ocultando el ícono */
@media (max-width: 479px) {
  .tab {
    flex: 1 1 auto;
    justify-content: center;
    gap: var(--space-xs);
    padding-inline: var(--space-xs);
  }

  .tab > svg {
    display: none;
  }
}

.tab:hover {
  color: var(--color-text);
}

.tab--active {
  border-bottom-color: var(--color-accent);
  color: var(--color-text);
  font-weight: 500;
}

.tab__count {
  min-width: 22px;
  padding: 0 6px;
  border-radius: var(--radius-round);
  background: var(--color-surface-2);
  font-size: 0.75rem;
  line-height: 20px;
  text-align: center;
}

.tab--active .tab__count {
  background: var(--color-accent);
  color: var(--color-accent-contrast);
}

.reviews-list {
  display: grid;
  gap: var(--space-md);
  max-width: 800px;
}

.my-lists__rating {
  margin-top: var(--space-xs);
}

.my-lists__note {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  text-align: center;
}
</style>
