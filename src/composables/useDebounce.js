import { ref, watch, onScopeDispose } from 'vue'

/**
 * Devuelve una copia de `source` que solo se actualiza cuando deja de cambiar durante `delay` ms.
 * Útil para no pedir resultados en cada tecla.
 *
 * @example
 * const text = ref('')
 * const debounced = useDebouncedRef(text, 400)
 */
export function useDebouncedRef(source, delay = 400) {
  const debounced = ref(source.value)
  let timer = null

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onScopeDispose(() => clearTimeout(timer))

  return debounced
}
