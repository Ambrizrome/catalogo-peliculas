/*
 * Utilidades para guardar datos en localStorage de forma segura.
 * localStorage puede fallar (modo privado, cuota llena, JSON corrupto): nunca debe romper la app.
 */

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch (err) {
    console.warn(`[storage] No se pudo leer "${key}":`, err)
    return fallback
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (err) {
    console.warn(`[storage] No se pudo guardar "${key}":`, err)
    return false
  }
}

/**
 * Llama a `onChange` cuando OTRA pestaña modifica la clave.
 * Así, si tienes la app abierta en dos pestañas, las listas se mantienen iguales.
 */
export function onStorageChange(key, onChange) {
  window.addEventListener('storage', (event) => {
    if (event.key === key) onChange()
  })
}

/**
 * Copia mínima de una película para guardarla: suficiente para pintar una tarjeta
 * sin volver a pedir datos a TMDB. Acepta tanto resultados de listas como el detalle.
 */
export function toMovieSnapshot(movie) {
  return {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path ?? null,
    release_date: movie.release_date ?? '',
    vote_average: movie.vote_average ?? 0,
    genre_ids: movie.genre_ids ?? movie.genres?.map((g) => g.id) ?? [],
  }
}
