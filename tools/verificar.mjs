// Comprobaciones sin arrancar la app: logica pura, archivos y cableado.
// Se ejecuta con `pnpm verificar` y no toca ningun dato del Creador.
import fs from 'node:fs'
import path from 'node:path'
import { partirDireccion, parsearNetstat, parsearTasklist, parsearDocker, alcanceDe, construirFilas, resumenDe } from '../electron/puertos.mjs'
import { sanearAjustes, aplicarCambios } from '../electron/config.mjs'
import { PUERTOS_COMUNES } from '../electron/asesor.mjs'

const raiz = path.resolve(import.meta.dirname, '..')
let correctas = 0
const fallos = []

function comprobar(nombre, condicion, detalle = '') {
  if (condicion) {
    correctas += 1
    return
  }
  fallos.push(detalle ? `${nombre} -> ${detalle}` : nombre)
}

function igual(nombre, obtenido, esperado) {
  const a = JSON.stringify(obtenido)
  const b = JSON.stringify(esperado)
  comprobar(nombre, a === b, `esperado ${b}, obtenido ${a}`)
}

// ---------- Direcciones ----------

igual('IPv4', partirDireccion('0.0.0.0:135'), { host: '0.0.0.0', puerto: 135 })
igual('IPv6', partirDireccion('[::1]:5173'), { host: '::1', puerto: 5173 })
igual('comodin', partirDireccion('*:*'), { host: '*', puerto: 0 })

// ---------- netstat ----------

const NETSTAT = `
Conexiones activas

  Proto  Direccion local        Direccion remota       Estado           PID
  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING        1200
  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING        4
  TCP    127.0.0.1:5173         0.0.0.0:0              ESCUCHANDO       22140
  TCP    192.168.1.5:5173       192.168.1.10:52144     ESTABLISHED      22140
  TCP    [::]:5432              [::]:0                 LISTENING        3300
  UDP    0.0.0.0:500            *:*                                    1234
  basura que no es una fila
`
const netstat = parsearNetstat(NETSTAT)
comprobar('netstat: 5 escuchas', netstat.escuchas.length === 5, `son ${netstat.escuchas.length}`)
comprobar('netstat: 1 conexion', netstat.conexiones.length === 1, `son ${netstat.conexiones.length}`)
comprobar('netstat: la escucha local es 5173', netstat.escuchas.some((f) => f.puerto === 5173 && f.pid === 22140))
comprobar('netstat: el estado traducido no rompe nada', netstat.escuchas.some((f) => f.puerto === 5173 && f.estado === 'ESCUCHANDO'))

// ---------- tasklist ----------

const TASKLIST = `"System Idle Process","0","Services","0","8 K"
"svchost.exe","1200","Services","0","12.345 K"
"node.exe","22140","Console","1","123.456 K"
"postgres.exe","3300","Console","1","45.000 K"
`
const procesos = parsearTasklist(TASKLIST)
comprobar('tasklist: 4 procesos', procesos.size === 4, `son ${procesos.size}`)
igual('tasklist: node', procesos.get(22140), { nombre: 'node.exe', sesion: 1, memoria: '123.456 K' })
igual('tasklist: sesion de svchost', procesos.get(1200).sesion, 0)

// ---------- docker ----------

const DOCKER = `{"Names":"db","Image":"postgres:16","Ports":"0.0.0.0:5432->5432/tcp, [::]:5432->5432/tcp","State":"running"}
{"Names":"web","Image":"nginx","Ports":"127.0.0.1:8080->80/tcp","State":"running"}
{"Names":"viejo","Image":"x","Ports":"0.0.0.0:9000->9000/tcp","State":"exited"}
`
const docker = parsearDocker(DOCKER)
comprobar('docker: 2 publicados', docker.size === 2, `son ${docker.size}`)
igual('docker: nombre del contenedor', docker.get(5432), { contenedor: 'db', imagen: 'postgres:16' })
comprobar('docker: el contenedor parado no cuenta', !docker.has(9000))

// ---------- alcance ----------

