// Proceso principal de Portero.
// Vigila los puertos del equipo leyendo netstat y tasklist, pinta la app y, si se
// activa en Ajustes, un widget anclado a la barra de tareas que despliega la lista.
import { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage, protocol, screen, powerMonitor, shell } from 'electron'
import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { sanearAjustes, aplicarCambios } from './config.mjs'
import { parsearNetstat, parsearTasklist, parsearDocker, construirFilas, resumenDe } from './ports.mjs'
import { crearVigilante, hwndDe } from './watchdog.mjs'
import { metricasDe as metricasDePantalla, posicionPanel as calcularPanel, xPermitido as xPermitidoEn, yPermitido as yPermitidoEn } from './screen.mjs'
import { PUERTOS_COMUNES } from './advisor.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const RAIZ = path.join(__dirname, '..')
const DIST = path.join(RAIZ, 'dist')
const RUTA_VIGILANTE = path.join(RAIZ, 'build', 'watchdog.exe')
const RUTA_ICONO = path.join(RAIZ, 'build', 'icon.png')

// La carpeta de datos es siempre la misma para la app de desarrollo y la
// instalada, y se crea antes del candado de instancia.
const CARPETA_DATOS = process.env.PORTERO_DATOS
  ? path.resolve(process.env.PORTERO_DATOS)
  : path.join(app.getPath('appData'), 'Portero')
fs.mkdirSync(CARPETA_DATOS, { recursive: true })
app.setPath('userData', CARPETA_DATOS)

const ejecutar = promisify(execFile)

const ALTO_BARRA = 44
const ANCHO_BARRA = 236
const ANCHO_PANEL = 396
const ALTO_PANEL = 560
const HUECO = 8
// En las capturas automaticas se ignora el detector de pantalla completa: el
// harness que lanza la prueba puede estar a pantalla completa y esconder el widget.
const MODO_PRUEBA = !!process.env.PORTERO_CAPTURA
let ignorarJuego = MODO_PRUEBA

const COLOR_FONDO = { oscuro: '#0b0c0f', claro: '#f6f7f9' }

let idiomaSistema = 'en'
let idiomasSistema = []
let etiquetasTray = {
  abrir: 'Open Portero',
  enUso: 'In use: {n}',
  ocultar: 'Hide the widget',
  quitar: 'Remove the widget (turns off in Settings)',
  movimientoLibre: 'Free movement',
  anclar: 'Anchor to the taskbar',
  salir: 'Quit Portero',
  mostrarOcultar: 'Show or hide the widget',
  widgetBarra: 'Taskbar widget'
}

let ventanaApp = null
let ventanaBarra = null
let ventanaPanel = null
let bandeja = null
let vigilante = null
let ultimoVigilante = null
let ajustes = sanearAjustes({})
let paquete = null
let escaneando = false
let admin = false
let dockerCache = new Map()
let soloFijados = false
let dockerEstado = 'sin-comprobar'
let xBarra = 0
let ocultoPorJuego = false
let ocultoPorUsuario = false
let cerrando = false
let guardadoPendiente = null
let temporizadorEscaneo = null
let temporizadorDocker = null
let temporizadorMostrar = null
let temporizadorMostrarFlag = null
let ultimoCierrePanel = 0

// ---------- Diario ----------

function registrar(mensaje) {
  const linea = `${new Date().toISOString()} ${mensaje}\n`
  try {
    const archivo = path.join(app.getPath('userData'), 'app.log')
    try {
      if (fs.statSync(archivo).size > 300000) fs.writeFileSync(archivo, '')
    } catch { }
    fs.appendFileSync(archivo, linea)
  } catch { }
  if (process.env.PORTERO_DEBUG) console.log(linea.trim())
}

// ---------- Ajustes ----------

function rutaAjustes() {
  return path.join(app.getPath('userData'), 'settings.json')
}

function rutaAjustesViejo() {
  return path.join(app.getPath('userData'), 'ajustes.json')
}

// ---------- Instancia única sin el candado de Electron ----------
// Electron devolvia false en algunos arranques del exe instalado y la app se
// cerraba con codigo 0 sin abrir ventana. Aqui el candado es un archivo con el
// PID: si ya hay una instancia viva se le deja una bandera para que se muestre.
function rutaBloqueo() {
  return path.join(app.getPath('userData'), 'instance.json')
}

function rutaMostrar() {
  return path.join(app.getPath('userData'), 'show.flag')
}

function tomarBloqueo() {
  const ruta = rutaBloqueo()
  try {
    const datos = JSON.parse(fs.readFileSync(ruta, 'utf8'))
    if (datos && Number.isInteger(datos.pid) && datos.pid > 0 && datos.pid !== process.pid) {
      try {
        process.kill(datos.pid, 0)
        return { primera: false, pid: datos.pid }
      } catch (error) {
        if (error && error.code === 'EPERM') return { primera: false, pid: datos.pid }
      }
    }
  } catch { }
  fs.writeFileSync(ruta, JSON.stringify({ pid: process.pid, cuando: Date.now() }), 'utf8')
  return { primera: true }
}

function soltarBloqueo() {
  try {
    const datos = JSON.parse(fs.readFileSync(rutaBloqueo(), 'utf8'))
    if (datos && datos.pid === process.pid) fs.rmSync(rutaBloqueo(), { force: true })
  } catch { }
}

