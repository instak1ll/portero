import { describe, expect, it } from 'vitest'
import { metricasDe, posicionPanel, xPermitido, yPermitido } from '../electron/pantalla.mjs'

const monitorPrincipal = { x: 0, y: 0, width: 2560, height: 1440 }
const monitorSecundario = { x: -1920, y: 0, width: 1920, height: 1080 }

describe('barra de tareas', () => {
  it('detecta la barra abajo', () => {
    const bounds = { x: 0, y: 0, width: 2560, height: 1440 }
    const workArea = { x: 0, y: 0, width: 2560, height: 1392 }
    expect(metricasDe(bounds, workArea, 44)).toEqual({ top: 1392, alto: 48 })
  })

  it('detecta la barra arriba', () => {
    const bounds = { x: 0, y: 0, width: 2560, height: 1440 }
    const workArea = { x: 0, y: 48, width: 2560, height: 1392 }
    expect(metricasDe(bounds, workArea, 44)).toEqual({ top: 0, alto: 48 })
  })

  it('usa el borde inferior si no hay barra visible', () => {
    const bounds = { x: 0, y: 0, width: 2560, height: 1440 }
    const workArea = { x: 0, y: 0, width: 2560, height: 1440 }
    expect(metricasDe(bounds, workArea, 44)).toEqual({ top: 1396, alto: 44 })
  })
})

describe('límites de la ventana', () => {
  it('no deja salir de la pantalla principal', () => {
    expect(xPermitido(-500, 236, monitorPrincipal)).toBe(8)
    expect(xPermitido(99999, 236, monitorPrincipal)).toBe(2560 - 236 - 8)
    expect(yPermitido(-50, 44, monitorPrincipal)).toBe(8)
    expect(yPermitido(99999, 44, monitorPrincipal)).toBe(1440 - 44 - 8)
  })

  it('respeta un monitor secundario a la izquierda', () => {
    expect(xPermitido(-2500, 236, monitorSecundario)).toBe(-1920 + 8)
    expect(xPermitido(-1900, 236, monitorSecundario)).toBe(-1900)
    expect(yPermitido(500, 44, monitorSecundario)).toBe(500)
  })
})

describe('posición del panel', () => {
  const base = { pantalla: monitorPrincipal, anchoPanel: 396, altoPanel: 300, hueco: 8 }

  it('lo abre encima del widget', () => {
    const panel = posicionPanel({ ...base, barra: { x: 2020, y: 1392, width: 236, height: 44 } })
    expect(panel.y).toBe(1392 - 300 - 8)
    expect(panel.x).toBe(2020 + 118 - 198)
  })

  it('lo abre debajo si el widget está pegado arriba', () => {
    const panel = posicionPanel({ ...base, barra: { x: 100, y: 10, width: 236, height: 44 } })
    expect(panel.y).toBe(10 + 44 + 8)
  })

  it('no se sale por los lados', () => {
    const izquierda = posicionPanel({ ...base, barra: { x: 8, y: 1392, width: 236, height: 44 } })
    expect(izquierda.x).toBe(8)
    const derecha = posicionPanel({ ...base, barra: { x: 2400, y: 1392, width: 236, height: 44 } })
    expect(derecha.x).toBe(2560 - 396 - 8)
  })

  it('se coloca dentro del monitor secundario', () => {
    const panel = posicionPanel({
      pantalla: monitorSecundario,
      anchoPanel: 396,
      altoPanel: 300,
      hueco: 8,
      barra: { x: -1920 + 100, y: 1040, width: 236, height: 44 }
    })
    expect(panel.x).toBeGreaterThanOrEqual(-1920 + 8)
    expect(panel.x + panel.width).toBeLessThanOrEqual(-1920 + 1920)
  })
})
