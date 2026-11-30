// Starts Portero with the variables the harness leaves behind removed.
// Without this, Electron runs as Node and the app does not open.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const raiz = path.resolve(import.meta.dirname, '..')
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')

if (!fs.existsSync(electron)) {
  console.error('Electron binary not found. Run pnpm install first.')
  process.exit(1)
}

const environment = { ...process.env }
delete environment.ELECTRON_RUN_AS_NODE
delete environment.ELECTRON_NO_ATTACH_CONSOLE

const child = spawn(electron, [raiz], { cwd: raiz, env: environment, stdio: 'inherit' })
child.on('exit', (code) => process.exit(code ?? 0))
