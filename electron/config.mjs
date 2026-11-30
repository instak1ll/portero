// Ajustes de Portero: valores por defecto y saneado.
// Todo lo que llega del disco se valida aqui antes de usarse.

export const FIJADOS_POR_DEFECTO = [3000, 5173, 8080, 5432, 27017]

export const AJUSTES_POR_DEFECTO = {
  version: 1,
  tema: 'oscuro',
  idioma: 'sistema',
  intervalo: 2000,
  verTodos: true,
  incluirConexiones: false,
  widget: true,
  fijados: [...FIJADOS_POR_DEFECTO],
  propios: [],
  orden: 'puerto',
  // Al instalar, la app abre en Local: los servidores de desarrollo de este
  // equipo. El usuario puede cambiar a Todos, En uso, Libres o Sistema y la
  // eleccion se queda guardada.
  filtro: 'local',
  barra: { x: null, y: null, libre: false },
  arranque: false
}

const ORDENES = new Set(['puerto', 'estado', 'nombre'])
const FILTROS = new Set(['todos', 'local', 'ocupado', 'libre', 'sistema'])

function numero(valor, minimo, maximo, porDefecto) {
  const n = Number(valor)
  if (!Number.isFinite(n)) return porDefecto
  return Math.min(maximo, Math.max(minimo, Math.round(n)))
}

function listaDePuertos(bruto, maximo) {
  if (!Array.isArray(bruto)) return []
  const vistos = new Set()
  const salida = []
  for (const valor of bruto) {
    const puerto = Number(valor)
    if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) continue
    if (vistos.has(puerto)) continue
    vistos.add(puerto)
    salida.push(puerto)
    if (salida.length >= maximo) break
  }
  return salida.sort((a, b) => a - b)
}

function coordenada(valor) {
  const n = Number(valor)
  if (!Number.isFinite(n) || n < -100000 || n > 100000) return null
  return Math.round(n)
}

// El tema automatico se retiro: seguia a Windows y dejaba la app en blanco al
// abrirla. Un 'auto' guardado de la version anterior se convierte en oscuro.
function sanearTema(valor) {
  return valor === 'claro' ? 'claro' : 'oscuro'
}

function sanearIdioma(valor) {
  if (typeof valor !== 'string') return 'sistema'
  if (valor === 'sistema') return 'sistema'
  if (/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(valor)) return valor
  return 'sistema'
}

export function sanearAjustes(bruto) {
  const entrada = bruto && typeof bruto === 'object' && !Array.isArray(bruto) ? bruto : {}
  const barra = entrada.barra && typeof entrada.barra === 'object' ? entrada.barra : {}
  return {
    version: 1,
    tema: sanearTema(entrada.tema),
    idioma: sanearIdioma(entrada.idioma),
    intervalo: numero(entrada.intervalo, 1000, 10000, AJUSTES_POR_DEFECTO.intervalo),
    verTodos: entrada.verTodos === undefined ? AJUSTES_POR_DEFECTO.verTodos : entrada.verTodos === true,
    incluirConexiones: entrada.incluirConexiones === true,
    widget: entrada.widget !== false,
    fijados: entrada.fijados === undefined ? [...FIJADOS_POR_DEFECTO] : listaDePuertos(entrada.fijados, 40),
    propios: listaDePuertos(entrada.propios, 40),
    orden: ORDENES.has(entrada.orden) ? entrada.orden : AJUSTES_POR_DEFECTO.orden,
    filtro: FILTROS.has(entrada.filtro) ? entrada.filtro : AJUSTES_POR_DEFECTO.filtro,
    barra: {
      x: coordenada(barra.x),
      y: coordenada(barra.y),
      libre: barra.libre === true
    },
    arranque: entrada.arranque === true
  }
}

// Cambios parciales desde la interfaz: se aplican sobre el estado actual y se
// vuelven a sanear, para que una accion no pueda dejar el archivo raro.
export function aplicarCambios(actuales, cambios) {
  const base = sanearAjustes(actuales)
  const entrada = cambios && typeof cambios === 'object' ? cambios : {}
  const mezcla = { ...base, ...entrada }
  if (entrada.barra && typeof entrada.barra === 'object') mezcla.barra = { ...base.barra, ...entrada.barra }
  if (entrada.fijados === undefined) mezcla.fijados = base.fijados
  if (entrada.propios === undefined) mezcla.propios = base.propios
  return sanearAjustes(mezcla)
}
