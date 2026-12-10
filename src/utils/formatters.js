import { TMDB_IMAGE_BASE } from './constants.js'

/**
 * URL completa de una imagen de TMDB, o null si no hay imagen.
 * Tamaños útiles: posters w185/w342/w500, fondos w780/w1280, perfiles w185.
 */
export function imageUrl(path, size = 'w342') {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null
}

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC', // las fechas de TMDB son "YYYY-MM-DD" sin zona horaria
})

/** "2024-03-01" -> "1 de marzo de 2024" */
export function formatDate(isoDate) {
  if (!isoDate) return 'Fecha por confirmar'
  return dateFormatter.format(new Date(isoDate))
}

/** "2024-03-01" -> "2024" */
export function formatYear(isoDate) {
  return isoDate ? isoDate.slice(0, 4) : '—'
}

/** 139 -> "2 h 19 min" */
export function formatRuntime(minutes) {
  if (!minutes) return 'Duración no disponible'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h} h ${m} min` : `${m} min`
}

/** 7.456 -> "7.5"; sin votos -> "—" */
export function formatRating(voteAverage) {
  return voteAverage ? voteAverage.toFixed(1) : '—'
}

/**
 * Limpia restos de Markdown que la IA a veces usa aunque se le pida texto plano
 * (**negritas**, # títulos). El texto se muestra como texto, nunca como HTML.
 */
export function cleanAiText(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
}