function vigilarMostrar() {
  temporizadorMostrarFlag = setInterval(() => {
    if (!fs.existsSync(rutaMostrar())) return
    try { fs.rmSync(rutaMostrar(), { force: true }) } catch { }
    mostrarApp()
  }, 500)
}

// El movimiento libre se comunica al vigilante con un archivo: si existe, la
// ventana deja de ser propiedad de la barra de tareas.
function rutaBandera() {
  return path.join(app.getPath('userData'), 'widget-free.flag')
}

function sincronizarBandera() {
  try {
    if (ajustes.barra.libre) fs.writeFileSync(rutaBandera(), '1', 'utf8')
    else fs.rmSync(rutaBandera(), { force: true })
  } catch (error) {
    registrar(`no se pudo sincronizar el movimiento libre: ${error && error.message ? error.message : error}`)
  }
}

function colorTema() {
  return ajustes.tema === 'claro' ? COLOR_FONDO.claro : COLOR_FONDO.oscuro
}

function sanearEtiquetas(bruto) {
  const entrada = bruto && typeof bruto === 'object' ? bruto : {}
  const limpio = { ...etiquetasTray }
  for (const clave of Object.keys(limpio)) {
    const valor = entrada[clave]
    if (typeof valor === 'string' && valor.trim().length > 0 && valor.length <= 140) limpio[clave] = valor
  }
  return limpio
}

async function cargarAjustes() {
  try {
    const nueva = rutaAjustes()
    const vieja = rutaAjustesViejo()
    const ruta = fs.existsSync(nueva) || !fs.existsSync(vieja) ? nueva : vieja
    ajustes = sanearAjustes(JSON.parse(await fsp.readFile(ruta, 'utf8')))
  } catch {
    ajustes = sanearAjustes({})
  }
}

function guardarPronto() {
  if (guardadoPendiente) clearTimeout(guardadoPendiente)
  guardadoPendiente = setTimeout(() => {
    guardadoPendiente = null
    void guardarAhora()
  }, 250)
}

async function guardarAhora() {
  try {
    await fsp.mkdir(path.dirname(rutaAjustes()), { recursive: true })
    await fsp.writeFile(rutaAjustes(), JSON.stringify(ajustes, null, 2), 'utf8')
  } catch (error) {
    registrar(`no se pudieron guardar los ajustes: ${error && error.message ? error.message : error}`)
  }
}

// ---------- Herramientas de Windows ----------

async function correr(exe, argumentos, tiempoMaximo = 5000) {
  try {
    const { stdout } = await ejecutar(exe, argumentos, {
      windowsHide: true,
      timeout: tiempoMaximo,
      maxBuffer: 8 * 1024 * 1024,
      encoding: 'utf8'
    })
    return stdout
  } catch (error) {
    // Quien quiera tolerar un fallo lo hace con .catch(): aqui un codigo distinto
    // de cero es un fallo de verdad (taskkill, admin, docker).
    throw error
  }
}

async function detectarAdmin() {
  try {
    await correr('net', ['session'], 2500)
    return true
  } catch {
    return false
  }
}

async function refrescarDocker() {
  try {
    const texto = await correr('docker', ['ps', '--format', '{{json .}}'], 3500)
    dockerCache = parsearDocker(texto)
    dockerEstado = dockerCache.size > 0 ? 'con-contenedores' : 'sin-contenedores'
  } catch (error) {
    const codigo = error && typeof error.code === 'string' ? error.code : ''
    dockerEstado = codigo === 'ENOENT' ? 'no-instalado' : 'no-disponible'
    dockerCache = new Map()
  }
}

// ---------- Escaneo ----------

function construirPaquete() {
  const filas = paquete ? paquete.puertos : []
  const resumen = resumenDe(filas)
  return {
    puertos: filas,
    resumen,
    ajustes,
    meta: {
      admin,
      intervalo: ajustes.intervalo,
      ultima: Date.now(),
      docker: dockerEstado,
      version: app.getVersion(),
      escuchando: resumen.ocupados,
      sistema: resumen.sistema,
      plataforma: process.platform,
      idiomaSistema,
      idiomasSistema,
      filtro: ajustes.filtro,
      soloFijados
    }
  }
}

function difundir() {
  const datos = construirPaquete()
  for (const ventana of [ventanaApp, ventanaBarra, ventanaPanel]) {
    if (!ventana || ventana.isDestroyed()) continue
    try { ventana.webContents.send('datos', datos) } catch { }
  }
  colocarPanel()
}

async function escanear() {
  if (escaneando) return
  escaneando = true
  try {
    const [netstat, tasklist] = await Promise.all([
      correr('netstat', ['-ano', '-p', 'TCP'], 6000).catch(() => ''),
      correr('tasklist', ['/fo', 'csv', '/nh'], 6000).catch(() => '')
    ])
    const { escuchas, conexiones } = parsearNetstat(netstat)
    const procesos = parsearTasklist(tasklist)
    const filas = construirFilas({
      escuchas,
      conexiones,
      procesos,
      docker: dockerCache,
      ajustes,
      comunes: PUERTOS_COMUNES
    })
    paquete = { puertos: filas }
    difundir()
  } catch (error) {
    registrar(`escaneo fallido: ${error && error.message ? error.message : error}`)
  } finally {
    escaneando = false
  }
}

