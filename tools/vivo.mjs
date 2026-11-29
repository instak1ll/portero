// Lanza la app de verdad con datos de prueba y recoge capturas.
import { spawn } from 'node:child_process'
import net from 'node:net'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const raiz = path.resolve(import.meta.dirname, '..')
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
const capturas = path.join(raiz, 'docs', 'pruebas')
const datos = path.join(os.tmpdir(), 'portero-prueba-datos')

if (!fs.existsSync(electron)) {
  console.error('No esta el binario de Electron. Ejecuta pnpm install primero.')
  process.exit(1)
}

fs.rmSync(capturas, { recursive: true, force: true })
fs.rmSync(datos, { recursive: true, force: true })
fs.mkdirSync(capturas, { recursive: true })

// Dos servidores de prueba para que la captura tenga puertos de verdad:
// uno solo en tu equipo (Vite) y otro en todas las interfaces (PostgreSQL).
const servidores = []
function escuchar(puerto, host) {
  return new Promise((resolver) => {
    const servidor = net.createServer((socket) => socket.end())
    servidor.once('error', () => resolver(false))
    servidor.listen(puerto, host, () => {
      servidores.push(servidor)
      resolver(true)
    })
  })
}
const hayVite = await escuchar(5173, '127.0.0.1')
const hayPostgres = await escuchar(5432, '0.0.0.0')
console.log(`Servidores de prueba: 5173=${hayVite ? 'si' : 'ocupado'}, 5432=${hayPostgres ? 'si' : 'ocupado'}`)

console.log('Lanzando Portero en modo prueba...')
// El harness corre con ELECTRON_RUN_AS_NODE=1: si se hereda, Electron arranca
// como Node y no como app. Se quita para el hijo.
const entorno = { ...process.env }
delete entorno.ELECTRON_RUN_AS_NODE
delete entorno.ELECTRON_NO_ATTACH_CONSOLE

const hijo = spawn(electron, [raiz], {
  cwd: raiz,
  env: {
    ...entorno,
    PORTERO_DATOS: datos,
    PORTERO_CAPTURA: capturas,
    PORTERO_DEBUG: '1'
  },
  stdio: 'inherit',
  windowsHide: false
})

const codigo = await new Promise((resolver) => {
  hijo.on('exit', (c) => resolver(c ?? 1))
  setTimeout(() => { try { hijo.kill() } catch { } resolver(2) }, 60000)
})

for (const servidor of servidores) {
  try { servidor.close() } catch { }
}

const informe = path.join(capturas, 'informe.json')
if (!fs.existsSync(informe)) {
  console.error('La app no dejo informe. Codigo de salida:', codigo)
  process.exit(1)
}

const datosInforme = JSON.parse(fs.readFileSync(informe, 'utf8'))
console.log(JSON.stringify(datosInforme, null, 2))
if (!datosInforme.ok) {
  console.error('La prueba en vivo encontro fallos.')
  process.exit(1)
}
console.log('Prueba en vivo correcta. Capturas en', capturas)
