<script setup>
import { computed, ref } from 'vue'
import { Star } from 'lucide-vue-next'

/**
 * Calificación con estrellas, reutilizable.
 *
 * @example Editable:     <StarRating v-model="rating" />
 * @example Solo lectura: <StarRating :model-value="4.5" readonly :size="16" />
 *
 * Accesible: en modo editable es un "slider" (flechas, Inicio/Fin);
 * en solo lectura se anuncia como "4.5 de 5 estrellas".
 */
const model = defineModel({ type: Number, default: 0 })

const props = defineProps({
  max: { type: Number, default: 5 },
  readonly: { type: Boolean, default: false },
  /** Permite medias estrellas (3.5) */
  allowHalf: { type: Boolean, default: true },
  size: { type: Number, default: 28 },
  label: { type: String, default: 'Calificación' },
})

const hoverValue = ref(null)
const step = computed(() => (props.allowHalf ? 0.5 : 1))
const displayValue = computed(() => hoverValue.value ?? model.value)

const formatValue = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1))
const valueText = computed(() => `${formatValue(model.value)} de ${props.max} estrellas`)

/** Porcentaje de relleno de la estrella número `i` (1..max) */
function fillOf(i) {
  if (displayValue.value >= i) return 100
  if (displayValue.value >= i - 0.5) return 50
  return 0
}

/** Mitad izquierda de la estrella = media estrella */
function valueFromPointer(event, i) {
  if (!props.allowHalf) return i
  const rect = event.currentTarget.getBoundingClientRect()
  return event.clientX - rect.left < rect.width / 2 ? i - 0.5 : i
}

function onPointerMove(event, i) {
  if (props.readonly) return
  hoverValue.value = valueFromPointer(event, i)
}

function onClick(event, i) {
  if (props.readonly) return
  const value = valueFromPointer(event, i)
  // Tocar el mismo valor otra vez borra la calificación
  model.value = value === model.value ? 0 : value
}

function onKeydown(event) {
  if (props.readonly) return
  const clamp = (v) => Math.min(props.max, Math.max(0, v))

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      model.value = clamp(model.value + step.value)
      break
    case 'ArrowLeft':
    case 'ArrowDown':
      model.value = clamp(model.value - step.value)
      break
    case 'Home':
      model.value = 0
      break
    case 'End':
      model.value = props.max
      break
    default:
      return
  }
  event.preventDefault()
}

const a11yAttrs = computed(() =>
  props.readonly
    ? { role: 'img', 'aria-label': valueText.value }
    : {
        role: 'slider',
        tabindex: 0,
        'aria-label': props.label,
        'aria-valuemin': 0,
        'aria-valuemax': props.max,
        'aria-valuenow': model.value,
        'aria-valuetext': valueText.value,
      },
)
</script>

<template>
  <div
    class="stars"
    :class="{ 'stars--readonly': readonly }"
    :style="{ '--star-size': `${size}px` }"
    v-bind="a11yAttrs"
    @keydown="onKeydown"
    @mouseleave="hoverValue = null"
  >
    <span
      v-for="i in max"
      :key="i"
      class="star"
      aria-hidden="true"
      @mousemove="onPointerMove($event, i)"
      @click="onClick($event, i)"
    >
      <Star class="star__empty" :size="size" />
      <span class="star__fill" :style="{ width: `${fillOf(i)}%` }">
        <Star :size="size" fill="currentColor" />
      </span>
    </span>
  </div>
</template>

<style scoped>
.stars {
  display: inline-flex;
  gap: calc(var(--star-size) * 0.1);
  border-radius: var(--radius-2);
  cursor: pointer;
  touch-action: manipulation;
}

.stars--readonly {
  cursor: default;
}

.star {
  position: relative;
  display: block;
  width: var(--star-size);
  height: var(--star-size);
  line-height: 0;
}

.star__empty {
  color: var(--color-border);
}

.star__fill {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
  color: var(--color-accent);
  /* El SVG conserva su tamaño aunque el contenedor se recorte a la mitad */
  white-space: nowrap;
}

.star__fill :deep(svg) {
  width: var(--star-size);
  max-width: none;
}

.stars:not(.stars--readonly) .star {
  transition: transform var(--transition-fast);
}

.stars:not(.stars--readonly) .star:hover {
  transform: scale(1.12);
}
</style>
