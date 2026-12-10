<script setup>
import { computed, nextTick, ref, useId } from 'vue'
import { Send, Square, Trash2, MessageCircle } from 'lucide-vue-next'
import ChatMessage from './ChatMessage.vue'
import { useAiChat, MAX_QUESTION_LENGTH as MAX_LENGTH } from '@/composables/useAiChat'

const props = defineProps({
  movie: { type: Object, required: true },
})

const input = ref('')
const listEl = ref(null)
const inputEl = ref(null)
const inputId = useId()

const chat = useAiChat(() => props.movie.id, { onUpdate: scrollToBottom })
const { messages, isStreaming, retry, stop } = chat

const canSend = computed(() => input.value.trim().length > 0 && !isStreaming.value)

const suggestions = computed(() => [
  `¿De qué trata ${props.movie.title}, sin spoilers?`,
  '¿Es apta para ver en familia?',
  '¿Qué películas parecidas me recomiendas?',
  '¿Qué destaca de su dirección y actuaciones?',
])

function scrollToBottom() {
  nextTick(() => {
    if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
  })
}

/** Sends the typed question (or a suggestion) and empties the input */
function send(text = input.value) {
  if (chat.send(text)) input.value = ''
}

function clear() {
  chat.clear()
  inputEl.value?.focus()
}

/** Enter envía; Shift+Enter hace salto de línea */
function onKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    send()
  }
}

scrollToBottom()
</script>

<template>
  <div class="chat">
    <header class="chat__header">
      <h3 class="chat__title">
        <MessageCircle :size="18" aria-hidden="true" /> Pregúntale a CineBot
      </h3>
      <button
        v-if="messages.length"
        type="button"
        class="chat__clear"
        title="Nueva conversación"
        aria-label="Borrar conversación"
        @click="clear"
      >
        <Trash2 :size="16" />
      </button>
    </header>

    <ol ref="listEl" class="chat__messages" aria-live="polite" aria-label="Conversación con CineBot">
      <li v-if="!messages.length" class="chat__welcome">
        <p>
          Hola, soy CineBot. Pregúntame lo que quieras sobre <strong>{{ movie.title }}</strong>:
          de qué trata, para quién es, curiosidades del reparto… Todo <strong>sin spoilers</strong>.
        </p>
        <div class="chat__suggestions">
          <button v-for="s in suggestions" :key="s" type="button" class="chat__suggestion" @click="send(s)">
            {{ s }}
          </button>
        </div>
      </li>
      <ChatMessage v-for="m in messages" :key="m.id" :message="m" @retry="retry(m)" />
    </ol>

    <form class="chat__form" @submit.prevent="send()">
      <label :for="inputId" class="visually-hidden">Escribe tu pregunta</label>
      <textarea
        :id="inputId"
        ref="inputEl"
        v-model="input"
        class="chat__input"
        rows="1"
        :maxlength="MAX_LENGTH"
        placeholder="Escribe tu pregunta…"
        @keydown="onKeydown"
      />
      <button v-if="isStreaming" type="button" class="chat__send chat__send--stop" aria-label="Detener respuesta" @click="stop">
        <Square :size="16" fill="currentColor" />
      </button>
      <button v-else type="submit" class="chat__send" :disabled="!canSend" aria-label="Enviar pregunta">
        <Send :size="18" />
      </button>
    </form>
  </div>
</template>

<style scoped>
.chat {
  display: grid;
  grid-template-rows: auto 1fr auto;
  /* En móvil no pasa de ~70% de la pantalla para que el campo de texto siga a la vista */
  height: min(520px, 70svh);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}

.chat__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-sm) var(--space-md);
  border-bottom: 1px solid var(--color-border);
}

.chat__title {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin: 0;
  font-family: var(--font-body);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: normal;
}

.chat__clear {
  display: grid;
  place-items: center;
  padding: var(--space-xs);
  border: none;
  border-radius: var(--radius-2);
  background: none;
  color: var(--color-text-muted);
}

.chat__clear:hover {
  color: var(--color-danger);
}

.chat__messages {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  margin: 0;
  padding: var(--space-md);
  list-style: none;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.chat__welcome p {
  margin: 0 0 var(--space-md);
  color: var(--color-text-muted);
}

.chat__suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.chat__suggestion {
  padding: var(--space-xs) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-round);
  background: var(--color-surface-2);
  color: var(--color-text);
  font-size: 0.85rem;
  text-align: left;
}

.chat__suggestion:hover {
  border-color: var(--color-accent);
}

.chat__form {
  display: flex;
  align-items: flex-end;
  gap: var(--space-sm);
  padding: var(--space-sm);
  border-top: 1px solid var(--color-border);
}

.chat__input {
  flex: 1;
  max-height: 120px;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-3);
  background: var(--color-bg);
  color: var(--color-text);
  font: inherit;
  resize: none;
  field-sizing: content; /* crece con el texto en navegadores que lo soportan */
}

.chat__input:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgb(245 197 24 / 0.25);
  border-color: var(--color-accent);
}

.chat__send {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 42px;
  height: 42px;
  border: none;
  border-radius: var(--radius-round);
  background: var(--color-accent);
  color: var(--color-accent-contrast);
}

.chat__send:disabled {
  opacity: 0.4;
  cursor: default;
}

.chat__send--stop {
  background: var(--color-surface-2);
  color: var(--color-text);
}
</style>