function reiniciarEscaneo() {
  if (temporizadorEscaneo) clearInterval(temporizadorEscaneo)
  temporizadorEscaneo = setInterval(() => void escanear(), Math.max(1000, ajustes.intervalo))
}

// ---------- Ventana de la app ----------

function crearVentanaApp() {
  const anchoInicial = Number(process.env.PORTERO_ANCHO) || 1140
  const altoInicial = Number(process.env.PORTERO_ALTO) || 780
  ventanaApp = new BrowserWindow({
    width: anchoInicial,
    height: altoInicial,
    minWidth: 920,
    minHeight: 600,
    show: false,
    frame: false,
    backgroundColor: colorTema(),
    title: 'Portero',
    icon: RUTA_ICONO,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: false,
      spellcheck: false
    }
  })

  ventanaApp.loadURL(`portero://app/index.html?tema=${ajustes.tema}`)

  ventanaApp.once('ready-to-show', () => {
    // No se muestra aqui: se espera a que React avise de que ya pinto. Si el
    // aviso no llega (renderer roto), se muestra a los 2,5 s de todos modos.
    if (temporizadorMostrar) clearTimeout(temporizadorMostrar)
    temporizadorMostrar = setTimeout(() => {
      temporizadorMostrar = null
      mostrarApp()
    }, 2500)
  })

  ventanaApp.on('close', (evento) => {
    if (cerrando) return
    if (ajustes.widget && ventanaBarra) {
      evento.preventDefault()
      ventanaApp.hide()
      registrar('ventana de la app oculta, el widget sigue vivo')
    }
  })

  ventanaApp.on('closed', () => {
    ventanaApp = null
  })

  ventanaApp.webContents.on('render-process-gone', (_evento, detalle) => {
    registrar(`renderer de la app caido: ${detalle && detalle.reason}`)
    if (ventanaApp && !ventanaApp.isDestroyed()) ventanaApp.reload()
  })
}

function mostrarApp() {
  if (temporizadorMostrar) {
    clearTimeout(temporizadorMostrar)
    temporizadorMostrar = null
  }
  if (!ventanaApp || ventanaApp.isDestroyed()) {
    crearVentanaApp()
    return
  }
  if (ventanaApp.isMinimized()) ventanaApp.restore()
  ventanaApp.show()
  if (!paquete) void escanear()
  else difundir()
  // show() no siempre sube la ventana si otra app tiene el foco. Un topmost de
  // un instante y app.focus con steal la traen al frente sin dejarla clavada.
  try {
    ventanaApp.setAlwaysOnTop(true)
    ventanaApp.moveTop()
    ventanaApp.focus()
    ventanaApp.setAlwaysOnTop(false)
    app.focus({ steal: true })
  } catch { }
}

// ---------- Barra de tareas ----------

function metricasDe(pantalla) {
  return metricasDePantalla(pantalla.bounds, pantalla.workArea, ALTO_BARRA)
}

function pantallaDeLaBarra() {
  const principal = screen.getPrimaryDisplay()
  const punto = { x: Math.round(xBarra), y: principal.bounds.y + principal.bounds.height - 30 }
  return screen.getDisplayNearestPoint(punto)
}

function topBarra() {
  const metricas = metricasDe(pantallaDeLaBarra())
  return Math.round(metricas.top + Math.max(0, (metricas.alto - ALTO_BARRA) / 2))
}

function xPermitido(x, ancho) {
  return xPermitidoEn(x, ancho, pantallaDeLaBarra().bounds)
}

function yPermitido(y) {
  return yPermitidoEn(y, ALTO_BARRA, pantallaDeLaBarra().bounds)
}

function xPorDefecto() {
  const d = screen.getPrimaryDisplay()
  return d.bounds.x + d.bounds.width - ANCHO_BARRA - 260
}

