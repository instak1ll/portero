// Prueba en vivo: usa la app de verdad, pulsando lo que pulsaria una persona,
// y guarda capturas e informe en la carpeta que diga PORTERO_CAPTURA.
// Se ejecuta desde el proceso principal solo cuando esa variable existe.
import path from 'node:path'
import fs from 'node:fs/promises'

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

export async function ejecutarCapturas({ carpeta, obtenerVentanas, mostrarPanel, probarJuego, salir }) {
  const destino = path.resolve(carpeta)
  await fs.mkdir(destino, { recursive: true })
  const informe = { cuando: new Date().toISOString(), pasos: [], fallos: [] }

  const capturar = async (ventana, nombre) => {
    if (!ventana || ventana.isDestroyed()) {
      informe.fallos.push(`sin ventana para ${nombre}`)
      return false
    }
    try {
      const imagen = await ventana.webContents.capturePage()
      await fs.writeFile(path.join(destino, `${nombre}.png`), imagen.toPNG())
      return true
    } catch (error) {
      informe.fallos.push(`no se pudo capturar ${nombre}: ${error && error.message ? error.message : error}`)
      return false
    }
  }

  const evaluar = async (ventana, guion) => {
    if (!ventana || ventana.isDestroyed()) return null
    try {
      return await ventana.webContents.executeJavaScript(guion, true)
    } catch (error) {
      informe.fallos.push(`evaluar fallo: ${error && error.message ? error.message : error}`)
      return null
    }
  }

  try {
    await esperar(1500)
    const { app: ventanaApp } = obtenerVentanas()

    await capturar(ventanaApp, '01-app')
    const datosApp = await evaluar(ventanaApp, `(() => {
      const filas = [...document.querySelectorAll('[data-prueba="fila"]')]
      return {
        titulo: document.querySelector('.marca-nombre')?.textContent || '',
        filas: filas.length,
        ocupadas: filas.filter((f) => f.className.includes('ocupado')).length,
        libres: filas.filter((f) => f.className.includes('libre')).length,
        sistema: filas.filter((f) => f.className.includes('sistema')).length,
        puertos: filas.slice(0, 10).map((f) => Number(f.getAttribute('data-puerto'))),
        resumen: (document.querySelector('[data-prueba="resumen"]')?.innerText || '').replace(/\\n+/g, ' ')
      }
    })()`)
    informe.pasos.push({ paso: 'app', datos: datosApp })
    if (!datosApp || datosApp.filas === 0) informe.fallos.push('la lista de puertos salio vacia')
    if (datosApp && datosApp.ocupadas === 0) informe.fallos.push('no se detecto ningun puerto en uso')
    const comfy = await evaluar(ventanaApp, `!!document.querySelector('[data-puerto="8188"]')`)
    informe.pasos.push({ paso: 'puerto-8188', presente: comfy })

    const localPulsado = await evaluar(ventanaApp, `(() => {
      const tab = document.querySelector('[data-filtro="local"]')
      if (!tab) return false
      tab.click()
      return true
    })()`)
    await esperar(500)
    const localDatos = await evaluar(ventanaApp, `(() => {
      const filas = [...document.querySelectorAll('[data-prueba="fila"]')]
      return {
        filas: filas.length,
        puertos: filas.map((f) => Number(f.getAttribute('data-puerto'))),
        cuentaLocal: Number(document.querySelector('.cuenta.local b')?.textContent || '-1')
      }
    })()`)
    informe.pasos.push({ paso: 'filtro-local', pulsado: localPulsado, ...localDatos })
    if (!localPulsado) informe.fallos.push('no se encontro el filtro local')
    if (!localDatos || localDatos.filas === 0) informe.fallos.push('el filtro local salio vacio')
    // El arnes levanta un Vite de verdad en el 5173: ese es el que tiene que salir.
    if (localDatos && !localDatos.puertos.includes(5173)) informe.fallos.push('el 5173 no salio en el filtro local')
    if (localDatos && localDatos.cuentaLocal !== localDatos.filas) informe.fallos.push('el recuento Local de la tarjeta no cuadra con la lista')
    if (localDatos && localDatos.puertos.includes(9010)) informe.fallos.push('una app de fondo salio en Local')
    await capturar(ventanaApp, '11-local')
    await evaluar(ventanaApp, `document.querySelector('[data-filtro="todos"]')?.click()`)
    await esperar(400)

    const pulsada = await evaluar(ventanaApp, `(() => {
      const fila = [...document.querySelectorAll('[data-prueba="fila"]')].find((f) => f.className.includes('ocupado'))
      if (!fila) return null
      fila.click()
      return Number(fila.getAttribute('data-puerto'))
    })()`)
    await esperar(800)
    const detalle = await evaluar(ventanaApp, `(document.querySelector('[data-prueba="detalle"]')?.innerText || '').slice(0, 500)`)
    informe.pasos.push({ paso: 'detalle', puerto: pulsada, texto: detalle })
    if (!detalle) informe.fallos.push('el detalle del puerto no se abrio')
    await esperar(300)
    await capturar(ventanaApp, '02-detail')

    // Tema: solo oscuro y claro. El automatico se retiro porque dejaba la app
    // en blanco al abrirla en un Windows con tema claro.
    const temaAntes = await evaluar(ventanaApp, `document.documentElement.dataset.tema`)
    await evaluar(ventanaApp, `document.querySelector('[data-prueba="boton-tema"]')?.click()`)
    await esperar(600)
    const temaClaro = await evaluar(ventanaApp, `({
      tema: document.documentElement.dataset.tema,
      fondo: getComputedStyle(document.body).backgroundColor
    })`)
    await capturar(ventanaApp, '07-light')
    await evaluar(ventanaApp, `document.querySelector('[data-prueba="boton-tema"]')?.click()`)
    await esperar(600)
    const temaVuelto = await evaluar(ventanaApp, `document.documentElement.dataset.tema`)
    informe.pasos.push({ paso: 'tema', antes: temaAntes, claro: temaClaro, vuelto: temaVuelto })
    if (temaClaro?.tema !== 'claro') informe.fallos.push('el tema claro no se aplico')
    if (temaVuelto !== 'oscuro') informe.fallos.push('el tema no volvio a oscuro')

    await evaluar(ventanaApp, `document.querySelector('[data-prueba="boton-ajustes"]')?.click()`)
    await esperar(500)
    const ajustes = await evaluar(ventanaApp, `(document.querySelector('[data-prueba="dialogo-ajustes"]')?.innerText || '').slice(0, 500)`)
    informe.pasos.push({ paso: 'ajustes', texto: ajustes })
    if (!ajustes) informe.fallos.push('el dialogo de ajustes no se abrio')
    await capturar(ventanaApp, '03-settings')

    // El interruptor del widget: apagarlo debe quitar la barra y encenderlo devolverla.
    const apagadoPulsado = await evaluar(ventanaApp, `(() => {
      const boton = document.querySelector('[data-prueba="interruptor-widget"]')
      if (!boton) return false
      boton.click()
      return true
    })()`)
    await esperar(900)
    const trasApagar = obtenerVentanas()
    const barraApagada = !trasApagar.barra || trasApagar.barra.isDestroyed()
    await evaluar(ventanaApp, `document.querySelector('[data-prueba="interruptor-widget"]')?.click()`)
    await esperar(1200)
    const trasEncender = obtenerVentanas()
    const barraEncendida = !!trasEncender.barra && !trasEncender.barra.isDestroyed()
    informe.pasos.push({ paso: 'interruptor-widget', pulsado: apagadoPulsado, apagada: barraApagada, encendida: barraEncendida })
    if (!apagadoPulsado) informe.fallos.push('no se encontro el interruptor del widget')
    if (!barraApagada) informe.fallos.push('apagar el widget no quito la barra')
    if (!barraEncendida) informe.fallos.push('encender el widget no devolvio la barra')

    // Movimiento libre: el vigilante debe soltar la ventana de la barra y
    // volver a anclarla al apagarlo.
    const librePulsado = await evaluar(ventanaApp, `(() => {
      const boton = document.querySelector('[data-prueba="interruptor-libre"]')
      if (!boton) return false
      boton.click()
      return true
    })()`)
    await esperar(1400)
    const estadoLibre = await evaluar(ventanaApp, `window.puente.nativo()`)
    await evaluar(ventanaApp, `window.puente.accion('barra:mover', { x: 240, y: 240 })`)
    await esperar(500)
    const trasMover = await evaluar(ventanaApp, `window.puente.nativo()`)
    await capturar(ventanaApp, '08-free-move')
    await evaluar(ventanaApp, `document.querySelector('[data-prueba="interruptor-libre"]')?.click()`)
    await esperar(1400)
    const trasAnclar = await evaluar(ventanaApp, `window.puente.nativo()`)
    informe.pasos.push({
      paso: 'movimiento-libre',
      pulsado: librePulsado,
      libre: estadoLibre?.libre,
      ancladoAlSoltar: estadoLibre?.vigilante?.anclado,
      cajaTrasMover: trasMover?.barra,
      ancladoAlVolver: trasAnclar?.vigilante?.anclado
    })
    if (!librePulsado) informe.fallos.push('no se encontro el interruptor de movimiento libre')
    if (estadoLibre?.libre !== true) informe.fallos.push('el movimiento libre no se activo')
    if (estadoLibre?.vigilante?.anclado !== false) informe.fallos.push('el vigilante no solto la ventana')
    if (Math.abs((trasMover?.barra?.y ?? 0) - 240) > 4) informe.fallos.push('la barra no se movio a la posicion pedida')
    if (trasAnclar?.vigilante?.anclado !== true) informe.fallos.push('el vigilante no volvio a anclar la ventana')

    // Idioma: el selector debe cambiar la app al momento.
    const seleccionarIdioma = async (codigo) => evaluar(ventanaApp, `(() => {
      const selector = document.querySelector('[data-prueba="selector-idioma"]')
      if (!selector) return false
      selector.value = '${codigo}'
      selector.dispatchEvent(new Event('change', { bubbles: true }))
      return true
    })()`)
    await seleccionarIdioma('en')
    await esperar(700)
    const tituloIngles = await evaluar(ventanaApp, `document.querySelector('.dialogo-cabecera h2')?.textContent || ''`)
    await capturar(ventanaApp, '09-english')
    await seleccionarIdioma('zh-CN')
    await esperar(700)
    const tituloChino = await evaluar(ventanaApp, `document.querySelector('.dialogo-cabecera h2')?.textContent || ''`)
    await capturar(ventanaApp, '10-chinese')
    await seleccionarIdioma('en')
    await esperar(700)
    const tituloFinal = await evaluar(ventanaApp, `document.querySelector('.dialogo-cabecera h2')?.textContent || ''`)
    informe.pasos.push({ paso: 'idiomas', ingles: tituloIngles, chino: tituloChino, final: tituloFinal })
    if (tituloIngles !== 'Settings') informe.fallos.push(`el ingles no se aplico (${tituloIngles})`)
    if (tituloChino !== '设置') informe.fallos.push(`el chino no se aplico (${tituloChino})`)
    if (tituloFinal !== 'Settings') informe.fallos.push(`no se volvio al ingles (${tituloFinal})`)

    await evaluar(ventanaApp, `document.querySelector('.dialogo .boton-principal')?.click()`)
    await esperar(300)

    // Juego real: una ventana a pantalla completa delante de todo. El vigilante
    // debe ocultar el widget y, al cerrarla, devolverlo.
    if (typeof probarJuego === 'function') {
      const juego = await probarJuego()
      informe.pasos.push({ paso: 'pantalla-completa', ...juego })
      if (!juego.oculto) informe.fallos.push('el widget no se oculto con la ventana a pantalla completa')
      if (!juego.pantallaCompleta) informe.fallos.push('el vigilante no detecto la pantalla completa')
    } else {
      informe.fallos.push('no hay helper para probar la pantalla completa')
    }

    mostrarPanel()
    await esperar(700)
    let panelListo = false
    for (let intento = 0; intento < 14; intento += 1) {
      const { panel } = obtenerVentanas()
      if (panel && !panel.isDestroyed() && panel.isVisible()) { panelListo = true; break }
      // El vigilante puede creer que hay una app a pantalla completa (el propio
      // harness) y esconder el widget. Se reintenta hasta que el escritorio este libre.
      mostrarPanel()
      await esperar(500)
    }
    const { barra, panel } = obtenerVentanas()
    const barraOk = await capturar(barra, '04-bar')
    const panelOk = panelListo ? await capturar(panel, '05-panel') : false
    const datosPanel = panelOk ? await evaluar(panel, `(() => {
      const filas = [...document.querySelectorAll('.pw-fila')]
      return { filas: filas.length, texto: (document.querySelector('.panel-widget')?.innerText || '').slice(0, 400) }
    })()`) : null
    informe.pasos.push({ paso: 'widget', barra: barraOk, panel: panelOk, datos: datosPanel })
    if (!barraOk) informe.fallos.push('no se capturo la barra del widget')
    if (!panelOk) informe.fallos.push('no se capturo el panel del widget')
    if (!datosPanel || datosPanel.filas === 0) informe.fallos.push('el panel del widget salio vacio')

    let panelLocal = null
    let panelFiltro = false
    if (panelOk) {
      panelFiltro = await evaluar(panel, `(() => {
        const tab = document.querySelector('[data-filtro="local"]')
        if (!tab) return false
        tab.click()
        return true
      })()`)
      await esperar(500)
      panelLocal = await evaluar(panel, `(() => {
        const filas = [...document.querySelectorAll('.pw-fila')]
        return { filas: filas.length, texto: (document.querySelector('.panel-widget')?.innerText || '').slice(0, 600) }
      })()`)
      informe.pasos.push({ paso: 'widget-local', pulsado: panelFiltro, ...panelLocal })
      if (!panelFiltro) informe.fallos.push('no se encontro el filtro local del widget')
      if (!panelLocal || panelLocal.filas === 0) informe.fallos.push('el filtro local del widget salio vacio')
      if (panelLocal && !String(panelLocal.texto).includes('5173')) informe.fallos.push('el 5173 no salio en el widget local')
      if (panelLocal && String(panelLocal.texto).includes('9010')) informe.fallos.push('una app de fondo salio en el widget Local')
      const localPanelOk = await capturar(panel, '12-widget-local')
      if (!localPanelOk) informe.fallos.push('no se capturo el widget en local')
      const barraLocalOk = await capturar(barra, '13-bar-local')
      if (!barraLocalOk) informe.fallos.push('no se capturo la barra en local')
    }

    // Los puertos en uso se leen de la propia app, no de una lista fija: en un
    // equipo sin servidores de prueba esa lista cambiaria y la prueba mentiria.
    const ocupadoDatos = await evaluar(ventanaApp, `(() => {
      document.querySelector('[data-filtro="ocupado"]')?.click()
      return true
    })()`)
    await esperar(500)
    const enUso = await evaluar(ventanaApp, `[...document.querySelectorAll('[data-prueba="fila"]')].map((f) => Number(f.getAttribute('data-puerto')))`)

    const freePulsado = await evaluar(ventanaApp, `(() => {
      const tab = document.querySelector('[data-filtro="libre"]')
      if (!tab) return false
      tab.click()
      return true
    })()`)
    await esperar(500)
    const freeDatos = await evaluar(ventanaApp, `(() => {
      const filas = [...document.querySelectorAll('[data-prueba="fila"]')]
      return { filas: filas.length, puertos: filas.map((f) => Number(f.getAttribute('data-puerto'))) }
    })()`)
    informe.pasos.push({ paso: 'filtro-free', pulsado: freePulsado, enUso, ...freeDatos })
    if (!ocupadoDatos || !Array.isArray(enUso)) informe.fallos.push('no se pudo leer el filtro en uso')
    if (!freePulsado) informe.fallos.push('no se encontro el filtro free')
    if (!freeDatos || freeDatos.filas === 0) informe.fallos.push('el filtro free salio vacio')
    const ocupadosEnFree = (freeDatos?.puertos ?? []).filter((puerto) => (enUso ?? []).includes(puerto))
    if (ocupadosEnFree.length > 0) informe.fallos.push(`un puerto en uso salio en free: ${ocupadosEnFree.join(', ')}`)
    await capturar(ventanaApp, '14-free')

    await evaluar(ventanaApp, `(() => {
      const tab = document.querySelector('[data-filtro="todos"]')
      if (!tab) return false
      tab.click()
      return true
    })()`)
    await esperar(400)

    const pinnedPulsado = await evaluar(ventanaApp, `(() => {
      const boton = document.querySelector('[data-prueba="solo-fijados"]')
      if (!boton) return false
      boton.click()
      return true
    })()`)
    await esperar(600)
    const pinnedDatos = await evaluar(ventanaApp, `(() => {
      const filas = [...document.querySelectorAll('[data-prueba="fila"]')]
      const tabs = [...document.querySelectorAll('[data-filtro]')].map((t) => ({
        filtro: t.getAttribute('data-filtro'),
        texto: (t.textContent || '').trim()
      }))
      return { filas: filas.length, puertos: filas.map((f) => Number(f.getAttribute('data-puerto'))), tabs }
    })()`)
    informe.pasos.push({ paso: 'pinned-only', ...pinnedDatos })
    if (!pinnedPulsado) informe.fallos.push('no se encontro el modo pinned')
    if (!pinnedDatos || pinnedDatos.filas !== 5) informe.fallos.push('pinned only no mostro 5')
    if (pinnedDatos && !pinnedDatos.puertos.includes(3000)) informe.fallos.push('el 3000 no salio en pinned')
    await capturar(ventanaApp, '15-pinned')

    informe.ok = informe.fallos.length === 0
    await fs.writeFile(path.join(destino, 'informe.json'), JSON.stringify(informe, null, 2), 'utf8')
  } catch (error) {
    informe.fallos.push(`prueba rota: ${error && error.message ? error.message : error}`)
    informe.ok = false
    try { await fs.writeFile(path.join(destino, 'informe.json'), JSON.stringify(informe, null, 2), 'utf8') } catch { }
  } finally {
    await esperar(300)
    await salir()
  }
}
