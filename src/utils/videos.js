/**
 * Elige el mejor video de YouTube para mostrar como tráiler.
 * Prioridad: tráiler > teaser, español > inglés > otros, oficial > no oficial.
 *
 * @param {Array<{ key: string, site: string, type: string, iso_639_1: string, official: boolean }>} videos
 * @returns {object|null}
 */
export function pickTrailer(videos = []) {
  const typeScore = { Trailer: 2, Teaser: 1 }
  const langScore = { es: 2, en: 1 }

  const score = (v) =>
    (typeScore[v.type] ?? 0) * 100 + (langScore[v.iso_639_1] ?? 0) * 10 + (v.official ? 1 : 0)

  const candidates = videos.filter((v) => v.site === 'YouTube' && typeScore[v.type])
  if (!candidates.length) return null

  return candidates.reduce((best, v) => (score(v) > score(best) ? v : best))
}
