/*
 * Cliente del servidor de IA (server/, FastAPI + DeepSeek).
 * Las respuestas llegan en streaming como NDJSON: un objeto JSON por línea.
 */

const BASE_URL = (import.meta.env.VITE_AI_API_URL || '').replace(/\/$/, '')

const OFFLINE_MESSAGE = 'El asistente de IA no está disponible. ¿Está encendido el servidor?'

export class AiError extends Error {
  /** @param {'offline'|'unconfigured'|'http'|'stream'} kind */
  constructor(message, kind = 'http') {
    super(message)
    this.name = 'AiError'
    this.kind = kind
  }
}

/**
 * Consulta /api/health.
 * @returns {Promise<{ available: boolean, configured: boolean }>}
 */
export async function checkHealth() {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return { available: false, configured: false }
    const data = await res.json()
    return { available: data.status === 'ok', configured: Boolean(data.ai_configured) }
  } catch {
    return { available: false, configured: false }
  }
}

async function errorFromResponse(res) {
  const isJson = res.headers.get('content-type')?.includes('application/json')
  // Si el servidor está apagado, el proxy de Vite responde 5xx sin JSON
  if (!isJson) return new AiError(OFFLINE_MESSAGE, 'offline')

  let message = 'El asistente no pudo responder.'
  try {
    const data = await res.json()
    if (typeof data.detail === 'string') message = data.detail
  } catch {
    /* se usa el mensaje genérico */
  }
  return new AiError(message, res.status === 503 ? 'unconfigured' : 'http')
}

/**
 * Envía un POST y va entregando el texto conforme llega.
 * @param {string} path
 * @param {object} body
 * @param {{ signal?: AbortSignal, onDelta?: (chunk: string, fullText: string) => void }} options
 * @returns {Promise<string>} el texto completo
 */
async function streamText(path, body, { signal, onDelta } = {}) {
  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new AiError(OFFLINE_MESSAGE, 'offline')
  }

  if (!res.ok) throw await errorFromResponse(res)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  const handleLine = (line) => {
    if (!line.trim()) return
    const event = JSON.parse(line)
    if (event.type === 'delta') {
      fullText += event.text
      onDelta?.(event.text, fullText)
    } else if (event.type === 'error') {
      throw new AiError(event.message, 'stream')
    }
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    let newline
    while ((newline = buffer.indexOf('\n')) >= 0) {
      handleLine(buffer.slice(0, newline))
      buffer = buffer.slice(newline + 1)
    }
  }
  handleLine(buffer)

  return fullText
}

/**
 * @param {{ movieId: number, messages: Array<{ role: 'user'|'assistant', content: string }> }} params
 */
export function streamChat({ movieId, messages }, options) {
  return streamText('/api/ai/chat', { movie_id: movieId, messages }, options)
}

export function streamReview({ movieId }, options) {
  return streamText('/api/ai/review', { movie_id: movieId }, options)
}