function crearBarra() {
  if (ventanaBarra && !ventanaBarra.isDestroyed()) return
  const guardada = ajustes.barra && ajustes.barra.x !== null && ajustes.barra.x !== undefined && Number.isFinite(Number(ajustes.barra.x))
    ? Number(ajustes.barra.x)
    : xPorDefecto()
  xBarra = xPermitido(guardada, ANCHO_BARRA)
  const yLibre = ajustes.barra.libre && ajustes.barra.y !== null && Number.isFinite(Number(ajustes.barra.y))
    ? yPermitido(Number(ajustes.barra.y))
    : null

  ventanaBarra = new BrowserWindow({
    width: ANCHO_BARRA,
    height: ALTO_BARRA,
    x: xBarra,
    y: yLibre ?? topBarra(),
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    type: 'toolbar',
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false
    }
  })
  ventanaBarra.setAlwaysOnTop(true, 'screen-saver')
  ventanaBarra.loadURL(`portero://app/widget.html?vista=barra&tema=${ajustes.tema}`)

  ventanaBarra.once('ready-to-show', () => {
    aplicarVisibilidad()
    arrancarVigilante()
    if (paquete) difundir()
  })

  ventanaBarra.on('moved', () => {
    if (!ventanaBarra || ventanaBarra.isDestroyed()) return
    const [x, y] = ventanaBarra.getPosition()
    xBarra = xPermitido(x, ANCHO_BARRA)
    if (ajustes.barra.libre) {
      const yFijo = yPermitido(y)
      ajustes.barra = { ...ajustes.barra, x: xBarra, y: yFijo }
      if (yFijo !== y) ventanaBarra.setBounds({ x: xBarra, y: yFijo, width: ANCHO_BARRA, height: ALTO_BARRA })
    } else {
      ajustes.barra = { ...ajustes.barra, x: xBarra }
      const yFijo = topBarra()
      if (y !== yFijo) ventanaBarra.setBounds({ x: xBarra, y: yFijo, width: ANCHO_BARRA, height: ALTO_BARRA })
    }
    guardarPronto()
    colocarPanel()
  })

  ventanaBarra.on('closed', () => {
    ventanaBarra = null
    ocultarPanel(true)
    if (!cerrando) registrar('barra cerrada')
  })

  ventanaBarra.webContents.on('render-process-gone', (_evento, detalle) => {
    registrar(`renderer de la barra caido: ${detalle && detalle.reason}`)
    if (ventanaBarra && !ventanaBarra.isDestroyed()) ventanaBarra.reload()
  })

  ventanaBarra.on('focus', () => reafirmarEncima())
}

function crearPanel() {
  if (ventanaPanel && !ventanaPanel.isDestroyed()) return
  ventanaPanel = new BrowserWindow({
    width: ANCHO_PANEL,
    height: ALTO_PANEL,
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    type: 'toolbar',
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false
    }
  })
  ventanaPanel.setAlwaysOnTop(true, 'pop-up-menu')
  ventanaPanel.loadURL(`portero://app/widget.html?vista=panel&tema=${ajustes.tema}`)
  ventanaPanel.on('blur', () => {
    if (!ventanaPanel || !ventanaPanel.isVisible()) return
    ultimoCierrePanel = Date.now()
    ocultarPanel()
  })
  ventanaPanel.on('closed', () => { ventanaPanel = null })
  ventanaPanel.webContents.on('render-process-gone', () => {
    registrar('renderer del panel caido')
    ventanaPanel = null
  })
}

function altoPanel() {
  const filas = paquete ? paquete.puertos.filter((fila) => fila.estado !== 'libre').length : 0
  return Math.max(190, Math.min(ALTO_PANEL, 96 + filas * 45 + 48))
}

function posicionPanel() {
  const d = pantallaDeLaBarra()
  const b = ventanaBarra && !ventanaBarra.isDestroyed()
    ? ventanaBarra.getBounds()
    : { x: xBarra, y: topBarra(), width: ANCHO_BARRA, height: ALTO_BARRA }
  return calcularPanel({
    barra: b,
    pantalla: d.bounds,
    anchoPanel: ANCHO_PANEL,
    altoPanel: altoPanel(),
    hueco: HUECO
  })
}

function colocarPanel() {
  if (!ventanaPanel || ventanaPanel.isDestroyed() || !ventanaPanel.isVisible()) return
  const destino = posicionPanel()
  const actual = ventanaPanel.getBounds()
  if (actual.x === destino.x && actual.y === destino.y && actual.width === destino.width && actual.height === destino.height) return
  ventanaPanel.setBounds(destino)
}

function mostrarPanel() {
  if (ocultoPorJuego) return
  crearPanel()
  if (!ventanaPanel) return
  ventanaPanel.setBounds(posicionPanel())
  ventanaPanel.show()
  ventanaPanel.focus()
  if (paquete) difundir()
}

function ocultarPanel(inmediato) {
  if (ventanaPanel && !ventanaPanel.isDestroyed() && ventanaPanel.isVisible()) {
    ventanaPanel.hide()
  }
  if (inmediato) ultimoCierrePanel = 0
}

function alternarPanel() {
  if (!ventanaPanel || ventanaPanel.isDestroyed() || !ventanaPanel.isVisible()) {
    if (Date.now() - ultimoCierrePanel < 350) return
    mostrarPanel()
    return
  }
  ultimoCierrePanel = Date.now()
  ocultarPanel()
}

function ajustarBarra() {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return
  xBarra = xPermitido(xBarra, ANCHO_BARRA)
  if (ajustes.barra.libre) {
    const caja = ventanaBarra.getBounds()
    ventanaBarra.setBounds({
      x: xPermitido(caja.x, ANCHO_BARRA),
      y: yPermitido(caja.y),
      width: ANCHO_BARRA,
      height: ALTO_BARRA
    })
  } else {
    ventanaBarra.setBounds({ x: xBarra, y: topBarra(), width: ANCHO_BARRA, height: ALTO_BARRA })
  }
  colocarPanel()
}

