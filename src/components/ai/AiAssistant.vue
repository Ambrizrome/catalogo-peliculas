<script setup>
import { onMounted, useId } from 'vue'
import { storeToRefs } from 'pinia'
import { Bot, PlugZap, RotateCcw, ShieldCheck } from 'lucide-vue-next'
import { useAiStore } from '@/stores/ai'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import AiReviewGenerator from './AiReviewGenerator.vue'
import ChatPanel from './ChatPanel.vue'

/*
 * "Asistente IA" section of the detail page. Before showing the chat and the review
 * it checks whether the AI server (started with `npm run dev`) is running.
 */
defineProps({
  movie: { type: Object, required: true },
})

const ai = useAiStore()
const headingId = useId()
const { status } = storeToRefs(ai)

onMounted(() => ai.checkStatus())
</script>

<template>
  <section id="ai-assistant" class="assistant" :aria-labelledby="headingId">
    <header class="assistant__header">
      <h2 :id="headingId">Asistente IA</h2>
      <span class="assistant__badge">
        <ShieldCheck :size="14" aria-hidden="true" /> Sin spoilers
      </span>
    </header>

    <LoadingSpinner v-if="status === 'checking' || status === 'unknown'" label="Conectando con el asistente…" />

    <!-- Servidor apagado o sin configurar: la app sigue funcionando sin IA -->
    <div v-else-if="status !== 'online'" class="assistant__offline" role="status">
      <component :is="status === 'offline' ? PlugZap : Bot" :size="36" aria-hidden="true" />
      <div>
        <p class="assistant__offline-title">
          {{ status === 'offline' ? 'Asistente IA no disponible' : 'Asistente IA sin configurar' }}
        </p>
        <p class="assistant__offline-msg">
          {{
            status === 'offline'
              ? 'El servidor de IA está apagado. Inícialo con npm run dev e intenta de nuevo.'
              : 'Falta la API key de DeepSeek en server/.env.'
          }}
        </p>
      </div>
      <button type="button" class="btn" @click="ai.checkStatus({ force: true })">
        <RotateCcw :size="16" aria-hidden="true" /> Reintentar conexión
      </button>
    </div>

    <div v-else class="assistant__grid">
      <AiReviewGenerator :movie="movie" />
      <ChatPanel :movie="movie" />
    </div>
  </section>
</template>

<style scoped>
.assistant {
  display: grid;
  gap: var(--space-md);
  scroll-margin-top: calc(var(--header-height) + var(--space-md));
}

.assistant__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-md);
}

.assistant__header h2 {
  margin: 0;
}

.assistant__badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px var(--space-sm);
  border: 1px solid var(--color-success);
  border-radius: var(--radius-round);
  color: var(--color-success);
  font-size: 0.75rem;
  font-weight: 700;
}

.assistant__offline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-lg);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-card);
  color: var(--color-text-muted);
}

.assistant__offline > div {
  flex: 1;
  min-width: 200px;
}

.assistant__offline-title {
  margin: 0;
  color: var(--color-text);
  font-weight: 700;
}

.assistant__offline-msg {
  margin: 0;
}

.assistant__grid {
  display: grid;
  gap: var(--space-lg);
}

@media (min-width: 1024px) {
  .assistant__grid {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}
</style>
