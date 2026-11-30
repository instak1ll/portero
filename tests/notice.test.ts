import { describe, expect, it } from 'vitest'
import { avisoDe } from '../src/app/notice'
import { crearTraductor } from '../src/i18n'
import { crearFila } from './helpers'

const t = crearTraductor('es')

describe('aviso de un puerto', () => {
  it('explica un puerto libre', () => {
    const aviso = avisoDe(crearFila({ estado: 'libre', proceso: '', pid: 0 }), t)
    expect(aviso.motivo).toContain('Nadie escucha')
    expect(aviso.consejo).toContain('aparecerá solo')
  })

  it('explica el riesgo alto con el alcance y el contenedor', () => {
    const aviso = avisoDe(crearFila({
      riesgo: 'alto',
      alcance: 'todas',
      servicio: { etiqueta: 'PostgreSQL', tipo: 'datos', sensible: true },
      docker: { contenedor: 'db', imagen: 'postgres:16' }
    }), t)
    expect(aviso.motivo).toContain('PostgreSQL')
    expect(aviso.motivo).toContain('todas las interfaces')
    expect(aviso.motivo).toContain('el contenedor db')
    expect(aviso.consejo).toContain('cualquier equipo de la red')
  })

  it('explica un servicio de Windows', () => {
    const aviso = avisoDe(crearFila({
      riesgo: 'bajo',
      alcance: 'todas',
      servicio: { etiqueta: 'SMB', tipo: 'sistema', sensible: false }
    }), t)
    expect(aviso.motivo).toContain('servicio de Windows')
    expect(aviso.consejo).toContain('Servicios de Windows')
  })

  it('explica un servicio sensible que solo escucha local', () => {
    const aviso = avisoDe(crearFila({
      riesgo: 'ok',
      alcance: 'local',
      servicio: { etiqueta: 'PostgreSQL', tipo: 'datos', sensible: true }
    }), t)
    expect(aviso.motivo).toContain('127.0.0.1')
  })

  it('explica un programa sin catálogo expuesto y local', () => {
    const expuesto = avisoDe(crearFila({ servicio: null, alcance: 'todas', riesgo: 'bajo' }), t)
    expect(expuesto.motivo).toContain('sin catalogar')
    expect(expuesto.consejo).toContain('qué programa')
    const local = avisoDe(crearFila({ servicio: null, alcance: 'local', riesgo: 'ok' }), t)
    expect(local.motivo).toContain('solo en tu equipo')
  })

  it('traduce el aviso al chino', () => {
    const aviso = avisoDe(crearFila({
      riesgo: 'alto',
      alcance: 'todas',
      servicio: { etiqueta: 'PostgreSQL', tipo: 'datos', sensible: true }
    }), crearTraductor('zh-CN'))
    expect(aviso.motivo).toContain('PostgreSQL')
    expect(aviso.consejo).toContain('127.0.0.1')
  })
})
