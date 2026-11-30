// Lectura de puertos y procesos, sin dependencias.
// Todo es texto de Windows que se convierte en filas limpias. Las funciones son
// puras a proposito: las pruebas las llaman con texto de ejemplo.

import { servicioDe, asesorar, esProcesoSistema, PUERTOS_COMUNES } from './advisor.mjs'

// "0.0.0.0:135" -> { host: '0.0.0.0', puerto: 135 }
// "[::]:135"    -> { host: '::', puerto: 135 }
// "*:*"         -> { host: '*', puerto: 0 }
export function partirDireccion(texto) {
  const limpio = String(texto || '').trim()
  if (!limpio) return { host: '', puerto: 0 }
  const corte = limpio.lastIndexOf(':')
  if (corte === -1) return { host: limpio, puerto: 0 }
  const host = limpio.slice(0, corte).replace(/^\[|\]$/g, '')
  const puerto = Number(limpio.slice(corte + 1))
  return { host, puerto: Number.isFinite(puerto) ? puerto : 0 }
}

// netstat -ano -p TCP. El estado puede venir traducido, asi que no se usa para
// nada: una escucha se reconoce porque el puerto remoto es 0.
export function parsearNetstat(texto) {
  const escuchas = []
  const conexiones = []
  for (const linea of String(texto || '').split(/\r?\n/)) {
    const partes = linea.trim().split(/\s+/)
    if (partes.length < 4) continue
    if (partes[0] !== 'TCP' && partes[0] !== 'UDP') continue
    const pid = Number(partes[partes.length - 1])
    if (!Number.isInteger(pid) || pid < 0) continue
    const local = partirDireccion(partes[1])
    const remoto = partirDireccion(partes[2])
    if (!local.puerto) continue
    const fila = {
      protocolo: partes[0],
      host: local.host,
      puerto: local.puerto,
      remotoHost: remoto.host,
      remotoPuerto: remoto.puerto,
      estado: partes.length >= 5 ? partes[3] : '',
      pid
    }
    if (partes[0] === 'TCP' && remoto.puerto === 0) escuchas.push(fila)
    else if (partes[0] === 'TCP' && remoto.puerto > 0) conexiones.push(fila)
    else if (partes[0] === 'UDP') escuchas.push(fila)
  }
  return { escuchas, conexiones }
}

// tasklist /fo csv /nh: "node.exe","22140","Console","1","123.456 K"
export function camposCsv(linea) {
  const campos = []
  let actual = ''
  let entreComillas = false
  for (let i = 0; i < linea.length; i += 1) {
    const c = linea[i]
    if (entreComillas) {
      if (c === '"' && linea[i + 1] === '"') { actual += '"'; i += 1 }
      else if (c === '"') entreComillas = false
      else actual += c
    } else if (c === '"') entreComillas = true
    else if (c === ',') { campos.push(actual); actual = '' }
    else actual += c
  }
  campos.push(actual)
  return campos.map((campo) => campo.trim())
}

export function parsearTasklist(texto) {
  const procesos = new Map()
  for (const linea of String(texto || '').split(/\r?\n/)) {
    if (!linea.trim().startsWith('"')) continue
    const campos = camposCsv(linea.replace(/^\uFEFF/, ''))
    if (campos.length < 4) continue
    const pid = Number(campos[1])
    if (!Number.isInteger(pid) || pid < 0) continue
    procesos.set(pid, {
      nombre: campos[0],
      sesion: Number(campos[3]),
      memoria: campos[4] || ''
    })
  }
  return procesos
}

// docker ps --format '{{json .}}': una linea JSON por contenedor.
export function parsearDocker(texto) {
  const publicados = new Map()
  for (const linea of String(texto || '').split(/\r?\n/)) {
    const limpia = linea.trim()
    if (!limpia.startsWith('{')) continue
    let datos
    try { datos = JSON.parse(limpia) } catch { continue }
    if (!datos || datos.State === 'exited') continue
    const nombre = String(datos.Names || '').trim()
    if (!nombre) continue
    const puertos = String(datos.Ports || '').split(',')
    for (const tramo of puertos) {
      const encontrado = /(\d+)->\d+\/(tcp|udp)/.exec(tramo)
      if (!encontrado) continue
      const puerto = Number(encontrado[1])
      if (!puerto) continue
      if (!publicados.has(puerto)) {
        publicados.set(puerto, { contenedor: nombre, imagen: String(datos.Image || '') })
      }
    }
  }
  return publicados
}