// ---------- Prueba de pantalla completa ----------
// Abre una ventana real a pantalla completa, delante de todo, y comprueba que
// el vigilante detecta el juego y esconde el widget. Al cerrarla, la app vuelve
// al frente y el widget reaparece.
async function probarJuego() {
  const anterior = ignorarJuego
  ignorarJuego = false
  let juego = null
  let resultado = { oculto: false, pantallaCompleta: false, motivo: '' }
  try {
    juego = new BrowserWindow({
      width: 800,
      height: 600,
      show: false,
      frame: false,
      fullscreen: true,
      backgroundColor: '#101010',
      webPreferences: { contextIsolation: true, sandbox: true }
    })
    await juego.loadURL('data:text/html,<body style="margin:0;background:%23101010;color:%23fff;font:48px sans-serif;display:grid;place-items:center;height:100vh">Test window</body>')
    try { app.focus({ steal: true }) } catch { }
    juego.setAlwaysOnTop(true, 'screen-saver')
    juego.show()
    juego.moveTop()
    juego.focus()
    await new Promise((resolver) => setTimeout(resolver, 1800))
    resultado = {
      oculto: ventanaBarra ? !ventanaBarra.isVisible() : false,
      pantallaCompleta: ultimoVigilante?.pantallaCompleta === true,
      motivo: ultimoVigilante?.motivo || ''
    }
  } finally {
    if (juego && !juego.isDestroyed()) juego.close()
    mostrarApp()
    await new Promise((resolver) => setTimeout(resolver, 1200))
    ignorarJuego = anterior
    aplicarVisibilidad()
  }
  return resultado
}


function reafirmarEncima() {
  for (const ventana of [ventanaBarra, ventanaPanel]) {
    if (!ventana || ventana.isDestroyed() || !ventana.isVisible()) continue
    try {
      ventana.setAlwaysOnTop(true, ventana === ventanaBarra ? 'screen-saver' : 'pop-up-menu')
      ventana.moveTop()
    } catch { }
  }
}

function aplicarVisibilidad() {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return
  const oculta = ocultoPorJuego || ocultoPorUsuario
  if (oculta) {
    if (ventanaPanel && !ventanaPanel.isDestroyed()) ventanaPanel.hide()
    if (ventanaBarra.isVisible()) {
      ventanaBarra.hide()
      registrar(`barra oculta (juego=${ocultoPorJuego} usuario=${ocultoPorUsuario})`)
    }
    return
  }
  if (!ventanaBarra.isVisible()) {
    ventanaBarra.showInactive()
    reafirmarEncima()
    registrar('barra visible')
  }
}

function alternarBarra() {
  if (!ventanaBarra) return
  if (ventanaBarra.isVisible()) {
    ocultoPorUsuario = true
    aplicarVisibilidad()
  } else {
    ocultoPorUsuario = false
    aplicarVisibilidad()
  }
}

function aplicarWidget(activo) {
  if (activo) {
    if (!ventanaBarra) crearBarra()
    ocultoPorUsuario = false
    aplicarVisibilidad()
  } else {
    if (ventanaPanel && !ventanaPanel.isDestroyed()) ventanaPanel.destroy()
    ventanaPanel = null
    if (ventanaBarra && !ventanaBarra.isDestroyed()) ventanaBarra.destroy()
    ventanaBarra = null
    if (vigilante) { vigilante.cerrar(); vigilante = null }
  }
  actualizarBandeja()
}

// ---------- Vigilante ----------

function arrancarVigilante() {
  if (vigilante || !ventanaBarra || ventanaBarra.isDestroyed()) return
  const hwnd = hwndDe(ventanaBarra)
  if (!hwnd || !fs.existsSync(RUTA_VIGILANTE)) {
    registrar('vigilante: no disponible, se sigue sin anclaje ni deteccion de juegos')
    return
  }
  vigilante = crearVigilante({
    exe: RUTA_VIGILANTE,
    hwnd,
    intervalo: 400,
    banderaSuelto: rutaBandera(),
    alLog: (texto) => registrar(texto),
    alEstado: (datos) => aplicarVigilante(datos)
  })
  registrar(`vigilante arrancado (hwnd ${hwnd})`)
}

function aplicarVigilante(datos) {
  if (!datos || typeof datos !== 'object') return
  const antes = ultimoVigilante
  ultimoVigilante = datos
  const juego = datos.pantallaCompleta === true
  const antesJuego = !!(antes && antes.pantallaCompleta === true)
  if (!antes || antesJuego !== juego) registrar(`pantalla completa: ${juego ? 'si' : 'no'} (${datos.motivo || 'sin motivo'})`)
  ocultoPorJuego = ignorarJuego ? false : juego
  if (!antes || antesJuego !== juego) aplicarVisibilidad()
}

// ---------- Bandeja ----------

function icono() {
  try {
    const imagen = nativeImage.createFromPath(RUTA_ICONO)
    return imagen.isEmpty() ? nativeImage.createEmpty() : imagen.resize({ width: 16, height: 16 })
  } catch {
    return nativeImage.createEmpty()
  }
}

function crearBandeja() {
  try {
    bandeja = new Tray(icono())
    bandeja.setToolTip('Portero')
    bandeja.on('click', () => mostrarApp())
    actualizarBandeja()
  } catch (error) {
    registrar(`sin icono de bandeja: ${error && error.message ? error.message : error}`)
  }
}

