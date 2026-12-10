<script setup>
import { ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

/*
 * Ventana con el tráiler de YouTube usando <dialog> nativo:
 * atrapa el foco, se cierra con Esc y es accesible sin librerías.
 */
const props = defineProps({
  open: { type: Boolean, default: false },
  videoKey: { type: String, default: '' },
  title: { type: String, default: 'Tráiler' },
})

const emit = defineEmits(['close'])
const dialog = ref(null)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen && !dialog.value?.open) dialog.value?.showModal()
    if (!isOpen && dialog.value?.open) dialog.value.close()
  },
)
</script>

<template>
  <dialog
    ref="dialog"
    class="trailer"
    :aria-label="`Tráiler de ${title}`"
    @close="emit('close')"
    @click.self="emit('close')"
  >
    <div class="trailer__body">
      <button type="button" class="trailer__close" aria-label="Cerrar tráiler" @click="emit('close')">
        <X :size="22" />
      </button>
      <div class="trailer__frame">
        <!-- El iframe solo existe mientras está abierto: al cerrar, el video se detiene -->
        <iframe
          v-if="open && videoKey"
          :src="`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`"
          :title="`Tráiler de ${title}`"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowfullscreen
        />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.trailer {
  width: min(960px, 94vw);
  max-width: none;
  padding: 0;
  border: none;
  background: transparent;
  overflow: visible;
}

.trailer::backdrop {
  background: rgb(0 0 0 / 0.85);
}

.trailer__body {
  position: relative;
}

.trailer__frame {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--radius-card);
  background: #000;
}

.trailer__frame iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.trailer__close {
  position: absolute;
  top: -44px;
  right: 0;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: var(--radius-round);
  background: var(--color-surface-2);
  color: var(--color-text);
}

.trailer__close:hover {
  background: var(--color-accent);
  color: var(--color-accent-contrast);
}
</style>