function esLoopback(host) {
  if (!host) return true
  if (host === '::1' || host === 'localhost') return true
  if (host === '::ffff:127.0.0.1') return true
  return /^127\./.test(host)
}

export function alcanceDe(hosts) {
  const lista = [...hosts]
  if (lista.some((host) => host === '0.0.0.0' || host === '::' || host === '*')) return 'todas'
  if (lista.some((host) => !esLoopback(host))) return 'red'
  return 'local'
}

function pidDominante(pids) {
  let mejor = 0
  let veces = -1
  for (const [pid, cuenta] of pids) {
    if (cuenta > veces) { mejor = pid; veces = cuenta }
  }
  return mejor
}

const ETIQUETA_ALCANCE = { local: 'tu equipo', red: 'red local', todas: 'todas' }

export function etiquetaAlcance(alcance) {
  return ETIQUETA_ALCANCE[alcance] || 'desconocido'
}

// Construye las filas que ve la interfaz. Recibe ya parseado todo.
export function construirFilas({ escuchas = [], conexiones = [], procesos = new Map(), docker = new Map(), ajustes, comunes = PUERTOS_COMUNES }) {
  const config = ajustes || {}
  const catalogo = new Set([...(comunes || []), ...(config.propios || []), ...(config.fijados || [])])
  const mapa = new Map()

  const suma = (fila, pid, host) => {
    fila.hosts.add(host)
    fila.pids.set(pid, (fila.pids.get(pid) || 0) + 1)
  }

  for (const escucha of escuchas) {
    if (!escucha.puerto) continue
    if (!mapa.has(escucha.puerto)) {
      mapa.set(escucha.puerto, { hosts: new Set(), pids: new Map(), conexion: false })
    }
    suma(mapa.get(escucha.puerto), escucha.pid, escucha.host)
  }

  if (config.incluirConexiones) {
    for (const conexion of conexiones) {
      if (!conexion.puerto) continue
      if (!mapa.has(conexion.puerto)) {
        mapa.set(conexion.puerto, { hosts: new Set(), pids: new Map(), conexion: true })
      }
      suma(mapa.get(conexion.puerto), conexion.pid, conexion.host)
    }
  }

  const puertos = config.verTodos
    ? [...new Set([...catalogo, ...mapa.keys()])].sort((a, b) => a - b)
    : [...new Set([...catalogo, ...[...mapa.keys()].filter((puerto) => servicioDe(puerto)?.tipo === 'sistema')])].sort((a, b) => a - b)

  const filas = []
  for (const puerto of puertos) {
    const servicio = servicioDe(puerto)
    const datos = mapa.get(puerto)
    const fijado = (config.fijados || []).includes(puerto)
    const comun = (comunes || []).includes(puerto) || (config.propios || []).includes(puerto)

    if (!datos) {
      filas.push({
        puerto,
        estado: 'libre',
        proceso: '',
        pid: 0,
        sesion: null,
        alcance: 'local',
        escuchas: [],
        servicio: servicio ? { etiqueta: servicio.etiqueta, tipo: servicio.tipo, sensible: servicio.sensible === true } : null,
        docker: null,
        riesgo: 'ok',
        fijado,
        comun,
        conexion: false
      })
      continue
    }

    const pid = pidDominante(datos.pids)
    const proceso = procesos.get(pid) || null
    const nombre = proceso ? proceso.nombre : `PID ${pid}`
    const sesion = proceso ? proceso.sesion : null
    const sistema = pid === 0 || pid === 4 || esProcesoSistema(nombre, sesion)
    const alcance = alcanceDe(datos.hosts)
    const infoDocker = docker.get(puerto) || null
    const consejo = asesorar({ puerto, alcance })

    filas.push({
      puerto,
      estado: sistema ? 'sistema' : 'ocupado',
      proceso: nombre,
      pid,
      sesion,
      alcance,
      escuchas: [...datos.hosts],
      servicio: servicio ? { etiqueta: servicio.etiqueta, tipo: servicio.tipo, sensible: servicio.sensible === true } : null,
      docker: infoDocker,
      riesgo: consejo.riesgo,
      fijado,
      comun,
      conexion: datos.conexion === true
    })
  }

  if (config.verTodos && filas.length > 400) return filas.slice(0, 400)
  return filas
}

export function resumenDe(filas) {
  const resumen = { total: filas.length, ocupados: 0, libres: 0, sistema: 0 }
  for (const fila of filas) {
    if (fila.estado === 'ocupado') resumen.ocupados += 1
    else if (fila.estado === 'sistema') resumen.sistema += 1
    else resumen.libres += 1
  }
  return resumen
}
