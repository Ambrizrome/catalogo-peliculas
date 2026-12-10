import { ref, computed, watch, toValue, onScopeDispose } from 'vue'
import { useAiStore } from '@/stores/ai'
import { streamReview } from '@/services/ai'

/**
 * Spoiler-free AI review of a movie, streamed from the AI server.
 * The finished review is kept in the ai store, so it survives leaving the page.
 *
 * @param {import('vue').MaybeRefOrGetter<number>} movieId
 */
export function useAiReview(movieId) {
  const ai = useAiStore()

  const streaming = ref(false)
  const error = ref(null)
  const draft = ref('') // text received so far while streaming
  let controller = null

  const savedReview = computed(() => ai.generatedReviews[toValue(movieId)] ?? '')

  /** Raw text to show: the draft while streaming, otherwise the saved review. */
  const text = computed(() => (streaming.value ? draft.value : savedReview.value))

  async function generate() {
    controller?.abort()
    controller = new AbortController()
    const id = toValue(movieId)

    streaming.value = true
    error.value = null
    draft.value = ''

    try {
      const full = await streamReview(
        { movieId: id },
        {
          signal: controller.signal,
          onDelta: (_chunk, fullText) => {
            draft.value = fullText
          },
        },
      )
      ai.saveGeneratedReview(id, full)
    } catch (err) {
      if (err.name === 'AbortError') return
      if (err.kind === 'offline') ai.markOffline()
      error.value = err.message ?? 'No se pudo generar la reseña.'
    } finally {
      streaming.value = false
      controller = null
    }
  }

  function stop() {
    controller?.abort()
  }

  // Switching movies (e.g. opening a similar one) cancels the review in progress
  watch(
    () => toValue(movieId),
    () => {
      stop()
      error.value = null
    },
  )
  onScopeDispose(stop)

  return { text, streaming, error, generate, stop }
}
