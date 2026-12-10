<script setup>
import { Popcorn } from 'lucide-vue-next'

defineProps({
  title: { type: String, default: 'No hay nada por aquí' },
  message: { type: String, default: '' },
  icon: { type: [Object, Function], default: Popcorn },
})
</script>

<template>
  <div class="state">
    <component :is="icon" class="state__icon" :size="44" aria-hidden="true" />
    <p class="state__title">{{ title }}</p>
    <p v-if="message" class="state__message">{{ message }}</p>
    <!-- Acciones opcionales, p. ej. un botón "Explorar películas" -->
    <slot />
  </div>
</template>

<style scoped>
.state {
  display: grid;
  justify-items: center;
  gap: var(--space-sm);
  padding: var(--space-xl) var(--space-md);
  text-align: center;
}

.state__icon {
  color: var(--color-text-muted);
  margin-bottom: var(--space-sm);
}

.state__title {
  font-weight: 700;
  font-size: 1.1rem;
  margin: 0;
}

.state__message {
  color: var(--color-text-muted);
  max-width: 45ch;
  margin: 0;
}
</style>
