import { describe, expect, it } from 'vitest'
import { asesorar, esProcesoSistema, servicioDe } from '../electron/advisor.mjs'

describe('asesor de riesgo', () => {
  it('marca alto un servicio sensible expuesto', () => {
    expect(asesorar({ puerto: 5432, alcance: 'todas' }).riesgo).toBe('alto')
    expect(asesorar({ puerto: 6379, alcance: 'red' }).riesgo).toBe('alto')
    expect(asesorar({ puerto: 9229, alcance: 'todas' }).riesgo).toBe('alto')
  })

  it('deja tranquilo un servicio sensible solo local', () => {
    expect(asesorar({ puerto: 5432, alcance: 'local' }).riesgo).toBe('ok')
  })

  it('marca medio un puerto de desarrollo abierto a todas', () => {
    expect(asesorar({ puerto: 3000, alcance: 'todas' }).riesgo).toBe('medio')
    expect(asesorar({ puerto: 5173, alcance: 'local' }).riesgo).toBe('ok')
  })

  it('marca bajo un servicio de Windows', () => {
    expect(asesorar({ puerto: 135, alcance: 'todas' }).riesgo).toBe('bajo')
    expect(asesorar({ puerto: 445, alcance: 'todas' }).riesgo).toBe('bajo')
  })

  it('marca bajo un programa sin catálogo expuesto', () => {
    expect(asesorar({ puerto: 9999, alcance: 'todas' }).riesgo).toBe('bajo')
    expect(asesorar({ puerto: 9999, alcance: 'local' }).riesgo).toBe('ok')
  })

  it('conoce los servicios del catálogo', () => {
    expect(servicioDe(5173)?.etiqueta).toBe('Vite')
    expect(servicioDe(5432)?.sensible).toBe(true)
    expect(servicioDe(9999)).toBeNull()
  })

  it('reconoce procesos del sistema por nombre o sesión', () => {
    expect(esProcesoSistema('svchost.exe', 1)).toBe(true)
    expect(esProcesoSistema('node.exe', 0)).toBe(true)
    expect(esProcesoSistema('node.exe', 1)).toBe(false)
  })
})