igual('alcance local', alcanceDe(['127.0.0.1', '::1']), 'local')
igual('alcance red', alcanceDe(['192.168.1.5']), 'red')
igual('alcance todas', alcanceDe(['127.0.0.1', '0.0.0.0']), 'todas')

// ---------- filas ----------

const escuchas = [
  { puerto: 5173, host: '127.0.0.1', pid: 22140 },
  { puerto: 5432, host: '0.0.0.0', pid: 3300 },
  { puerto: 135, host: '0.0.0.0', pid: 1200 },
  { puerto: 6379, host: '0.0.0.0', pid: 4400 }
]
const filas = construirFilas({
  escuchas,
  conexiones: [],
  procesos,
  docker,
  ajustes: { fijados: [9999], propios: [], verTodos: false, incluirConexiones: false },
  comunes: PUERTOS_COMUNES
})
const por = (puerto) => filas.find((f) => f.puerto === puerto)

comprobar('filas: hay catalogo, el fijado y el puerto del sistema', filas.length === PUERTOS_COMUNES.length + 2, `son ${filas.length}`)
igual('filas: 5173 en uso', por(5173)?.estado, 'ocupado')
igual('filas: 5173 solo en tu equipo', por(5173)?.alcance, 'local')
igual('filas: 5173 sin aviso', por(5173)?.riesgo, 'ok')
igual('filas: 5432 expuesto es riesgo alto', por(5432)?.riesgo, 'alto')
igual('filas: 5432 lleva contenedor', por(5432)?.docker?.contenedor, 'db')
igual('filas: 135 es del sistema', por(135)?.estado, 'sistema')
igual('filas: 6379 expuesto es alto', por(6379)?.riesgo, 'alto')
igual('filas: 9999 fijado y libre', [por(9999)?.estado, por(9999)?.fijado], ['libre', true])
igual('filas: resumen', resumenDe(filas).ocupados, 2)

// ---------- ajustes ----------

const saneado = sanearAjustes({ tema: 'neon', intervalo: 99, fijados: [0, 70000, 'x', 3000, 3000], widget: 'si' })
igual('ajustes: tema invalido cae a oscuro', saneado.tema, 'oscuro')
igual('ajustes: intervalo minimo', saneado.intervalo, 1000)
igual('ajustes: fijados limpios', saneado.fijados, [3000])
igual('ajustes: widget solo se apaga con false', saneado.widget, true)
igual('ajustes: sin lista usa los fijados por defecto', sanearAjustes({}).fijados, [3000, 5173, 8080, 5432, 27017])

const conFijados = aplicarCambios(saneado, { tema: 'claro' })
igual('ajustes: un cambio parcial conserva los fijados', conFijados.fijados, [3000])
igual('ajustes: el cambio se aplica', conFijados.tema, 'claro')

// ---------- archivos ----------

const exigidos = [
  'package.json',
  'electron/main.mjs',
  'electron/preload.cjs',
  'electron/puertos.mjs',
  'electron/asesor.mjs',
  'electron/config.mjs',
  'electron/vigilante.mjs',
  'electron/prueba.mjs',
  'src/app/App.tsx',
  'src/app/estilos.css',
  'src/widget/main.tsx',
  'dist/index.html',
  'dist/widget.html',
  'build/vigilante.exe',
  'build/icono.png',
  'build/icono.ico',
  'Lanzar.cmd',
  'Portero.vbs',
  'tools/arrancar.mjs',
  'tools/instalar.ps1',
  'docs/LEEME.md',
  'docs/TARJETA-30s.md',
  'tools/vivo.mjs',
  'vitest.config.ts',
  'tests/setup.ts',
  'tests/ayuda.ts',
  'tests/i18n.test.ts',
  'tests/app.test.tsx',
  'tests/puertos.test.ts',
  'tests/asesor.test.ts',
  'tests/config.test.ts',
  'tests/widget.test.tsx',
  '.github/workflows/ci.yml',
  '.coderabbit.yaml',
  '.github/PULL_REQUEST_TEMPLATE.md'
]
for (const relativo of exigidos) {
  comprobar(`existe ${relativo}`, fs.existsSync(path.join(raiz, relativo)))
}

