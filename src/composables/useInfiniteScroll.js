import { ref, watch, onMounted, onBeforeUnmount, toValue } from 'vue'

/**
 * Llama a `onLoadMore` cuando el elemento `target` (un "sentinel" al final de la lista)
 * entra en pantalla y `canLoad` es verdadero.
 *
 * Si después de cargar el sentinel SIGUE visible (pocos resultados o pantalla alta),
 * vuelve a cargar automáticamente: IntersectionObserver por sí solo no avisaría.
 *
 * @param {import('vue').Ref<HTMLElement|null>} target
 * @param {() => any} onLoadMore
 * @param {object} [options]
 * @param {import('vue').MaybeRefOrGetter<boolean>} [options.canLoad=true]
 * @param {string} [options.rootMargin='600px']  Empieza a cargar antes de llegar al final.
 */
export function useInfiniteScroll(target, onLoadMore, { canLoad = true, rootMargin = '600px' } = {}) {
  const isVisible = ref(false)
  let observer = null

  onMounted(() => {
    observer = new IntersectionObserver(
      ([entry]) => {
        isVisible.value = entry.isIntersecting
      },
      { rootMargin },
    )
    if (target.value) observer.observe(target.value)
  })

  // El sentinel puede aparecer o desaparecer con v-if: se observa el elemento actual
  watch(
    target,
    (el, oldEl) => {
      if (!observer) return
      if (oldEl) observer.unobserve(oldEl)
      if (el) observer.observe(el)
      else isVisible.value = false
    },
    { flush: 'post' },
  )

  watch(
    () => isVisible.value && toValue(canLoad),
    (shouldLoad) => {
      if (shouldLoad) onLoadMore()
    },
  )

  onBeforeUnmount(() => observer?.disconnect())

  return { isVisible }
}
