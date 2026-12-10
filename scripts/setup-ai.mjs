// npm run setup:ai -> crea server/.venv e instala las dependencias de Python (solo la primera vez)
import { spawnSync } from 'node:child_process'
import { copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { serverDir, venvDir, venvPython, systemPython, hasVenv, hasEnvFile } from './ai-paths.mjs'

function run(cmd, args) {
  console.log(`> ${cmd} ${args.join(' ')}`)
  const result = spawnSync(cmd, args, { cwd: serverDir, stdio: 'inherit' })
  if (result.error || result.status !== 0) {
    console.error(`\n✘ Falló: ${cmd} ${args.join(' ')}`)
    if (result.error?.code === 'ENOENT') {
      console.error(`  No se encontró "${cmd}". Instala Python 3.10+ y vuelve a intentar.`)
    }
    process.exit(1)
  }
}

if (!hasVenv()) {
  run(systemPython, ['-m', 'venv', venvDir])
} else {
  console.log('✔ El entorno virtual ya existe (server/.venv)')
}

run(venvPython, ['-m', 'pip', 'install', '--disable-pip-version-check', '-q', '-r', 'requirements.txt'])

if (!hasEnvFile()) {
  copyFileSync(join(serverDir, '.env.example'), join(serverDir, '.env'))
  console.log('ℹ Se creó server/.env: pega ahí DEEPSEEK_API_KEY y TMDB_TOKEN.')
}

console.log('\n✔ Servidor de IA listo. Ejecuta "npm run dev" para iniciar todo.')
