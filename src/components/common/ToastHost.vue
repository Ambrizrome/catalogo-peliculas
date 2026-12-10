<script setup>
import { storeToRefs } from 'pinia'
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()
const { toasts } = storeToRefs(toastStore)
const icons = { success: CircleCheck, info: Info, error: TriangleAlert }
</script>

<template>
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="`toast--${t.type}`">
        <component :is="icons[t.type]" :size="18" aria-hidden="true" />
        <span class="toast__msg">{{ t.message }}</span>
        <button type="button" class="toast__close" aria-label="Cerrar aviso" @click="toastStore.dismiss(t.id)">
          <X :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  left: 50%;
  bottom: var(--space-lg);
  z-index: 60;
  display: grid;
  gap: var(--space-sm);
  width: min(420px, calc(100vw - 2 * var(--space-md)));
  transform: translateX(-50%);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-left: 4px solid var(--color-accent);
  border-radius: var(--radius-2);
  background: var(--color-surface-2);
  box-shadow: var(--shadow-4);
  pointer-events: auto;
}

.toast--success { border-left-color: var(--color-success); }
.toast--error { border-left-color: var(--color-danger); }

.toast__msg {
  flex: 1;
  font-size: 0.9rem;
}

.toast__close {
  display: grid;
  place-items: center;
  padding: 2px;
  border: none;
  background: none;
  color: var(--color-text-muted);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 200ms, transform 200ms;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
