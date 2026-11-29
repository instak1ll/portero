import { describe, expect, it } from 'vitest'
import { DICCIONARIOS, IDIOMAS, crearTraductor, esRtl, normalizarIdioma, resolverIdioma } from '../src/i18n'
import { es } from '../src/i18n/es'

const claves = Object.keys(es).sort()
const marcadores = (texto: string) => [...texto.matchAll(/\{(\w+)\}/g)].map((encontrado) => encontrado[1]).sort()

describe('diccionarios', () => {
  for (const [idioma, diccionario] of Object.entries(DICCIONARIOS)) {
    it(`${idioma} tiene exactamente las mismas claves`, () => {
      expect(Object.keys(diccionario).sort()).toEqual(claves)
    })

    it(`${idioma} no deja textos vacíos`, () => {
      for (const clave of claves) {
        expect(String(diccionario[clave]).trim().length, clave).toBeGreaterThan(0)
      }
    })

    it(`${idioma} conserva los marcadores de cada texto`, () => {
      for (const clave of claves) {
        expect(marcadores(diccionario[clave]), clave).toEqual(marcadores(es[clave]))
      }
    })
  }

  it('la lista de idiomas coincide con los diccionarios', () => {
    expect(IDIOMAS.map((info) => info.codigo).sort()).toEqual(Object.keys(DICCIONARIOS).sort())
  })

  it('no hay nombres de idioma repetidos', () => {
    expect(new Set(IDIOMAS.map((info) => info.nombre)).size).toBe(IDIOMAS.length)
  })
})

describe('detección de idioma', () => {
  it('normaliza variantes regionales', () => {
    expect(normalizarIdioma('es-ES')).toBe('es')
    expect(normalizarIdioma('en_US')).toBe('en')
    expect(normalizarIdioma('pt-BR')).toBe('pt')
    expect(normalizarIdioma('fr-CA')).toBe('fr')
    expect(normalizarIdioma('zh-Hans-CN')).toBe('zh-CN')
    expect(normalizarIdioma('de-AT')).toBe('de')
    expect(normalizarIdioma('ko-KR')).toBe('ko')
  })

  it('devuelve null para idiomas que no tenemos', () => {
    expect(normalizarIdioma('xx-YY')).toBeNull()
    expect(normalizarIdioma('')).toBeNull()
    expect(normalizarIdioma(null)).toBeNull()
  })

  it('prefiere el idioma elegido a mano', () => {
    expect(resolverIdioma('fr', ['es-ES'])).toBe('fr')
    expect(resolverIdioma('zh-CN', ['en-US'])).toBe('zh-CN')
  })

  it('en modo sistema usa la primera lengua que entiende', () => {
    expect(resolverIdioma('sistema', ['en-US', 'es-ES'])).toBe('en')
    expect(resolverIdioma('sistema', ['es-ES', 'en-US'])).toBe('es')
    expect(resolverIdioma('sistema', ['xx-YY', 'de-DE'])).toBe('de')
    expect(resolverIdioma('sistema', ['xx-YY'])).toBe('en')
  })

  it('marca el árabe como derecha a izquierda', () => {
    expect(esRtl('ar')).toBe(true)
    expect(esRtl('en')).toBe(false)
    expect(esRtl('es')).toBe(false)
  })
})

describe('traductor', () => {
  it('traduce y sustituye parámetros', () => {
    expect(crearTraductor('es')('comun.pid', { pid: 7 })).toBe('PID 7')
    expect(crearTraductor('en')('comun.enUso')).toBe('In use')
    expect(crearTraductor('zh-CN')('comun.enUso')).toBe('使用中')
  })

  it('deja el marcador si falta el parámetro', () => {
    expect(crearTraductor('es')('comun.pid')).toBe('PID {pid}')
  })
})
