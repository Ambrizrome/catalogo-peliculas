<script setup>
import { computed, onMounted, useId } from 'vue'
import { storeToRefs } from 'pinia'
import { useGenresStore } from '@/stores/genres'
import { SORT_OPTIONS } from '@/utils/constants'

const props = defineProps({
  /** Con texto de búsqueda se ofrece "Relevancia" (el orden de TMDB) */
  hasQuery: { type: Boolean, default: false },
})

const genre = defineModel('genre', { type: [Number, null], default: null })
const sort = defineModel('sort', { type: String, default: '' })

const ids = { genre: useId(), sort: useId() }

const genresStore = useGenresStore()
const { genres, loading: genresLoading } = storeToRefs(genresStore)
onMounted(genresStore.load)

const sortOptions = computed(() =>
  props.hasQuery ? [{ value: '', label: 'Relevancia' }, ...SORT_OPTIONS] : SORT_OPTIONS,
)

// Sin texto, "sin orden" equivale a popularidad
const sortValue = computed({
  get: () => sort.value || (props.hasQuery ? '' : 'popularity.desc'),
  set: (value) => {
    sort.value = value
  },
})
</script>

<template>
  <div class="filters">
    <div class="filters__field">
      <label :for="ids.genre">Género</label>
      <select
        :id="ids.genre"
        v-model="genre"
        class="filters__select"
        :disabled="genresLoading && !genres.length"
      >
        <option :value="null">Todos</option>
        <option v-for="g in genres" :key="g.id" :value="g.id">{{ g.name }}</option>
      </select>
    </div>

    <div class="filters__field">
      <label :for="ids.sort">Ordenar por</label>
      <select :id="ids.sort" v-model="sortValue" class="filters__select">
        <option v-for="opt in sortOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

@media (min-width: 768px) {
  .filters {
    display: flex;
  }

  .filters__field {
    min-width: 220px;
  }
}

.filters__field {
  display: grid;
  gap: var(--space-xs);
}

.filters__field label {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.filters__select {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2);
  background: var(--color-surface);
  color: var(--color-text);
}

.filters__select:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgb(245 197 24 / 0.25);
  border-color: var(--color-accent);
}
</style>
