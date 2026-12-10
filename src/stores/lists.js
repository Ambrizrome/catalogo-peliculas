import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { loadJSON, saveJSON, onStorageChange, toMovieSnapshot } from '@/utils/storage'

const STORAGE_KEY = 'cinecatalogo:lists:v1'

export const LIST_NAMES = {
  toWatch: 'Por ver',
  watched: 'Vistas',
}

function readStorage() {
  const stored = loadJSON(STORAGE_KEY, {})
  return {
    toWatch: Array.isArray(stored.toWatch) ? stored.toWatch : [],
    watched: Array.isArray(stored.watched) ? stored.watched : [],
  }
}

/**
 * Listas personales "Por ver" y "Vistas", guardadas en localStorage.
 * Una película está como máximo en UNA lista: agregarla a la otra equivale a moverla.
 */
export const useListsStore = defineStore('lists', () => {
  const initial = readStorage()
  const toWatch = ref(initial.toWatch)
  const watched = ref(initial.watched)

  watch([toWatch, watched], () => saveJSON(STORAGE_KEY, { toWatch: toWatch.value, watched: watched.value }), {
    deep: true,
  })

  onStorageChange(STORAGE_KEY, () => {
    const fresh = readStorage()
    toWatch.value = fresh.toWatch
    watched.value = fresh.watched
  })

  /** Mapa id -> 'toWatch' | 'watched' para consultar rápido el estado de una película */
  const statusMap = computed(() => {
    const map = new Map()
    toWatch.value.forEach((m) => map.set(m.id, 'toWatch'))
    watched.value.forEach((m) => map.set(m.id, 'watched'))
    return map
  })

  const statusOf = (id) => statusMap.value.get(id) ?? null

  function remove(id) {
    toWatch.value = toWatch.value.filter((m) => m.id !== id)
    watched.value = watched.value.filter((m) => m.id !== id)
  }

  /** Agrega (o mueve) una película a la lista indicada; queda al principio. */
  function add(movie, list) {
    remove(movie.id)
    const entry = { ...toMovieSnapshot(movie), addedAt: Date.now() }
    const target = list === 'watched' ? watched : toWatch
    target.value = [entry, ...target.value]
  }

  /**
   * Botón de alternar: si ya está en esa lista la quita; si no, la agrega o la mueve.
   * @returns {'added'|'moved'|'removed'}
   */
  function toggle(movie, list) {
    const current = statusOf(movie.id)
    if (current === list) {
      remove(movie.id)
      return 'removed'
    }
    add(movie, list)
    return current ? 'moved' : 'added'
  }

  return {
    toWatch,
    watched,
    toWatchCount: computed(() => toWatch.value.length),
    watchedCount: computed(() => watched.value.length),
    statusOf,
    add,
    remove,
    toggle,
  }
})
