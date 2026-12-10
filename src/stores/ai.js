import { defineStore } from 'pinia'
import { ref } from 'vue'
import { checkHealth } from '@/api/ai'

/*
 * Estado del asistente de IA:
 * - si el servidor está disponible (el contenedor puede estar apagado);
 * - conversaciones y reseñas generadas por película, en memoria durante la sesión
 *   (si sales del detalle y vuelves, siguen ahí; al recargar la página se borran).
 */
export const useAiStore = defineStore('ai', () => {
  /** 'unknown' | 'checking' | 'online' | 'offline' | 'unconfigured' */
  const status = ref('unknown')
  let pendingCheck = null

  async function checkStatus({ force = false } = {}) {
    if (!force && status.value === 'online') return
    if (pendingCheck) return pendingCheck

    status.value = 'checking'
    pendingCheck = checkHealth()
      .then(({ available, configured }) => {
        status.value = !available ? 'offline' : configured ? 'online' : 'unconfigured'
      })
      .finally(() => {
        pendingCheck = null
      })
    return pendingCheck
  }

  /** El servidor dejó de responder a mitad del uso */
  function markOffline() {
    status.value = 'offline'
  }

  /* ---------- Conversaciones: { [movieId]: Message[] } ---------- */
  // Message = { id, role: 'user'|'assistant', content, streaming?, error? }

  const conversations = ref({})
  let nextId = 1

  function getMessages(movieId) {
    return conversations.value[movieId] ?? []
  }

  /** Agrega un mensaje y devuelve su versión reactiva (para ir escribiendo el streaming) */
  function addMessage(movieId, message) {
    if (!conversations.value[movieId]) conversations.value[movieId] = []
    // Se vuelve a leer desde el estado para obtener la versión reactiva (proxy), no el arreglo crudo
    const list = conversations.value[movieId]
    list.push({ id: nextId++, ...message })
    return list[list.length - 1]
  }

  function removeMessage(movieId, id) {
    const list = conversations.value[movieId]
    if (list) conversations.value[movieId] = list.filter((m) => m.id !== id)
  }

  function clearConversation(movieId) {
    delete conversations.value[movieId]
  }

  /* ---------- Reseñas generadas: { [movieId]: string } ---------- */

  const generatedReviews = ref({})

  return {
    status,
    checkStatus,
    markOffline,
    conversations,
    getMessages,
    addMessage,
    removeMessage,
    clearConversation,
    generatedReviews,
  }
})
