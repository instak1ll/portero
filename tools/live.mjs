// Lanza la app de verdad con datos de prueba y recoge capturas.
import { spawn } from 'node:child_process'
import net from 'node:net'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const raiz = path.resolve(import.meta.dirname, '..')
// Por defecto se prueba Electron en crudo. Con PORTERO_EXE se prueba el binario
// empaquetado (release\win-unpacked\Portero.exe) o el instalado.
const empaquetado = process.env.PORTERO_EXE ? path.resolve(process.env.PORTERO_EXE) : null
const electron = empaquetado ?? path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
const capturas = path.join(raiz, 'docs', 'screenshots')
const datos = path.join(os.tmpdir(), 'portero-prueba-datos')

if (!fs.existsSync(electron)) {
  console.error(`No existe el ejecutable: ${electron}`)
  process.exit(1)
}

fs.rmSync(capturas, { recursive: true, force: true })
fs.rmSync(datos, { recursive: true, force: true })
fs.mkdirSync(capturas, { recursive: true })
fs.mkdirSync(datos, { recursive: true })
fs.writeFileSync(path.join(datos, 'settings.json'), JSON.stringify({
  idioma: 'en',
  tema: 'oscuro',
  widget: true
}, null, 2))

// Servidores de prueba para que la captura tenga puertos de verdad: tres
// servidores de desarrollo atados a este equipo (los que salen en Local) y uno
// expuesto en todas las interfaces (el que Local deja fuera a proposito).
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
const hayNext = await escuchar(3000, '127.0.0.1')
const hayAlt = await escuchar(8080, '127.0.0.1')
const hayPostgres = await escuchar(5432, '0.0.0.0')
console.log(`Test servers: 5173=${hayVite ? 'yes' : 'busy'}, 3000=${hayNext ? 'yes' : 'busy'}, 8080=${hayAlt ? 'yes' : 'busy'}, 5432=${hayPostgres ? 'yes' : 'busy'}`)

console.log('Launching Portero in test mode...')
// El harness corre con ELECTRON_RUN_AS_NODE=1: si se hereda, Electron arranca
// como Node y no como app. Se quita para el hijo.
const entorno = { ...process.env }
delete entorno.ELECTRON_RUN_AS_NODE
delete entorno.ELECTRON_NO_ATTACH_CONSOLE

const hijo = spawn(electron, empaquetado ? [] : [raiz], {
  cwd: empaquetado ? path.dirname(electron) : raiz,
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
  console.error('The app left no report. Exit code:', codigo)
  process.exit(1)
}

const datosInforme = JSON.parse(fs.readFileSync(informe, 'utf8'))
console.log(JSON.stringify(datosInforme, null, 2))
if (!datosInforme.ok) {
  console.error('The live test found failures.')
  process.exit(1)
}
console.log('Live test passed. Screenshots in', capturas)
