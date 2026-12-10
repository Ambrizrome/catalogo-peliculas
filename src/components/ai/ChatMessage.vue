<script setup>
import { computed } from 'vue'
import { Bot, User, RotateCcw } from 'lucide-vue-next'
import { cleanAiText } from '@/utils/formatters'

const props = defineProps({
  /** { role, content, streaming?, error? } */
  message: { type: Object, required: true },
})

defineEmits(['retry'])

const isUser = computed(() => props.message.role === 'user')
const text = computed(() => (isUser.value ? props.message.content : cleanAiText(props.message.content)))
</script>

<template>
  <li class="msg" :class="isUser ? 'msg--user' : 'msg--bot'">
    <span class="msg__avatar" aria-hidden="true">
      <User v-if="isUser" :size="16" />
      <Bot v-else :size="16" />
    </span>

    <div class="msg__bubble">
      <span class="visually-hidden">{{ isUser ? 'Tú:' : 'CineBot:' }}</span>

      <p v-if="message.error" class="msg__error">
        {{ message.error }}
        <button type="button" class="msg__retry" @click="$emit('retry')">
          <RotateCcw :size="14" aria-hidden="true" /> Reintentar
        </button>
      </p>
      <p v-else-if="message.streaming && !text" class="msg__typing" aria-label="CineBot está escribiendo">
        <span /><span /><span />
      </p>
      <p v-else class="msg__text">{{ text }}<span v-if="message.streaming" class="msg__cursor" aria-hidden="true" /></p>
    </div>
  </li>
</template>

<style scoped>
.msg {
  display: flex;
  align-items: flex-start;
  gap: var(--space-sm);
  max-width: 92%;
}

.msg--user {
  flex-direction: row-reverse;
  align-self: flex-end;
}

.msg__avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-round);
  background: var(--color-surface-2);
  color: var(--color-text-muted);
}

.msg--bot .msg__avatar {
  background: var(--color-accent);
  color: var(--color-accent-contrast);
}

.msg__bubble {
  min-width: 0;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-3);
  background: var(--color-surface-2);
}

.msg--user .msg__bubble {
  background: color-mix(in srgb, var(--color-accent) 18%, var(--color-surface));
}

.msg__text,
.msg__error,
.msg__typing {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 0.95rem;
}

.msg__error {
  color: var(--color-danger);
}

.msg__retry {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: var(--space-sm);
  padding: 0;
  border: none;
  background: none;
  color: var(--color-text);
  text-decoration: underline;
  font-size: 0.85rem;
}

.msg__cursor {
  display: inline-block;
  width: 0.5em;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: var(--color-accent);
  animation: blink 1s steps(2) infinite;
}

.msg__typing {
  display: flex;
  gap: 4px;
  padding-block: 6px;
}

.msg__typing span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-text-muted);
  animation: bounce 1.2s infinite ease-in-out;
}

.msg__typing span:nth-child(2) { animation-delay: 0.15s; }
.msg__typing span:nth-child(3) { animation-delay: 0.3s; }

@keyframes blink {
  to { visibility: hidden; }
}

@keyframes bounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-4px); opacity: 1; }
}
</style>
