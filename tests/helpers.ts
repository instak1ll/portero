import { vi } from 'vitest'
import type { Ajustes, Fila, Paquete } from '../src/app/types'

export function crearFila(extra: Partial<Fila> = {}): Fila {
  return {
    puerto: 5173,
    estado: 'ocupado',
    proceso: 'node.exe',
    pid: 100,
    sesion: 1,
    alcance: 'local',
    escuchas: ['127.0.0.1'],
    servicio: { etiqueta: 'Vite', tipo: 'desarrollo', sensible: false },
    docker: null,
    riesgo: 'ok',
    fijado: false,
    comun: true,
    conexion: false,
    ...extra
  }
}

export function crearAjustes(extra: Partial<Ajustes> = {}): Ajustes {
  return {
    version: 1,
    tema: 'oscuro',
    idioma: 'es',
    intervalo: 2000,
    verTodos: false,
    incluirConexiones: false,
    widget: true,
    fijados: [3000, 5173],
    propios: [],
    orden: 'puerto',
    filtro: 'todos',
    barra: { x: null, y: null, libre: false },
    arranque: false,
    ...extra
  }
}

export function crearPaquete(extra: Partial<Paquete> = {}): Paquete {
  const puertos: Fila[] = [
    crearFila(),
    crearFila({
      puerto: 5432,
      proceso: 'postgres.exe',
      pid: 200,
      alcance: 'todas',
      escuchas: ['0.0.0.0'],
      servicio: { etiqueta: 'PostgreSQL', tipo: 'datos', sensible: true },
      riesgo: 'alto'
    }),
    crearFila({
      puerto: 3000,
      estado: 'libre',
      proceso: '',
      pid: 0,
      sesion: null,
      escuchas: [],
      servicio: { etiqueta: 'Node / Next', tipo: 'desarrollo', sensible: false },
      riesgo: 'ok',
      fijado: true
    }),
    crearFila({
      puerto: 445,
      estado: 'sistema',
      proceso: 'System',
      pid: 4,
      sesion: 0,
      alcance: 'todas',
      escuchas: ['0.0.0.0'],
      servicio: { etiqueta: 'SMB', tipo: 'sistema', sensible: false },
      riesgo: 'bajo'
    })
  ]
  return {
    puertos,
    resumen: { total: 4, ocupados: 2, libres: 1, sistema: 1 },
    ajustes: crearAjustes(),
    meta: {
      admin: false,
      intervalo: 2000,
      ultima: Date.now(),
      docker: 'no-instalado',
      version: '1.0.0',
      escuchando: 2,
      sistema: 1,
      plataforma: 'win32',
      idiomaSistema: 'es-ES',
      idiomasSistema: ['es-ES', 'en-US'],
      filtro: 'todos',
      soloFijados: false
    },
    ...extra
  }
}

export function crearPuente(inicial: Paquete) {
  let actual = inicial
  let escucha: ((paquete: Paquete) => void) | null = null
  const acciones: { tipo: string; datos?: unknown }[] = []

  const puente = {
    pedirEstado: vi.fn(async () => actual),
    alDatos: vi.fn((funcion: (paquete: Paquete) => void) => {
      escucha = funcion
      return () => { escucha = null }
    }),
    accion: vi.fn(async (tipo: string, datos?: Record<string, unknown>) => {
      acciones.push({ tipo, datos })
      if (tipo === 'ajustes:cambiar' && datos) {
        const barra = datos.barra && typeof datos.barra === 'object'
          ? { ...actual.ajustes.barra, ...(datos.barra as Record<string, unknown>) }
          : actual.ajustes.barra
        actual = { ...actual, ajustes: { ...actual.ajustes, ...datos, barra } as Ajustes }
        escucha?.(actual)
      }
      if (tipo === 'fijar' && datos) {
        actual = {
          ...actual,
          puertos: actual.puertos.map((fila) => fila.puerto === datos.puerto ? { ...fila, fijado: datos.fijado === true } : fila)
        }
        escucha?.(actual)
      }
      if (tipo === 'fijados:alternar' && datos) {
        actual = { ...actual, meta: { ...actual.meta, soloFijados: datos.activo === true } }
        escucha?.(actual)
      }
      if (tipo === 'detalle') return { ruta: 'C:\\Program Files\\nodejs\\node.exe', comando: 'node server.js', padre: 1, nombre: 'node.exe' }
      return { ok: true }
    }),
    menu: vi.fn(async () => ({ ok: true })),
    etiquetasTray: vi.fn(async () => ({ ok: true })),
    panelAlternar: vi.fn(async () => ({ ok: true })),
    panelCerrar: vi.fn(async () => ({ ok: true })),
    nativo: vi.fn(async () => ({ ok: true, libre: false }))
  }

  return {
    puente,
    acciones,
    emitir: (paquete: Paquete) => { actual = paquete; escucha?.(paquete) },
    actual: () => actual
  }
}
