<script setup>
import { TriangleAlert, RotateCcw } from 'lucide-vue-next'

defineProps({
  title: { type: String, default: 'Algo salió mal' },
  message: { type: String, default: 'No pudimos cargar la información.' },
  retryable: { type: Boolean, default: true },
  compact: { type: Boolean, default: false },
})

defineEmits(['retry'])
</script>

<template>
  <div class="state" :class="{ 'state--compact': compact }" role="alert">
    <TriangleAlert class="state__icon" :size="compact ? 22 : 40" aria-hidden="true" />
    <div>
      <p class="state__title">{{ title }}</p>
      <p class="state__message">{{ message }}</p>
    </div>
    <button v-if="retryable" class="btn" type="button" @click="$emit('retry')">
      <RotateCcw :size="16" aria-hidden="true" />
      Reintentar
    </button>
  </div>
</template>

<style scoped>
.state {
  display: grid;
  justify-items: center;
  gap: var(--space-md);
  padding: var(--space-xl) var(--space-md);
  text-align: center;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-card);
}

.state__icon {
  color: var(--color-danger);
}

.state__title {
  font-weight: 700;
  margin: 0;
}

.state__message {
  color: var(--color-text-muted);
  margin: 0;
}

/* Versión en línea, p. ej. al fallar una página del scroll infinito */
.state--compact {
  grid-auto-flow: column;
  justify-content: center;
  align-items: center;
  text-align: left;
  padding: var(--space-md);
}
</style>
