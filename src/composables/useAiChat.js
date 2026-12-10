import { computed, watch, toValue, onScopeDispose } from 'vue'
import { useAiStore } from '@/stores/ai'
import { streamChat } from '@/services/ai'

/** Longest question accepted by the chat (the input uses it as maxlength too). */
export const MAX_QUESTION_LENGTH = 500

/**
 * Chat with the AI about a movie. Messages live in the ai store (per movie), so the
 * conversation survives leaving and returning to the detail page.
 *
 * @param {import('vue').MaybeRefOrGetter<number>} movieId
 * @param {{ onUpdate?: () => void }} [options]  Called whenever the messages change
 *   (new message, streamed chunk, end of a reply), e.g. to scroll the list down.
 */
export function useAiChat(movieId, { onUpdate } = {}) {
  const ai = useAiStore()
  let controller = null

  const messages = computed(() => ai.getMessages(toValue(movieId)))
  const isStreaming = computed(() => messages.value.some((m) => m.streaming))

  /** History sent to the AI: no failed or empty replies */
  function historyForApi() {
    return messages.value
      .filter((m) => !m.error && !m.streaming && m.content.trim())
      .map(({ role, content }) => ({ role, content }))
  }

  /** Streams the assistant answer into `reply` (a reactive message from the store). */
  async function ask(reply) {
    controller = new AbortController()
    const id = toValue(movieId)

    try {
      await streamChat(
        { movieId: id, messages: historyForApi() },
        {
          signal: controller.signal,
          onDelta: (chunk) => {
            reply.content += chunk
            onUpdate?.()
          },
        },
      )
    } catch (err) {
      if (err.name === 'AbortError') {
        // Stopped before any text arrived: drop the empty bubble
        if (!reply.content) ai.removeMessage(id, reply.id)
        return
      }
      if (err.kind === 'offline') ai.markOffline()
      reply.error = err.message ?? 'No se pudo obtener respuesta.'
    } finally {
      reply.streaming = false
      controller = null
      onUpdate?.()
    }
  }

  /**
   * Sends a question. Ignored if it is empty or a reply is still streaming.
   * @returns {boolean} whether the question was sent
   */
  function send(text) {
    const content = text.trim().slice(0, MAX_QUESTION_LENGTH)
    if (!content || isStreaming.value) return false

    const id = toValue(movieId)
    ai.addMessage(id, { role: 'user', content })
    const reply = ai.addMessage(id, { role: 'assistant', content: '', streaming: true })
    onUpdate?.()
    ask(reply)
    return true
  }

  /** Retries a failed reply */
  function retry(message) {
    const id = toValue(movieId)
    ai.removeMessage(id, message.id)
    const reply = ai.addMessage(id, { role: 'assistant', content: '', streaming: true })
    ask(reply)
  }

  function stop() {
    controller?.abort()
  }

  function clear() {
    stop()
    ai.clearConversation(toValue(movieId))
  }

  // Switching movies or leaving the detail page stops the reply in progress
  watch(
    () => toValue(movieId),
    () => {
      stop()
      onUpdate?.()
    },
  )
  onScopeDispose(stop)

  return { messages, isStreaming, send, retry, stop, clear }
}
