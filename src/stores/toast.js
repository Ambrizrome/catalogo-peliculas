import { defineStore } from 'pinia'
import { ref } from 'vue'

/** Avisos breves ("Agregada a Por ver"). Los muestra <ToastHost> en App.vue. */
export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])
  let nextId = 1

  function dismiss(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  /** @param {'info'|'success'|'error'} [type] */
  function show(message, { type = 'success', duration = 2500 } = {}) {
    const id = nextId++
    toasts.value = [...toasts.value.slice(-2), { id, message, type }] // máximo 3 a la vez
    setTimeout(() => dismiss(id), duration)
  }

  return { toasts, show, dismiss }
})