function actualizarBandeja() {
  if (!bandeja) return
  const n = paquete ? paquete.puertos.filter((f) => f.estado === 'ocupado').length : 0
  const e = etiquetasTray
  const menu = Menu.buildFromTemplate([
    { label: e.abrir, click: () => mostrarApp() },
    { label: e.enUso.replace('{n}', String(n)), enabled: false },
    { type: 'separator' },
    {
      label: e.widgetBarra,
      type: 'checkbox',
      checked: ajustes.widget === true,
      click: () => {
        ajustes = aplicarCambios(ajustes, { widget: !ajustes.widget })
        guardarPronto()
        aplicarWidget(ajustes.widget)
        difundir()
      }
    },
    { label: e.mostrarOcultar, click: () => alternarBarra(), enabled: ajustes.widget === true },
    {
      label: ajustes.barra.libre ? e.anclar : e.movimientoLibre,
      enabled: ajustes.widget === true,
      click: () => void cambiarAjustes({ barra: { ...ajustes.barra, libre: !ajustes.barra.libre } })
    },
    { type: 'separator' },
    { label: e.salir, click: () => void salir() }
  ])
  bandeja.setContextMenu(menu)
}

// ---------- Acciones ----------

function fijar(puerto, fijado) {
  const numero = Math.round(Number(puerto))
  if (!Number.isInteger(numero) || numero < 1 || numero > 65535) return { ok: false, motivo: 'puerto' }
  const conjunto = new Set(ajustes.fijados)
  if (fijado) conjunto.add(numero)
  else conjunto.delete(numero)
  ajustes = aplicarCambios(ajustes, { fijados: [...conjunto] })
  guardarPronto()
  void escanear()
  difundir()
  return { ok: true }
}

async function matar(pid, puerto) {
  const numeroPid = Math.round(Number(pid))
  if (!Number.isInteger(numeroPid) || numeroPid <= 0) return { ok: false, motivo: 'pid' }
  if (numeroPid === process.pid) return { ok: false, motivo: 'propio', mensaje: 'No puedo cerrar el proceso de Portero.' }
  try {
    await correr('taskkill', ['/PID', String(numeroPid), '/F'], 6000)
    registrar(`proceso ${numeroPid} terminado (puerto ${puerto})`)
    setTimeout(() => void escanear(), 250)
    return { ok: true }
  } catch (error) {
    const texto = `${error && error.stderr ? error.stderr : ''} ${error && error.message ? error.message : ''}`.trim()
    registrar(`no se pudo terminar ${numeroPid}: ${texto.slice(0, 200)}`)
    return { ok: false, motivo: 'fallo', mensaje: texto.slice(0, 400) }
  }
}

async function detalle(pid) {
  const numero = Math.round(Number(pid))
  if (!Number.isInteger(numero) || numero <= 0) return null
  const guion = [
    `$p = Get-CimInstance Win32_Process -Filter "ProcessId=${numero}"`,
    'if ($p) { $p | Select-Object ProcessId,Name,ExecutablePath,CommandLine,ParentProcessId | ConvertTo-Json -Compress }'
  ].join('; ')
  try {
    const texto = await correr('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', guion], 5000)
    const limpio = texto.trim()
    if (!limpio.startsWith('{')) return null
    const datos = JSON.parse(limpio)
    return {
      ruta: datos.ExecutablePath || '',
      comando: datos.CommandLine || '',
      padre: datos.ParentProcessId || 0,
      nombre: datos.Name || ''
    }
  } catch {
    return null
  }
}

function abrirNavegador(puerto) {
  const numero = Math.round(Number(puerto))
  if (!Number.isInteger(numero) || numero < 1 || numero > 65535) return { ok: false }
  const destinos = numero === 443 ? `https://localhost:${numero}` : `http://localhost:${numero}`
  void shell.openExternal(destinos)
  return { ok: true, url: destinos }
}

