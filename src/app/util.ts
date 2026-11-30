import type { Alcance, EstadoPuerto, Fila, Riesgo } from './types'
import type { Clave, Idioma, Traductor } from '../i18n'

export const CLAVE_ESTADO: Record<EstadoPuerto, Clave> = {
  libre: 'comun.libre',
  ocupado: 'comun.enUso',
  sistema: 'comun.sistema'
}

export const CLAVE_RIESGO: Record<Riesgo, Clave> = {
  ok: 'lista.riesgo.ok',
  bajo: 'lista.riesgo.bajo',
  medio: 'lista.riesgo.medio',
  alto: 'lista.riesgo.alto'
}

export function hace(fecha: number, idioma: Idioma): string {
  const segundos = Math.max(0, Math.round((Date.now() - fecha) / 1000))
  try {
    const formato = new Intl.RelativeTimeFormat(idioma, { numeric: 'auto' })
    if (segundos < 60) return formato.format(-segundos, 'second')
    return formato.format(-Math.round(segundos / 60), 'minute')
  } catch {
    return segundos < 60 ? `${segundos} s` : `${Math.round(segundos / 60)} min`
  }
}

export function textoAlcance(fila: { alcance: Alcance }, t: Traductor): string {
  if (fila.alcance === 'local') return t('comun.tuEquipo')
  if (fila.alcance === 'red') return t('comun.redLocal')
  return t('comun.todasInterfaces')
}

export function urlDe(puerto: number): string {
  return puerto === 443 ? `https://localhost:${puerto}` : `http://localhost:${puerto}`
}

const PROCESOS_DESARROLLO = new Set([
  'node.exe', 'python.exe', 'pythonw.exe', 'python3.exe', 'deno.exe', 'bun.exe',
  'php.exe', 'ruby.exe', 'java.exe', 'dotnet.exe', 'go.exe', 'cargo.exe',
  'vite.exe', 'ng.exe', 'next.exe', 'flask.exe', 'uvicorn.exe', 'gunicorn.exe',
  'streamlit.exe'
])

// Local means a development server bound to this machine. Background apps
// (Logitech G Hub, Riot Client, tray agents) are local too, but they are not
// what the user opened, so they are left out.
export function esLocalDeDesarrollo(fila: Fila): boolean {
  if (fila.estado !== 'ocupado' || fila.alcance !== 'local') return false
  if (fila.servicio?.tipo === 'desarrollo') return true
  return PROCESOS_DESARROLLO.has(String(fila.proceso || '').toLowerCase())
}

export async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return false
  }
}

export function ordenar(filas: Fila[], criterio: string): Fila[] {
  const copia = [...filas]
  if (criterio === 'nombre') {
    return copia.sort((a, b) => String(a.proceso || a.servicio?.etiqueta || '').localeCompare(String(b.proceso || b.servicio?.etiqueta || '')))
  }
  if (criterio === 'estado') {
    const peso: Record<EstadoPuerto, number> = { ocupado: 0, sistema: 1, libre: 2 }
    return copia.sort((a, b) => (peso[a.estado] - peso[b.estado]) || (a.puerto - b.puerto))
  }
  return copia.sort((a, b) => a.puerto - b.puerto)
}
