<script setup>
import { LoaderCircle } from 'lucide-vue-next'

defineProps({
  label: { type: String, default: 'Cargando…' },
  size: { type: Number, default: 28 },
})
</script>

<template>
  <div class="spinner" role="status">
    <LoaderCircle class="spinner__icon" :size="size" aria-hidden="true" />
    <span class="visually-hidden">{{ label }}</span>
  </div>
</template>

<style scoped>
.spinner {
  display: grid;
  place-items: center;
  padding: var(--space-md);
  color: var(--color-accent);
}

.spinner__icon {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
