import type { Clave } from '../i18n'
import type { Fila, FiltroPuertos } from './types'
import { esLocalDeDesarrollo } from './util'

export const FILTROS: { clave: FiltroPuertos; texto: Clave }[] = [
  { clave: 'todos', texto: 'comun.todos' },
  { clave: 'local', texto: 'comun.local' },
  { clave: 'ocupado', texto: 'comun.enUso' },
  { clave: 'libre', texto: 'comun.libres' },
  { clave: 'sistema', texto: 'comun.sistema' }
]

export function filtrarPuertos(filas: Fila[], filtro: FiltroPuertos, soloFijados = false): Fila[] {
  const base = soloFijados ? filas.filter((fila) => fila.fijado) : filas
  if (filtro === 'todos') return base
  if (filtro === 'local') return base.filter(esLocalDeDesarrollo)
  return base.filter((fila) => fila.estado === filtro)
}

export function etiquetaFiltro(filtro: FiltroPuertos): Clave {
  return FILTROS.find((opcion) => opcion.clave === filtro)?.texto ?? 'comun.todos'
}
