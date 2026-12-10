import { ref, shallowRef, computed, watch } from 'vue'
import { useDebouncedRef } from './useDebounce'
import { SORT_OPTIONS } from '@/utils/constants'

const VALID_SORTS = SORT_OPTIONS.map((o) => o.value)
const SEARCH_DEBOUNCE_MS = 400

/**
 * Search filters synced with the URL: /search?q=batman&genre=28&sort=vote_average.desc
 * The URL is the single source of truth, so links can be shared and the back button
 * restores the search.
 *
 * @param {import('vue-router').RouteLocationNormalizedLoaded} route  from useRoute()
 * @param {import('vue-router').Router} router                        from useRouter()
 * @param {{ routeName?: string }} [options]
 */
export function useSearchFilters(route, router, { routeName = 'search' } = {}) {
  const readFromUrl = () => ({
    query: String(route.query.q ?? '').trim(),
    genre: Number(route.query.genre) || null,
    sort: VALID_SORTS.includes(route.query.sort) ? route.query.sort : '',
  })

  /*
   * Current filters. They only follow the URL while the search route is active:
   * with <KeepAlive> the view stays alive on other routes (e.g. the movie detail),
   * and there it must keep its last filters instead of reacting to the new URL.
   */
  const filters = shallowRef(readFromUrl())
  watch(
    () => route.query,
    () => {
      if (route.name === routeName) filters.value = readFromUrl()
    },
  )

  /** Merges `patch` into the URL query, dropping empty values. */
  function updateQuery(patch) {
    // A pending (debounced) search must not pull you out of the detail page
    if (route.name !== routeName) return
    const query = { ...route.query, ...patch }
    for (const key of Object.keys(query)) {
      if (query[key] === '' || query[key] == null) delete query[key]
    }
    router.replace({ name: routeName, query })
  }

  /* ---------- Search text (debounced while typing) ---------- */

  const searchText = ref(filters.value.query)
  const debouncedText = useDebouncedRef(searchText, SEARCH_DEBOUNCE_MS)

  watch(debouncedText, (text) => updateQuery({ q: text.trim() }))

  // When the URL changes from outside (back/forward), update the input
  watch(
    () => filters.value.query,
    (q) => {
      if (q !== searchText.value.trim()) searchText.value = q
    },
  )

  /** Immediate search (Enter or the clear button), skipping the debounce wait. */
  function submitSearch(text) {
    updateQuery({ q: text.trim() })
  }

  /* ---------- Genre and sort (v-model friendly) ---------- */

  const genre = computed({
    get: () => filters.value.genre,
    set: (value) => updateQuery({ genre: value }),
  })

  const sort = computed({
    get: () => filters.value.sort,
    set: (value) => updateQuery({ sort: value }),
  })

  function clearAll() {
    searchText.value = ''
    router.replace({ name: routeName })
  }

  return { filters, searchText, genre, sort, submitSearch, clearAll }
}
