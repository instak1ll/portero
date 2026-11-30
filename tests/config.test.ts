import { describe, expect, it } from 'vitest'
import { aplicarCambios, sanearAjustes } from '../electron/config.mjs'

describe('ajustes', () => {
  it('convierte el tema automático retirado en oscuro', () => {
    expect(sanearAjustes({ tema: 'auto' }).tema).toBe('oscuro')
    expect(sanearAjustes({ tema: 'claro' }).tema).toBe('claro')
  })

  it('sanea el idioma', () => {
    expect(sanearAjustes({}).idioma).toBe('sistema')
    expect(sanearAjustes({ idioma: 'fr-FR' }).idioma).toBe('fr-FR')
    expect(sanearAjustes({ idioma: 'no vale' }).idioma).toBe('sistema')
    expect(sanearAjustes({ idioma: 42 }).idioma).toBe('sistema')
  })

  it('usa los fijados por defecto si no hay lista', () => {
    expect(sanearAjustes({}).fijados).toEqual([3000, 5173, 8080, 5432, 27017])
  })

  it('abre en Local y recuerda el filtro elegido', () => {
    expect(sanearAjustes({}).filtro).toBe('local')
    expect(sanearAjustes({ filtro: 'todos' }).filtro).toBe('todos')
    expect(sanearAjustes({ filtro: 'nada' }).filtro).toBe('local')
    expect(aplicarCambios(sanearAjustes({}), { filtro: 'sistema' }).filtro).toBe('sistema')
    expect(aplicarCambios(sanearAjustes({}), { tema: 'claro' }).filtro).toBe('local')
  })

  it('limpia puertos fuera de rango y duplicados', () => {
    expect(sanearAjustes({ fijados: [0, 70000, 'x', 3000, 3000, 8080] }).fijados).toEqual([3000, 8080])
  })

  it('guarda el movimiento libre y sus coordenadas', () => {
    const ajustes = sanearAjustes({ barra: { x: 240, y: 300, libre: true } })
    expect(ajustes.barra).toEqual({ x: 240, y: 300, libre: true })
    expect(sanearAjustes({ barra: { x: 'x', y: 999999 } }).barra).toEqual({ x: null, y: null, libre: false })
  })

  it('un cambio parcial conserva lo que no toca', () => {
    const base = sanearAjustes({ fijados: [3000], tema: 'oscuro' })
    const cambiado = aplicarCambios(base, { tema: 'claro' })
    expect(cambiado.fijados).toEqual([3000])
    expect(cambiado.tema).toBe('claro')
  })

  it('mezcla la barra en vez de pisarla', () => {
    const base = sanearAjustes({ barra: { x: 100, y: 200, libre: false } })
    const cambiado = aplicarCambios(base, { barra: { libre: true } })
    expect(cambiado.barra).toEqual({ x: 100, y: 200, libre: true })
  })
})
