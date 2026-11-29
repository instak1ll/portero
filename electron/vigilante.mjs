// Puente con el vigilante nativo (build/vigilante.exe).
// Es el unico que sabe mirar dentro de Windows: ancla la ventana a la barra de
// tareas, dice si hay una aplicacion a pantalla completa y solo habla cuando
// cambia algo. Si el ejecutable no esta, la app sigue funcionando sin el.
import { spawn } from 'node:child_process'

const REINTENTOS = 5

export function crearVigilante({ exe, hwnd, intervalo = 400, banderaSuelto = '', alEstado, alLog }) {
  let proceso = null
  let buffer = ''
  let cerrado = false
  let intentos = 0
  let temporizador = null
  let ultimo = null

  function avisar(texto) {
    if (typeof alLog === 'function') alLog(texto)
  }

  function procesar(linea) {
    const texto = linea.trim()
    if (!texto) return
    let datos
    try {
      datos = JSON.parse(texto)
    } catch {
      avisar(`vigilante: linea ilegible (${texto.slice(0, 80)})`)
      return
    }
    if (datos && typeof datos.latido === 'number') return
    ultimo = datos
    if (typeof alEstado === 'function') alEstado(datos)
  }

  function arrancar() {
    if (cerrado) return
    if (!exe || !hwnd) return
    try {
      // El ultimo argumento es la ruta del archivo que marca el movimiento
      // libre. Si existe, el vigilante suelta la ventana de la barra de tareas.
      const argumentos = ['vigilar', String(hwnd), String(intervalo), String(process.pid)]
      if (banderaSuelto) argumentos.push(banderaSuelto)
      proceso = spawn(exe, argumentos, {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe']
      })
    } catch (error) {
      avisar(`vigilante: no se pudo arrancar (${error && error.message ? error.message : error})`)
      return
    }

    buffer = ''
    proceso.stdout.setEncoding('utf8')
    proceso.stdout.on('data', (trozo) => {
      buffer += trozo
      let corte = buffer.indexOf('\n')
      while (corte !== -1) {
        procesar(buffer.slice(0, corte))
        buffer = buffer.slice(corte + 1)
        corte = buffer.indexOf('\n')
      }
      if (buffer.length > 64000) buffer = ''
    })
    proceso.stderr.setEncoding('utf8')
    proceso.stderr.on('data', (trozo) => avisar(`vigilante: ${String(trozo).trim().slice(0, 200)}`))

    proceso.on('error', (error) => avisar(`vigilante: error (${error && error.message ? error.message : error})`))
    proceso.on('exit', (codigo) => {
      proceso = null
      if (cerrado) return
      intentos += 1
      if (intentos > REINTENTOS) {
        avisar(`vigilante: se rindio tras ${intentos - 1} reintentos (codigo ${codigo})`)
        return
      }
      const espera = Math.min(8000, 500 * intentos)
      avisar(`vigilante: cerrado (codigo ${codigo}), reintento ${intentos} en ${espera} ms`)
      temporizador = setTimeout(arrancar, espera)
      if (temporizador.unref) temporizador.unref()
    })
  }

  arrancar()

  return {
    estado: () => ultimo,
    cerrar() {
      cerrado = true
      if (temporizador) clearTimeout(temporizador)
      if (proceso) {
        try { proceso.kill() } catch { }
        proceso = null
      }
    }
  }
}

// El handle nativo de una BrowserWindow viene como Buffer little-endian.
export function hwndDe(ventana) {
  try {
    const bruto = ventana.getNativeWindowHandle()
    return bruto.readBigUInt64LE(0).toString()
  } catch {
    return ''
  }
}
