<script setup>
import { ref, useId } from 'vue'
import { Search, X } from 'lucide-vue-next'

const model = defineModel({ type: String, default: '' })
const inputId = useId()
const emit = defineEmits(['submit'])

const input = ref(null)

function clear() {
  model.value = ''
  emit('submit', '')
  input.value?.focus()
}
</script>

<template>
  <form class="search" role="search" @submit.prevent="emit('submit', model)">
    <label :for="inputId" class="visually-hidden">Buscar película por título</label>
    <Search class="search__icon" :size="20" aria-hidden="true" />
    <input
      :id="inputId"
      ref="input"
      v-model="model"
      class="search__input"
      type="search"
      placeholder="Buscar por título…"
      autocomplete="off"
      enterkeyhint="search"
    />
    <button v-if="model" type="button" class="search__clear" aria-label="Borrar búsqueda" @click="clear">
      <X :size="18" />
    </button>
  </form>
</template>

<style scoped>
.search {
  position: relative;
  display: flex;
  align-items: center;
}

.search__icon {
  position: absolute;
  left: var(--space-md);
  color: var(--color-text-muted);
  pointer-events: none;
}

.search__input {
  width: 100%;
  padding: var(--space-md) calc(var(--space-md) * 3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-round);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 1rem;
  transition: border-color var(--transition-fast);
}

.search__input::placeholder {
  color: var(--color-text-muted);
}

.search__input:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgb(245 197 24 / 0.25);
  border-color: var(--color-accent);
}

/* Se usa nuestro botón de borrar en lugar del nativo */
.search__input::-webkit-search-cancel-button {
  display: none;
}

.search__clear {
  position: absolute;
  right: var(--space-sm);
  display: grid;
  place-items: center;
  padding: var(--space-xs);
  border: none;
  border-radius: var(--radius-round);
  background: none;
  color: var(--color-text-muted);
}

.search__clear:hover {
  color: var(--color-text);
  background: var(--color-surface-2);
}
</style>
