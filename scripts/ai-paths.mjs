// Rutas del servidor de IA y de su entorno virtual de Python (Windows, macOS y Linux)
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const isWindows = process.platform === 'win32'

export const serverDir = join(root, 'server')
export const venvDir = join(serverDir, '.venv')
export const venvPython = isWindows ? join(venvDir, 'Scripts', 'python.exe') : join(venvDir, 'bin', 'python')
export const envFile = join(serverDir, '.env')
export const systemPython = isWindows ? 'python' : 'python3'

export const hasVenv = () => existsSync(venvPython)
export const hasEnvFile = () => existsSync(envFile)
