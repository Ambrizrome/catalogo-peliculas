// Inicia el servidor de IA (FastAPI) con el Python de server/.venv.
// Si no está instalado, solo avisa: el frontend sigue funcionando sin IA.
import { spawn } from 'node:child_process'
import { serverDir, venvPython, hasVenv, hasEnvFile } from './ai-paths.mjs'

if (!hasVenv()) {
  console.log('⚠ Servidor de IA no instalado: el catálogo funciona, pero sin asistente.')
  console.log('  Para activarlo ejecuta una vez:  npm run setup:ai')
  process.exit(0)
}

if (!hasEnvFile()) {
  console.log('⚠ Falta server/.env (copia server/.env.example y pega tus claves).')
}

const port = process.env.AI_PORT || '8000'
const child = spawn(venvPython, ['-m', 'uvicorn', 'main:app', '--reload', '--port', port], {
  cwd: serverDir,
  stdio: 'inherit',
})

child.on('exit', (code) => {
  if (code) console.log(`⚠ El servidor de IA se detuvo (código ${code}). ¿Está ocupado el puerto ${port}?`)
  process.exit(0) // no tumba a Vite
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal))
}
