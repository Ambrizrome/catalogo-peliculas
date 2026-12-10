import axios from 'axios'

const token = import.meta.env.VITE_TMDB_TOKEN

if (!token) {
  console.warn('[TMDB] Falta VITE_TMDB_TOKEN en .env: las peticiones fallarán.')
}

// Cliente único para TMDB: token, idioma y región por defecto
export const tmdb = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  },
  params: {
    language: import.meta.env.VITE_TMDB_LANG || 'es-MX',
    region: import.meta.env.VITE_TMDB_REGION || 'MX',
  },
})

/** Traduce un error de Axios a un mensaje entendible para el usuario. */
function toUserMessage(error) {
  if (error.code === 'ECONNABORTED') return 'La solicitud tardó demasiado. Intenta de nuevo.'
  if (!error.response) return 'No hay conexión con el servidor de películas. Revisa tu internet.'

  switch (error.response.status) {
    case 401:
      return 'El token de TMDB no es válido. Revisa VITE_TMDB_TOKEN en .env.'
    case 404:
      return 'No encontramos lo que buscas.'
    case 429:
      return 'Demasiadas solicitudes. Espera unos segundos e intenta de nuevo.'
    default:
      return 'Ocurrió un error al cargar los datos. Intenta de nuevo.'
  }
}

tmdb.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isCancel(error)) {
      error.userMessage = toUserMessage(error)
    }
    return Promise.reject(error)
  },
)
