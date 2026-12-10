<script setup>
import MovieGrid from './MovieGrid.vue'
import ListActions from './ListActions.vue'
import EmptyState from '@/components/common/EmptyState.vue'

/*
 * Content of a personal list ("Por ver" / "Vistas"): an empty state when the list
 * has no movies, otherwise a grid of cards with the list buttons.
 *
 * Slots:
 * - empty-action: button or link shown inside the empty state
 * - card-extra ({ movie }): extra content rendered above the list buttons of each card
 */
defineProps({
  movies: { type: Array, required: true },
  emptyTitle: { type: String, required: true },
  emptyMessage: { type: String, default: '' },
  icon: { type: [Object, Function], default: undefined },
})
</script>

<template>
  <EmptyState v-if="!movies.length" :icon="icon" :title="emptyTitle" :message="emptyMessage">
    <slot name="empty-action" />
  </EmptyState>

  <MovieGrid v-else :movies="movies">
    <template #actions="{ movie }">
      <slot name="card-extra" :movie="movie" />
      <ListActions :movie="movie" compact />
    </template>
  </MovieGrid>
</template>
