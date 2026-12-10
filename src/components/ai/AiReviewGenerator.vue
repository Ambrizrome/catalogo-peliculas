<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Sparkles, RotateCcw, Square, Copy } from 'lucide-vue-next'
import { useAiStore } from '@/stores/ai'
import { useToastStore } from '@/stores/toast'
import { streamReview } from '@/api/ai'
import { cleanAiText } from '@/utils/formatters'

const props = defineProps({
  movie: { type: Object, required: true },
})

const ai = useAiStore()
const toast = useToastStore()

const streaming = ref(false)
const error = ref(null)
const draft = ref('') // texto mientras llega el streaming
let controller = null

const savedReview = computed(() => ai.generatedReviews[props.movie.id] ?? '')
const text = computed(() => cleanAiText(streaming.value ? draft.value : savedReview.value))

// "Veredicto: 4.5/5 - ..." se separa para destacarlo
const parts = computed(() => {
  const match = text.value.match(/\n?\s*(Veredicto:.*)$/s)
  return match
    ? { body: text.value.slice(0, match.index).trim(), verdict: match[1].trim() }
    : { body: text.value, verdict: '' }
})

async function generate() {
  controller?.abort()
  controller = new AbortController()
  const movieId = props.movie.id

  streaming.value = true
  error.value = null
  draft.value = ''

  try {
    const full = await streamReview(
      { movieId },
      {
        signal: controller.signal,
        onDelta: (_chunk, fullText) => {
          draft.value = fullText
        },
      },
    )
    ai.saveGeneratedReview(movieId, full)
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

async function copy() {
  try {
    await navigator.clipboard.writeText(text.value)
    toast.show('Reseña copiada al portapapeles.')
  } catch {
    toast.show('No se pudo copiar.', { type: 'error' })
  }
}

watch(() => props.movie.id, () => {
  stop()
  error.value = null
})
onBeforeUnmount(stop)
</script>

<template>
  <div class="ai-review">
    <header class="ai-review__header">
      <h3 class="ai-review__title">
        <Sparkles :size="18" aria-hidden="true" /> Reseña generada por IA
      </h3>
    </header>

    <div class="ai-review__body" aria-live="polite">
      <!-- Sin generar -->
      <div v-if="!text && !streaming && !error" class="ai-review__intro">
        <p>¿Dudas si verla? Pide una reseña crítica breve, <strong>sin spoilers</strong>, con veredicto final.</p>
        <button type="button" class="btn btn--primary" @click="generate">
          <Sparkles :size="18" aria-hidden="true" /> Generar reseña sin spoilers
        </button>
      </div>

      <!-- Error -->
      <div v-else-if="error && !streaming" class="ai-review__error" role="alert">
        <p>{{ error }}</p>
        <button type="button" class="btn" @click="generate">
          <RotateCcw :size="16" aria-hidden="true" /> Reintentar
        </button>
      </div>

      <!-- Escribiendo o generada -->
      <template v-else>
        <p v-if="streaming && !text" class="ai-review__waiting">Escribiendo reseña…</p>
        <p class="ai-review__text">{{ parts.body }}<span v-if="streaming" class="ai-review__cursor" aria-hidden="true" /></p>
        <p v-if="parts.verdict" class="ai-review__verdict">{{ parts.verdict }}</p>

        <div class="ai-review__actions">
          <button v-if="streaming" type="button" class="btn" @click="stop">
            <Square :size="14" fill="currentColor" aria-hidden="true" /> Detener
          </button>
          <template v-else>
            <button type="button" class="btn" @click="generate">
              <RotateCcw :size="16" aria-hidden="true" /> Generar otra
            </button>
            <button type="button" class="btn" @click="copy">
              <Copy :size="16" aria-hidden="true" /> Copiar
            </button>
          </template>
        </div>
      </template>
    </div>

    <p class="ai-review__disclaimer">
      Generada con IA a partir de datos de TMDB. Puede contener imprecisiones.
    </p>
  </div>
</template>

<style scoped>
.ai-review {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 260px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}

.ai-review__header {
  padding: var(--space-sm) var(--space-md);
  border-bottom: 1px solid var(--color-border);
}

.ai-review__title {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin: 0;
  padding-block: 5px;
  font-family: var(--font-body);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: normal;
}

.ai-review__body {
  display: grid;
  align-content: start;
  gap: var(--space-md);
  padding: var(--space-md);
  overflow-y: auto;
  max-height: 440px;
}

.ai-review__intro p,
.ai-review__error p,
.ai-review__waiting {
  margin: 0;
  color: var(--color-text-muted);
}

.ai-review__intro,
.ai-review__error {
  display: grid;
  justify-items: start;
  gap: var(--space-md);
}

.ai-review__error p {
  color: var(--color-danger);
}

.ai-review__text {
  margin: 0;
  white-space: pre-line;
  line-height: 1.65;
}

.ai-review__cursor {
  display: inline-block;
  width: 0.5em;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: var(--color-accent);
  animation: blink 1s steps(2) infinite;
}

.ai-review__verdict {
  margin: 0;
  padding: var(--space-sm) var(--space-md);
  border-left: 3px solid var(--color-accent);
  border-radius: var(--radius-2);
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
  font-weight: 700;
}

.ai-review__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.ai-review__disclaimer {
  margin: 0;
  padding: var(--space-sm) var(--space-md);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.75rem;
}

@keyframes blink {
  to { visibility: hidden; }
}
</style>
