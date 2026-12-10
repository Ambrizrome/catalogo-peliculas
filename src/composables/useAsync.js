import { ref, shallowRef, watch, onScopeDispose } from 'vue'
import axios from 'axios'

/**
 * Maneja carga, error y datos de una función asíncrona.
 *
 * @param {(signal: AbortSignal) => Promise<any>} fn  Recibe un AbortSignal para cancelar la petición.
 * @param {object}   [options]
 * @param {boolean}  [options.immediate=true]  Ejecutar al crear el composable.
 * @param {any}      [options.initialData=null]
 * @param {Function|import('vue').Ref} [options.watch]  Fuente reactiva; al cambiar, se vuelve a ejecutar.
 *
 * @example
 * const { data, loading, error, retry } = useAsync((signal) => getPopular({ signal }))
 */
export function useAsync(fn, { immediate = true, initialData = null, watch: source } = {}) {
  const data = shallowRef(initialData)
  const error = ref(null)
  /** Código HTTP del último error (p. ej. 404), o null */
  const errorStatus = ref(null)
  const loading = ref(false)

  let controller = null

  async function run() {
    // Cancela la petición anterior para que una respuesta vieja no pise a la nueva
    controller?.abort()
    const current = new AbortController()
    controller = current

    loading.value = true
    error.value = null
    errorStatus.value = null

    try {
      data.value = await fn(current.signal)
    } catch (err) {
      if (axios.isCancel(err) || err?.name === 'AbortError') return
      error.value = err?.userMessage ?? 'Ocurrió un error inesperado.'
      errorStatus.value = err?.response?.status ?? null
      if (import.meta.env.DEV) console.error(err)
    } finally {
      if (controller === current) loading.value = false
    }
  }

  if (source) watch(source, run, { immediate })
  else if (immediate) run()

  onScopeDispose(() => controller?.abort())

  return { data, error, errorStatus, loading, run, retry: run }
}
