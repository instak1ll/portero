// Arranca Portero limpiando las variables que el harness deja puestas.
// Sin esto, Electron arranca como Node y la app no abre.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const raiz = path.resolve(import.meta.dirname, '..')
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')

if (!fs.existsSync(electron)) {
  console.error('No esta el binario de Electron. Ejecuta pnpm install primero.')
  process.exit(1)
}

const entorno = { ...process.env }
delete entorno.ELECTRON_RUN_AS_NODE
delete entorno.ELECTRON_NO_ATTACH_CONSOLE

const hijo = spawn(electron, [raiz], { cwd: raiz, env: entorno, stdio: 'inherit' })
hijo.on('exit', (codigo) => process.exit(codigo ?? 0))
