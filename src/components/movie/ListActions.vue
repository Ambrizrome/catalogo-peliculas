<script setup>
import { computed } from 'vue'
import { Bookmark, BookmarkCheck, Eye, CircleCheck } from 'lucide-vue-next'
import { useListsStore, LIST_NAMES } from '@/stores/lists'
import { useToastStore } from '@/stores/toast'

/*
 * Botones "Por ver" / "Vista". Cada botón alterna:
 * - si la película no está en esa lista, la agrega (o la mueve desde la otra);
 * - si ya está, la quita.
 */
const props = defineProps({
  movie: { type: Object, required: true },
  /** Solo íconos (para tarjetas) */
  compact: { type: Boolean, default: false },
})

const lists = useListsStore()
const toast = useToastStore()

const status = computed(() => lists.statusOf(props.movie.id))

const labels = computed(() => ({
  toWatch: status.value === 'toWatch' ? 'Quitar de Por ver' : status.value === 'watched' ? 'Mover a Por ver' : 'Agregar a Por ver',
  watched: status.value === 'watched' ? 'Quitar de Vistas' : status.value === 'toWatch' ? 'Mover a Vistas' : 'Marcar como vista',
}))

function toggle(list) {
  const result = lists.toggle(props.movie, list)
  const name = LIST_NAMES[list]
  const messages = {
    added: `“${props.movie.title}” agregada a ${name}`,
    moved: `“${props.movie.title}” movida a ${name}`,
    removed: `“${props.movie.title}” quitada de ${name}`,
  }
  toast.show(messages[result], { type: result === 'removed' ? 'info' : 'success' })
}
</script>

<template>
  <div class="list-actions" :class="{ 'list-actions--compact': compact }">
    <button
      type="button"
      class="list-btn"
      :class="{ 'list-btn--active': status === 'toWatch' }"
      :aria-pressed="status === 'toWatch'"
      :aria-label="compact ? labels.toWatch : undefined"
      :title="labels.toWatch"
      @click="toggle('toWatch')"
    >
      <BookmarkCheck v-if="status === 'toWatch'" :size="compact ? 16 : 18" aria-hidden="true" />
      <Bookmark v-else :size="compact ? 16 : 18" aria-hidden="true" />
      <span v-if="!compact">{{ status === 'toWatch' ? 'En Por ver' : 'Por ver' }}</span>
    </button>

    <button
      type="button"
      class="list-btn"
      :class="{ 'list-btn--active': status === 'watched' }"
      :aria-pressed="status === 'watched'"
      :aria-label="compact ? labels.watched : undefined"
      :title="labels.watched"
      @click="toggle('watched')"
    >
      <CircleCheck v-if="status === 'watched'" :size="compact ? 16 : 18" aria-hidden="true" />
      <Eye v-else :size="compact ? 16 : 18" aria-hidden="true" />
      <span v-if="!compact">{{ status === 'watched' ? 'Vista' : 'Ya la vi' }}</span>
    </button>
  </div>
</template>

<style scoped>
.list-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.list-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2);
  background: var(--color-surface-2);
  color: var(--color-text);
  transition: border-color var(--transition-fast), background var(--transition-fast), color var(--transition-fast);
}

.list-btn:hover {
  border-color: var(--color-accent);
}

.list-btn--active {
  border-color: var(--color-accent);
  background: color-mix(in srgb, var(--color-accent) 15%, transparent);
  color: var(--color-accent);
}

/* Versión de tarjeta: dos botones de ícono que ocupan el ancho */
.list-actions--compact {
  gap: var(--space-xs);
  margin-top: var(--space-xs);
}

.list-actions--compact .list-btn {
  flex: 1;
  justify-content: center;
  padding: var(--space-xs);
}
</style>