function reiniciarComoAdmin() {
  const exe = process.execPath.replace(/'/g, "''")
  const appRuta = app.getAppPath().replace(/'/g, "''")
  const comando = app.isPackaged
    ? `Start-Process -FilePath '${exe}' -Verb RunAs`
    : `Start-Process -FilePath '${exe}' -ArgumentList '"${appRuta}"' -Verb RunAs`
  try {
    const hijo = spawn('powershell.exe', ['-NoProfile', '-Command', comando], {
      detached: true,
      windowsHide: true,
      stdio: 'ignore'
    })
    hijo.unref()
    registrar('reinicio como administrador solicitado')
    setTimeout(() => void salir(), 300)
    return { ok: true }
  } catch (error) {
    registrar(`no se pudo reiniciar como administrador: ${error && error.message ? error.message : error}`)
    return { ok: false, mensaje: 'Windows no acepto la peticion.' }
  }
}

function aplicarArranque(activo) {
  try {
    if (app.isPackaged) {
      app.setLoginItemSettings({ openAtLogin: activo, path: process.execPath })
    } else {
      app.setLoginItemSettings({ openAtLogin: activo, path: process.execPath, args: [app.getAppPath()] })
    }
    return { ok: app.getLoginItemSettings().openAtLogin === activo }
  } catch {
    return { ok: false }
  }
}

function aplicarLibre(libre) {
  sincronizarBandera()
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return
  if (libre) {
    const caja = ventanaBarra.getBounds()
    ajustes.barra = { ...ajustes.barra, x: xPermitido(caja.x, ANCHO_BARRA), y: yPermitido(caja.y) }
  } else {
    const x = xPermitido(ventanaBarra.getBounds().x, ANCHO_BARRA)
    ajustes.barra = { ...ajustes.barra, x }
    ventanaBarra.setBounds({ x, y: topBarra(), width: ANCHO_BARRA, height: ALTO_BARRA })
  }
  guardarPronto()
  colocarPanel()
}

async function cambiarAjustes(cambios) {
  const antes = ajustes
  ajustes = aplicarCambios(ajustes, cambios)
  guardarPronto()

  if (ajustes.intervalo !== antes.intervalo) reiniciarEscaneo()
  if (ajustes.verTodos !== antes.verTodos || ajustes.incluirConexiones !== antes.incluirConexiones) void escanear()
  if (ajustes.widget !== antes.widget) aplicarWidget(ajustes.widget)
  if (ajustes.arranque !== antes.arranque) aplicarArranque(ajustes.arranque)
  if (ajustes.tema !== antes.tema && ventanaApp && !ventanaApp.isDestroyed()) {
    ventanaApp.setBackgroundColor(colorTema())
  }
  if (ajustes.barra.libre !== antes.barra.libre) aplicarLibre(ajustes.barra.libre)
  actualizarBandeja()
  difundir()
  return { ok: true, ajustes }
}

// ---------- Protocolo ----------

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8'
}

function registrarProtocolo() {
  protocol.handle('portero', async (peticion) => {
    try {
      const url = new URL(peticion.url)
      const relativa = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html'
      const destino = path.normalize(path.join(DIST, relativa))
      if (destino !== DIST && !destino.startsWith(DIST + path.sep)) {
        return new Response('Prohibido', { status: 403 })
      }
      const contenido = await fsp.readFile(destino)
      return new Response(contenido, {
        headers: { 'content-type': TIPOS[path.extname(destino).toLowerCase()] || 'application/octet-stream' }
      })
    } catch {
      return new Response('No encontrado', { status: 404 })
    }
  })
}

// ---------- IPC ----------

ipcMain.handle('estado:pedir', () => construirPaquete())
ipcMain.handle('nativo', () => ({
  visible: ventanaBarra ? ventanaBarra.isVisible() : false,
  ocultoPorJuego,
  ocultoPorUsuario,
  panelVisible: ventanaPanel ? ventanaPanel.isVisible() : false,
  vigilante: ultimoVigilante,
  plataforma: process.platform,
  dist: DIST,
  libre: ajustes.barra.libre,
  barra: ventanaBarra && !ventanaBarra.isDestroyed() ? ventanaBarra.getBounds() : null,
  idiomaSistema,
  etiquetas: etiquetasTray
}))
ipcMain.handle('panel:alternar', () => { alternarPanel(); return { ok: true } })
ipcMain.handle('panel:cerrar', () => { ocultarPanel(true); return { ok: true } })

ipcMain.handle('etiquetas:tray', (_evento, etiquetas) => {
  etiquetasTray = sanearEtiquetas(etiquetas)
  actualizarBandeja()
  return { ok: true, etiquetas: etiquetasTray }
})

ipcMain.handle('barra:menu', (_evento, etiquetas) => {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return { ok: false }
  const e = sanearEtiquetas(etiquetas)
  etiquetasTray = e
  const n = paquete ? paquete.puertos.filter((f) => f.estado === 'ocupado').length : 0
  const menu = Menu.buildFromTemplate([
    { label: e.abrir, click: () => mostrarApp() },
    { label: e.enUso.replace('{n}', String(n)), enabled: false },
    { type: 'separator' },
    { label: e.ocultar, click: () => alternarBarra() },
    {
      label: ajustes.barra.libre ? e.anclar : e.movimientoLibre,
      click: () => void cambiarAjustes({ barra: { ...ajustes.barra, libre: !ajustes.barra.libre } })
    },
    { type: 'separator' },
    { label: e.quitar, click: () => {
      ajustes = aplicarCambios(ajustes, { widget: false })
      guardarPronto()
      aplicarWidget(false)
      difundir()
    } },
    { type: 'separator' },
    { label: e.salir, click: () => void salir() }
  ])
  menu.popup({ window: ventanaBarra })
  return { ok: true }
})

ipcMain.handle('accion', async (_evento, tipo, datos) => {
  switch (tipo) {
    case 'ajustes:cambiar': return cambiarAjustes(datos)
    case 'filtro:cambiar': {
      if (datos && typeof datos.filtro === 'string') await cambiarAjustes({ filtro: datos.filtro })
      return { ok: true, filtro: ajustes.filtro }
    }
    case 'fijados:alternar': {
      soloFijados = Boolean(datos && datos.activo)
      difundir()
      return { ok: true, soloFijados }
    }
    case 'fijar': return fijar(datos && datos.puerto, !!(datos && datos.fijado))
    case 'matar': return matar(datos && datos.pid, datos && datos.puerto)
    case 'detalle': return detalle(datos && datos.pid)
    case 'navegador': return abrirNavegador(datos && datos.puerto)
    case 'escanear': await escanear(); return { ok: true }
    case 'ventana:lista':
      mostrarApp()
      return { ok: true }
    case 'barra:libre': return cambiarAjustes({ barra: { ...ajustes.barra, libre: !!(datos && datos.libre) } })
    case 'barra:mover': {
      if (!ventanaBarra || ventanaBarra.isDestroyed()) return { ok: false }
      const x = xPermitido(Number(datos && datos.x), ANCHO_BARRA)
      const y = yPermitido(Number(datos && datos.y))
      ventanaBarra.setBounds({ x, y, width: ANCHO_BARRA, height: ALTO_BARRA })
      ajustes.barra = { ...ajustes.barra, x, y }
      guardarPronto()
      colocarPanel()
      return { ok: true, x, y }
    }
    case 'app:abrir':
      ocultarPanel(true)
      mostrarApp()
      return { ok: true }
    case 'datos:abrir': void shell.openPath(app.getPath('userData')); return { ok: true }
    case 'admin': return reiniciarComoAdmin()
    case 'ventana:minimizar':
      if (ventanaApp) ventanaApp.minimize()
      return { ok: true }
    case 'ventana:maximizar':
      if (ventanaApp) {
        if (ventanaApp.isMaximized()) ventanaApp.unmaximize()
        else ventanaApp.maximize()
      }
      return { ok: true }
    case 'ventana:cerrar':
      if (ajustes.widget && ventanaBarra && ventanaApp) {
        ventanaApp.hide()
        registrar('ventana cerrada a la bandeja')
      } else {
        void salir()
      }
      return { ok: true }
    default:
      return { ok: false, motivo: 'accion-desconocida' }
  }
})

// ---------- Ciclo de vida ----------

async function salir() {
  cerrando = true
  registrar('app cerrada')
  if (temporizadorMostrar) clearTimeout(temporizadorMostrar)
  if (temporizadorMostrarFlag) clearInterval(temporizadorMostrarFlag)
  soltarBloqueo()
  try { await guardarAhora() } catch { }
  if (vigilante) vigilante.cerrar()
  if (bandeja) bandeja.destroy()
  app.quit()
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')
app.setAppUserModelId('com.artem.portero')
app.setName('Portero')

protocol.registerSchemesAsPrivileged([
  { scheme: 'portero', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
])

const arranque = tomarBloqueo()
if (!arranque.primera) {
  try { fs.writeFileSync(rutaMostrar(), '1', 'utf8') } catch { }
  app.quit()
} else {
  app.whenReady().then(async () => {
    await cargarAjustes()
    registrar(`arranque (pid ${process.pid}, datos ${app.getPath('userData')})`)
    vigilarMostrar()
    try {
      // getLocale() es el idioma de la interfaz de Windows. La lista de
      // preferencias puede empezar por el idioma de instalacion (en-US en este
      // equipo), asi que se manda entera y la interfaz elige la primera que
      // entienda.
      const preferidos = app.getPreferredSystemLanguages?.() || []
      idiomasSistema = [...new Set([app.getLocale?.(), app.getSystemLocale?.(), ...preferidos].filter(Boolean))]
      idiomaSistema = idiomasSistema[0] || 'en'
    } catch {
      idiomasSistema = [app.getLocale?.() || 'en']
      idiomaSistema = idiomasSistema[0]
    }
    registrar(`idiomas del sistema: ${JSON.stringify(idiomasSistema)}`)
    sincronizarBandera()
    registrarProtocolo()
    admin = await detectarAdmin()
    crearVentanaApp()
    crearBandeja()
    if (ajustes.widget) crearBarra()
    reiniciarEscaneo()
    void refrescarDocker()
    void escanear()
    temporizadorDocker = setInterval(() => void refrescarDocker(), 5000)
    if (ajustes.arranque) aplicarArranque(true)
    registrar(`app iniciada (admin=${admin}, widget=${ajustes.widget}, idioma=${idiomaSistema}, libre=${ajustes.barra.libre})`)

    const alCambiarPantalla = () => {
      ajustarBarra()
      reafirmarEncima()
    }
    powerMonitor.on('resume', alCambiarPantalla)
    powerMonitor.on('unlock-screen', alCambiarPantalla)
    screen.on('display-metrics-changed', alCambiarPantalla)
    screen.on('display-added', alCambiarPantalla)
    screen.on('display-removed', alCambiarPantalla)

    if (process.env.PORTERO_CAPTURA) {
      const { ejecutarCapturas } = await import('./selftest.mjs')
      setTimeout(() => void ejecutarCapturas({
        carpeta: process.env.PORTERO_CAPTURA,
        obtenerVentanas: () => ({ app: ventanaApp, barra: ventanaBarra, panel: ventanaPanel }),
        mostrarPanel,
        probarJuego,
        salir
      }), 2200)
    }
  })

  app.on('window-all-closed', () => {
    // La bandeja y el widget viven aunque no haya ventanas visibles.
  })

  app.on('before-quit', () => {
    cerrando = true
    if (temporizadorMostrarFlag) clearInterval(temporizadorMostrarFlag)
    soltarBloqueo()
    try {
      fs.mkdirSync(path.dirname(rutaAjustes()), { recursive: true })
      fs.writeFileSync(rutaAjustes(), JSON.stringify(ajustes, null, 2), 'utf8')
    } catch { }
    if (temporizadorEscaneo) clearInterval(temporizadorEscaneo)
    if (temporizadorDocker) clearInterval(temporizadorDocker)
    if (vigilante) vigilante.cerrar()
  })
}
