import type { Fila } from './types'
import type { Traductor } from '../i18n'

export interface Aviso {
  motivo: string
  consejo: string
}

// El texto de "por que esta abierto" se compone en la interfaz, en el idioma
// elegido, a partir del riesgo que calcula el proceso principal.
export function avisoDe(fila: Fila, t: Traductor): Aviso {
  if (fila.estado === 'libre') {
    return { motivo: t('lista.libreMotivo'), consejo: t('lista.libreConsejo') }
  }

  const servicio = fila.servicio?.etiqueta ?? ''
  const alcance = fila.alcance === 'local'
    ? t('comun.tuEquipo')
    : fila.alcance === 'red'
      ? t('comun.redLocal')
      : t('comun.todasInterfaces')
  const quien = fila.docker
    ? t('riesgo.quienContenedor', { nombre: fila.docker.contenedor })
    : t('riesgo.quienProceso', { nombre: fila.proceso })
  const desdeFuera = fila.alcance === 'todas'
    ? t('riesgo.desdeFueraTodas')
    : t('riesgo.desdeFueraRed')

  if (fila.riesgo === 'alto') {
    return {
      motivo: t('riesgo.alto.motivo', { servicio, alcance, quien }),
      consejo: t('riesgo.alto.consejo', { desdeFuera })
    }
  }

  if (fila.riesgo === 'medio') {
    return {
      motivo: t('riesgo.medio.motivo', { servicio }),
      consejo: t('riesgo.medio.consejo')
    }
  }

  if (!fila.servicio) {
    if (fila.alcance === 'todas') {
      return {
        motivo: t('riesgo.desconocidoExpuesto.motivo'),
        consejo: t('riesgo.desconocidoExpuesto.consejo')
      }
    }
    return {
      motivo: t('riesgo.desconocidoLocal.motivo'),
      consejo: t('riesgo.desconocidoLocal.consejo')
    }
  }

  if (fila.servicio.tipo === 'sistema') {
    return {
      motivo: t('riesgo.sistema.motivo', { servicio }),
      consejo: t('riesgo.sistema.consejo')
    }
  }

  if (fila.servicio.sensible) {
    return {
      motivo: t('riesgo.local.motivo', { servicio }),
      consejo: t('riesgo.local.consejo')
    }
  }

  return {
    motivo: t('riesgo.servicio.motivo', { servicio, alcance }),
    consejo: t('riesgo.servicio.consejo')
  }
}
