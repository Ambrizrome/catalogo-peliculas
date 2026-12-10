import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getGenres } from '@/services/movies'

/** Géneros de TMDB: se piden una sola vez y se comparten en toda la app. */
export const useGenresStore = defineStore('genres', () => {
  const genres = ref([])
  const loading = ref(false)
  const error = ref(null)
  let pending = null

  /** Mapa id -> nombre, p. ej. 28 -> "Acción" */
  const nameById = computed(() => new Map(genres.value.map((g) => [g.id, g.name])))

  async function load() {
    if (genres.value.length) return
    if (pending) return pending // evita pedirlos dos veces si dos componentes llaman a la vez

    loading.value = true
    error.value = null
    pending = getGenres()
      .then((list) => {
        genres.value = list.sort((a, b) => a.name.localeCompare(b.name, 'es'))
      })
      .catch((err) => {
        error.value = err?.userMessage ?? 'No se pudieron cargar los géneros.'
      })
      .finally(() => {
        loading.value = false
        pending = null
      })
    return pending
  }

  return { genres, loading, error, nameById, load }
})