const vigilante = path.join(raiz, 'build', 'vigilante.exe')
comprobar('el vigilante pesa mas de 5 KB', fs.statSync(vigilante).size > 5000)
const icono = fs.readFileSync(path.join(raiz, 'build', 'icono.png'))
comprobar('el icono es un PNG', icono.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))

// ---------- cableado ----------

const main = fs.readFileSync(path.join(raiz, 'electron/main.mjs'), 'utf8')
const preload = fs.readFileSync(path.join(raiz, 'electron/preload.cjs'), 'utf8')
const app = fs.readFileSync(path.join(raiz, 'src/app/App.tsx'), 'utf8')
const lista = fs.readFileSync(path.join(raiz, 'src/app/Lista.tsx'), 'utf8')
const diccEs = fs.readFileSync(path.join(raiz, 'src/i18n/es.ts'), 'utf8')
const widget = fs.readFileSync(path.join(raiz, 'src/widget/Panel.tsx'), 'utf8')
const paquete = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'))

comprobar('main carga la app por el protocolo propio', main.includes("portero://app/index.html"))
comprobar('main carga la barra del widget', main.includes('widget.html?vista=barra'))
comprobar('main carga el panel del widget', main.includes('widget.html?vista=panel'))
comprobar('main escucha el interruptor del widget', main.includes('aplicarWidget'))
comprobar('main sabe anclar con el vigilante', main.includes('RUTA_VIGILANTE'))
comprobar('main no confunde posicion nula con cero', main.includes('ajustes.barra.x !== null'))
comprobar('el lanzador limpia ELECTRON_RUN_AS_NODE', fs.readFileSync(path.join(raiz, 'Lanzar.cmd'), 'utf8').includes('ELECTRON_RUN_AS_NODE='))
comprobar('main mata procesos con taskkill', main.includes("'taskkill'"))
comprobar('main detecta administrador', main.includes("'session'"))
comprobar('main se reinicia como administrador', main.includes('-Verb RunAs'))
comprobar('preload expone panelAlternar', preload.includes('panelAlternar'))
comprobar('preload devuelve el quitar de alDatos', preload.includes('removeListener'))
comprobar('la app pinta la lista', app.includes('<Lista'))
comprobar('la lista tiene marca de prueba', lista.includes('data-prueba="fila"'))
comprobar('el detalle explica el puerto', diccEs.includes('Por qué está abierto'))
comprobar('el diccionario tiene chino', fs.readFileSync(path.join(raiz, 'src/i18n/zh-CN.ts'), 'utf8').includes('使用中'))
comprobar('el diccionario tiene ingles', fs.readFileSync(path.join(raiz, 'src/i18n/en.ts'), 'utf8').includes('In use'))
comprobar('el panel del widget despliega filas', widget.includes('pw-fila'))
comprobar('scripts con pnpm y node, sin npm ni npx', JSON.stringify(paquete.scripts).includes('node') && !JSON.stringify(paquete.scripts).includes('npx'))
comprobar('hay script de tests', paquete.scripts.test === 'vitest run')
comprobar('hay script de cobertura', paquete.scripts['test:coverage'].includes('coverage'))
comprobar('el CI exige tipos, tests y compilación', fs.readFileSync(path.join(raiz, '.github/workflows/ci.yml'), 'utf8').includes('pnpm test:coverage'))
comprobar('CodeRabbit exige tests antes de fusionar', fs.readFileSync(path.join(raiz, '.coderabbit.yaml'), 'utf8').includes('pre_merge_checks'))
comprobar('la prueba en vivo cambia de idioma', fs.readFileSync(path.join(raiz, 'electron/prueba.mjs'), 'utf8').includes("seleccionarIdioma('zh-CN')"))
comprobar('la prueba en vivo mueve el widget', fs.readFileSync(path.join(raiz, 'electron/prueba.mjs'), 'utf8').includes('barra:mover'))

// ---------- resultado ----------

console.log(`\n${correctas} comprobaciones correctas, ${fallos.length} fallos.`)
if (fallos.length > 0) {
  console.error('\nFallos:')
  for (const fallo of fallos) console.error(` - ${fallo}`)
  process.exit(1)
}
console.log('Todo correcto.')
