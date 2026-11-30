import { describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/app/App'
import { crearFila, crearPaquete, crearPuente } from './helpers'

function montar(paquete = crearPaquete()) {
  const entorno = crearPuente(paquete)
  window.puente = entorno.puente as unknown as Window['puente']
  render(<App />)
  return entorno
}

async function esperarFilas(cantidad = 4) {
  await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(cantidad))
}

describe('aplicación', () => {
  it('pinta la lista, el resumen y las etiquetas de la bandeja', async () => {
    const { puente } = montar()
    await esperarFilas()
    expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(4)
    expect(document.querySelector('[data-prueba="resumen"]')?.textContent).toContain('Ahora mismo')
    expect(puente.etiquetasTray).toHaveBeenCalledWith(expect.objectContaining({ abrir: 'Abrir Portero' }))
  })

  it('filtra por estado', async () => {
    montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    await usuario.click(screen.getByRole('tab', { name: /En uso/ }))
    await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(2))
    await usuario.click(screen.getByRole('tab', { name: /Libres/ }))
    await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(1))
  })

  it('shows only the local dev servers', async () => {
    const base = crearPaquete()
    const paquete = {
      ...base,
      puertos: [
        ...base.puertos,
        crearFila({ puerto: 9010, proceso: 'lghub_agent.exe', pid: 300, servicio: null, alcance: 'local', estado: 'ocupado' })
      ]
    }
    montar(paquete)
    await esperarFilas(5)
    const usuario = userEvent.setup()
    await usuario.click(screen.getByRole('tab', { name: /Local/ }))
    await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(1))
    expect(document.querySelector('[data-puerto="5173"]')).toBeInTheDocument()
    expect(document.querySelector('[data-puerto="9010"]')).not.toBeInTheDocument()
    expect(document.querySelector('[data-puerto="5432"]')).not.toBeInTheDocument()
  })

  it('abre el detalle con la ruta del proceso', async () => {
    montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    await usuario.click(document.querySelector('[data-puerto="5173"]') as HTMLElement)
    expect(await screen.findByText(/Por qué está abierto el 5173/)).toBeInTheDocument()
    expect(await screen.findByText('C:\\Program Files\\nodejs\\node.exe')).toBeInTheDocument()
    expect(screen.getByText('127.0.0.1')).toBeInTheDocument()
  })

  it('cambia de tema sin pasar por el automático', async () => {
    montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    const boton = document.querySelector('[data-prueba="boton-tema"]') as HTMLElement
    expect(boton).toBeInTheDocument()
    await usuario.click(boton)
    await waitFor(() => expect(document.documentElement.dataset.tema).toBe('claro'))
    await usuario.click(boton)
    await waitFor(() => expect(document.documentElement.dataset.tema).toBe('oscuro'))
  })

  it('cambia el idioma a inglés y a chino desde Ajustes', async () => {
    montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    await usuario.click(document.querySelector('[data-prueba="boton-ajustes"]') as HTMLElement)
    const selector = document.querySelector('[data-prueba="selector-idioma"]') as HTMLSelectElement
    await usuario.selectOptions(selector, 'en')
    expect(await screen.findByText('Settings')).toBeInTheDocument()
    expect(screen.getByText('Right now')).toBeInTheDocument()
    await usuario.selectOptions(selector, 'zh-CN')
    expect(await screen.findByText('设置')).toBeInTheDocument()
    expect(screen.getByText('当前')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('zh-CN')
    await usuario.selectOptions(selector, 'es')
    expect(await screen.findByText('Ajustes')).toBeInTheDocument()
  })

  it('marca el árabe como derecha a izquierda', async () => {
    montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    await usuario.click(document.querySelector('[data-prueba="boton-ajustes"]') as HTMLElement)
    const selector = document.querySelector('[data-prueba="selector-idioma"]') as HTMLSelectElement
    await usuario.selectOptions(selector, 'ar')
    await waitFor(() => expect(document.documentElement.dir).toBe('rtl'))
    expect(document.documentElement.lang).toBe('ar')
  })

  it('apaga y enciende el widget desde Ajustes', async () => {
    const { puente } = montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    await usuario.click(document.querySelector('[data-prueba="boton-ajustes"]') as HTMLElement)
    const interruptor = document.querySelector('[data-prueba="interruptor-widget"]') as HTMLElement
    await usuario.click(interruptor)
    expect((puente.accion as unknown as { mock: { calls: unknown[][] } }).mock.calls.some(
      ([tipo, datos]) => tipo === 'ajustes:cambiar' && (datos as { widget?: boolean }).widget === false
    )).toBe(true)
  })

  it('activa el movimiento libre del widget', async () => {
    const { puente } = montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    await usuario.click(document.querySelector('[data-prueba="boton-ajustes"]') as HTMLElement)
    const interruptor = document.querySelector('[data-prueba="interruptor-libre"]') as HTMLElement
    await usuario.click(interruptor)
    expect((puente.accion as unknown as { mock: { calls: unknown[][] } }).mock.calls.some(
      ([tipo, datos]) => tipo === 'ajustes:cambiar' && (datos as { barra?: { libre?: boolean } }).barra?.libre === true
    )).toBe(true)
  })

  it('muestra solo los fijados con el modo Pinned', async () => {
    montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    await usuario.click(screen.getByRole('button', { name: /Fijados/ }))
    await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(1))
    expect(document.querySelector('[data-puerto="3000"]')).toBeInTheDocument()
  })

  it('enseña el recuento Local en la tarjeta de ahora mismo', async () => {
    montar()
    await esperarFilas()
    const resumen = document.querySelector('[data-prueba="resumen"]') as HTMLElement
    const cuentas = [...resumen.querySelectorAll('.cuenta')].map((cuenta) => cuenta.textContent ?? '')
    expect(cuentas.some((texto) => texto.includes('Local'))).toBe(true)
    // De los cuatro puertos de prueba, solo el 5173 es un servidor de desarrollo local.
    expect(cuentas.some((texto) => texto.startsWith('1') && texto.includes('Local'))).toBe(true)
  })

  it('arranca en Local y deja cambiar a Todos', async () => {
    const base = crearPaquete()
    const paquete = {
      ...base,
      ajustes: { ...base.ajustes, filtro: 'local' as const },
      meta: { ...base.meta, filtro: 'local' as const }
    }
    montar(paquete)
    await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(1))
    expect(document.querySelector('[data-puerto="5173"]')).toBeInTheDocument()
    const usuario = userEvent.setup()
    await usuario.click(screen.getByRole('tab', { name: /Todos/ }))
    await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(4))
  })

  it('en Local vacio ofrece volver a Todos', async () => {
    const base = crearPaquete()
    const puertos = base.puertos.filter((fila) => fila.puerto !== 5173)
    const paquete = {
      ...base,
      puertos,
      resumen: { total: 3, ocupados: 1, libres: 1, sistema: 1 },
      ajustes: { ...base.ajustes, filtro: 'local' as const },
      meta: { ...base.meta, filtro: 'local' as const }
    }
    montar(paquete)
    const boton = await screen.findByRole('button', { name: /Ver todos los puertos/ })
    expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(0)
    const usuario = userEvent.setup()
    await usuario.click(boton)
    await waitFor(() => expect(document.querySelectorAll('[data-prueba="fila"]')).toHaveLength(3))
  })

  it('fija un puerto desde la estrella', async () => {
    const { puente } = montar()
    await esperarFilas()
    const usuario = userEvent.setup()
    const boton = document.querySelector('[data-puerto="5432"] .boton-fijar') as HTMLElement
    await usuario.click(boton)
    expect((puente.accion as unknown as { mock: { calls: unknown[][] } }).mock.calls.some(
      ([tipo]) => tipo === 'fijar'
    )).toBe(true)
  })
})
