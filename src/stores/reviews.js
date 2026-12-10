import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { loadJSON, saveJSON, onStorageChange, toMovieSnapshot } from '@/utils/storage'

const STORAGE_KEY = 'cinecatalogo:reviews:v1'
export const MAX_COMMENT_LENGTH = 1000

function readStorage() {
  const stored = loadJSON(STORAGE_KEY, {})
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {}
}

/**
 * Reseñas propias: { [movieId]: { rating, comment, createdAt, updatedAt, movie } }
 * Se guarda una copia de la película para listar las reseñas sin pedir datos a TMDB.
 */
export const useReviewsStore = defineStore('reviews', () => {
  const reviews = ref(readStorage())

  watch(reviews, () => saveJSON(STORAGE_KEY, reviews.value), { deep: true })
  onStorageChange(STORAGE_KEY, () => {
    reviews.value = readStorage()
  })

  const getReview = (movieId) => reviews.value[movieId] ?? null

  /** Todas las reseñas, de la más reciente a la más antigua */
  const allReviews = computed(() =>
    Object.values(reviews.value).sort((a, b) => b.updatedAt - a.updatedAt),
  )

  function saveReview(movie, { rating, comment }) {
    const now = Date.now()
    const previous = reviews.value[movie.id]
    reviews.value = {
      ...reviews.value,
      [movie.id]: {
        rating,
        comment: comment.trim().slice(0, MAX_COMMENT_LENGTH),
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
        movie: toMovieSnapshot(movie),
      },
    }
  }

  function removeReview(movieId) {
    const { [movieId]: _removed, ...rest } = reviews.value
    reviews.value = rest
  }

  return {
    reviews,
    allReviews,
    count: computed(() => allReviews.value.length),
    getReview,
    saveReview,
    removeReview,
  }
})
