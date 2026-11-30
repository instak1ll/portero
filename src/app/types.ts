// Tipos compartidos por la app y el widget.
export type EstadoPuerto = 'libre' | 'ocupado' | 'sistema'
export type FiltroPuertos = 'todos' | 'local' | 'ocupado' | 'libre' | 'sistema'
export type Alcance = 'local' | 'red' | 'todas'
export type Riesgo = 'ok' | 'bajo' | 'medio' | 'alto'
export type Tema = 'oscuro' | 'claro'

export interface ServicioInfo {
  etiqueta: string
  tipo: string
  sensible: boolean
}

export interface DockerInfo {
  contenedor: string
  imagen: string
}

export interface Fila {
  puerto: number
  estado: EstadoPuerto
  proceso: string
  pid: number
  sesion: number | null
  alcance: Alcance
  escuchas: string[]
  servicio: ServicioInfo | null
  docker: DockerInfo | null
  riesgo: Riesgo
  fijado: boolean
  comun: boolean
  conexion: boolean
}

export interface BarraAjustes {
  x: number | null
  y: number | null
  libre: boolean
}

export interface Ajustes {
  version: number
  tema: Tema
  idioma: string
  intervalo: number
  verTodos: boolean
  incluirConexiones: boolean
  widget: boolean
  fijados: number[]
  propios: number[]
  orden: 'puerto' | 'estado' | 'nombre'
  filtro: FiltroPuertos
  barra: BarraAjustes
  arranque: boolean
}

export interface Resumen {
  total: number
  ocupados: number
  libres: number
  sistema: number
}

export interface Meta {
  admin: boolean
  intervalo: number
  ultima: number
  docker: 'sin-comprobar' | 'con-contenedores' | 'sin-contenedores' | 'no-instalado' | 'no-disponible'
  version: string
  escuchando: number
  sistema: number
  plataforma: string
  idiomaSistema: string
  idiomasSistema: string[]
  filtro: FiltroPuertos
  soloFijados: boolean
}

export interface Paquete {
  puertos: Fila[]
  resumen: Resumen
  ajustes: Ajustes
  meta: Meta
}

export interface DetalleProceso {
  ruta: string
  comando: string
  padre: number
  nombre: string
}

export interface EtiquetasMenu {
  abrir: string
  enUso: string
  ocultar: string
  quitar: string
  movimientoLibre: string
  anclar: string
  salir: string
  mostrarOcultar?: string
  widgetBarra?: string
}

export interface Puente {
  pedirEstado(): Promise<Paquete>
  accion(tipo: string, datos?: unknown): Promise<unknown>
  alDatos(funcion: (paquete: Paquete) => void): () => void
  menu(etiquetas?: EtiquetasMenu): Promise<unknown>
  etiquetasTray(etiquetas: EtiquetasMenu): Promise<unknown>
  panelAlternar(): Promise<unknown>
  panelCerrar(): Promise<unknown>
  nativo(): Promise<unknown>
}

declare global {
  interface Window {
    puente: Puente
  }
}
