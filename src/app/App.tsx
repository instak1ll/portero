import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BarraTitulo } from './TitleBar'
import { DialogoAjustes } from './Settings'
import { Lista } from './List'
import { PanelLateral } from './Sidebar'
import { Icono } from './icons'
import { ProveedorIdioma, useT } from '../i18n/context'
import { resolverIdioma } from '../i18n'
import type { Ajustes, Fila, FiltroPuertos, Paquete } from './types'
import { esLocalDeDesarrollo, ordenar } from './util'
import { FILTROS, etiquetaFiltro, filtrarPuertos } from './filters'

type Filtro = FiltroPuertos

export default function App() {
  const [paquete, setPaquete] = useState<Paquete | null>(null)

  useEffect(() => {
    let vivo = true
    void window.puente.pedirEstado().then((datos) => { if (vivo) setPaquete(datos) })
    const dejarDeEscuchar = window.puente.alDatos((datos) => setPaquete(datos))
    return () => { vivo = false; dejarDeEscuchar() }
  }, [])

  useEffect(() => {
    // Avisa al proceso principal de que la interfaz ya pinto: hasta entonces la
    // ventana se queda oculta y no se ve el folio blanco del arranque.
    const cuadro = requestAnimationFrame(() => {
      void window.puente.accion('ventana:lista')
    })
    return () => cancelAnimationFrame(cuadro)
  }, [])

  const idioma = resolverIdioma(
    paquete?.ajustes.idioma ?? 'sistema',
    paquete?.meta.idiomasSistema ?? paquete?.meta.idiomaSistema ?? (typeof navigator !== 'undefined' ? navigator.language : 'es')
  )

  useEffect(() => {
    document.documentElement.dataset.tema = paquete?.ajustes.tema === 'claro' ? 'claro' : 'oscuro'
  }, [paquete?.ajustes.tema])

  return (
    <ProveedorIdioma idioma={idioma}>
      <Contenido paquete={paquete} />
    </ProveedorIdioma>
  )
}

function Contenido({ paquete }: { paquete: Paquete | null }) {
  const { t, idioma } = useT()
  const [consulta, setConsulta] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('local')
  const [soloFijados, setSoloFijados] = useState(false)
  const [abierto, setAbierto] = useState<number | null>(null)
  const [ajustesAbiertos, setAjustesAbiertos] = useState(false)
  const [congelado, setCongelado] = useState<Fila[] | null>(null)
  const [aviso, setAviso] = useState<{ texto: string; tipo: 'ok' | 'error' } | null>(null)
  const [, setTictac] = useState(0)
  const buscador = useRef<HTMLInputElement>(null)
  const avisoReloj = useRef<number | null>(null)

  useEffect(() => {
    const remoto = paquete?.meta.filtro
    if (remoto && remoto !== filtro) setFiltro(remoto)
  }, [paquete?.meta.filtro])

  useEffect(() => {
    const remoto = paquete?.meta.soloFijados
    if (typeof remoto === 'boolean' && remoto !== soloFijados) setSoloFijados(remoto)
  }, [paquete?.meta.soloFijados])

  useEffect(() => {
    const reloj = window.setInterval(() => setTictac((n) => n + 1), 1000)
    return () => window.clearInterval(reloj)
  }, [])

  const avisar = useCallback((texto: string, tipo: 'ok' | 'error' = 'ok') => {
    setAviso({ texto, tipo })
    if (avisoReloj.current) window.clearTimeout(avisoReloj.current)
    avisoReloj.current = window.setTimeout(() => setAviso(null), 4200)
  }, [])

  const cambiarAjustes = useCallback((cambios: Partial<Ajustes>) => {
    void window.puente.accion('ajustes:cambiar', cambios)
  }, [])

  // La bandeja y el menu de la barra viven en el proceso principal: la interfaz
  // les manda las etiquetas ya traducidas.
  useEffect(() => {
    if (!paquete) return
    void window.puente.etiquetasTray({
      abrir: t('menu.abrir'),
      enUso: t('menu.enUso', { n: paquete.resumen.ocupados }),
      ocultar: t('menu.ocultar'),
      quitar: t('menu.quitar'),
      movimientoLibre: t('menu.movimientoLibre'),
      anclar: t('menu.anclar'),
      salir: t('menu.salir'),
      mostrarOcultar: t('menu.mostrarOcultar'),
      widgetBarra: t('menu.widgetBarra')
    })
  }, [idioma, paquete, t])

  const filasBase = useMemo(() => paquete?.puertos ?? [], [paquete])

  const filas = useMemo(() => {
    const texto = consulta.trim().toLowerCase()
    const filtradas = filtrarPuertos(filasBase, filtro, soloFijados).filter((fila) => {
      if (!texto) return true
      return String(fila.puerto).includes(texto)
        || (fila.proceso || '').toLowerCase().includes(texto)
        || (fila.servicio?.etiqueta || '').toLowerCase().includes(texto)
        || (fila.docker?.contenedor || '').toLowerCase().includes(texto)
    })
    return ordenar(filtradas, paquete?.ajustes.orden ?? 'puerto')
  }, [filasBase, consulta, filtro, soloFijados, paquete?.ajustes.orden])

  useEffect(() => { setCongelado(null) }, [consulta, filtro, soloFijados, paquete?.ajustes.orden])

  useEffect(() => {
    const alTeclear = (evento: KeyboardEvent) => {
      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
        evento.preventDefault()
        buscador.current?.focus()
        buscador.current?.select()
        return
      }
      if (evento.key === 'Escape') {
        if (ajustesAbiertos) { setAjustesAbiertos(false); return }
        if (abierto) { setAbierto(null); return }
        if (consulta) setConsulta('')
      }
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [ajustesAbiertos, abierto, consulta])

  const cuentas = useMemo((): Record<Filtro, number> => {
    const base: Record<Filtro, number> = { todos: 0, local: 0, ocupado: 0, libre: 0, sistema: 0 }
    const conjunto = soloFijados ? filasBase.filter((fila) => fila.fijado) : filasBase
    base.todos = conjunto.length
    for (const fila of conjunto) {
      base[fila.estado] += 1
      if (esLocalDeDesarrollo(fila)) base.local += 1
    }
    return base
  }, [filasBase, soloFijados])

  const visibles = congelado ?? filas
  const estadoFiltro = soloFijados
    ? `${t('comun.fijados')} · ${cuentas.todos}`
    : filtro === 'todos'
      ? t('titulo.enUso', { n: paquete?.resumen.ocupados ?? 0 })
      : `${t(etiquetaFiltro(filtro))} · ${cuentas[filtro]}`
  const dockerEstado = paquete
    ? paquete.meta.docker === 'con-contenedores' ? t('comun.dockerConectado')
      : paquete.meta.docker === 'no-instalado' ? t('comun.dockerNoInstalado')
        : paquete.meta.docker === 'no-disponible' ? t('comun.dockerParado')
          : t('comun.dockerSinContenedores')
    : t('comun.dockerMirando')
  const dockerSinMarca = dockerEstado.replace(/^Docker\s*/i, '')

  return (
    <div className="app">
      <BarraTitulo
        meta={paquete?.meta ?? null}
        ajustes={paquete?.ajustes ?? null}
        estado={estadoFiltro}
        alAjustes={() => setAjustesAbiertos(true)}
        alTema={(siguiente) => cambiarAjustes({ tema: siguiente })}
      />

      {paquete ? (
        <div className="cuerpo">
          <PanelLateral
            paquete={paquete}
            alFiltrar={(puerto) => { setConsulta(puerto ? String(puerto) : '') }}
            alWidget={(activo) => cambiarAjustes({ widget: activo })}
            alLibre={(libre) => cambiarAjustes({ barra: { ...paquete.ajustes.barra, libre } })}
            alAdmin={() => void window.puente.accion('admin')}
          />

          <main className="principal">
            <div className="herramientas">
              <label className="buscador">
                <Icono nombre="buscar" tamano={15} />
                <input
                  ref={buscador}
                  value={consulta}
                  onChange={(evento) => setConsulta(evento.target.value)}
                  placeholder={t('barra.buscar')}
                  aria-label={t('barra.buscar')}
                />
                {consulta
                  ? <button type="button" className="limpiar" onClick={() => setConsulta('')} aria-label={t('barra.limpiar')}><Icono nombre="cerrar" tamano={13} /></button>
                  : <kbd>Ctrl K</kbd>}
              </label>

              <div className="segmentado" role="tablist" aria-label={t('comun.estado')}>
                {FILTROS.map((opcion) => (
                  <button
                    key={opcion.clave}
                    type="button"
                    role="tab"
                    data-filtro={opcion.clave}
                    aria-selected={filtro === opcion.clave}
                    className={filtro === opcion.clave ? 'activo' : ''}
                    onClick={() => {
                      setFiltro(opcion.clave)
                      void window.puente.accion('filtro:cambiar', { filtro: opcion.clave })
                    }}
                  >
                    {t(opcion.texto)}
                    <span className="cuenta-filtro">{cuentas[opcion.clave]}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`boton-toggle ${soloFijados ? 'activo' : ''}`}
                data-prueba="solo-fijados"
                onClick={() => {
                  const siguiente = !soloFijados
                  setSoloFijados(siguiente)
                  void window.puente.accion('fijados:alternar', { activo: siguiente })
                }}
                title={t('comun.fijados')}
              >
                <span className="punto-toggle" />
                {t('comun.fijados')}
              </button>

              <button
                type="button"
                className={`boton-toggle ${paquete.ajustes.verTodos ? 'activo' : ''}`}
                onClick={() => cambiarAjustes({ verTodos: !paquete.ajustes.verTodos })}
                title={t('barra.verTodosTitulo')}
              >
                <span className="punto-toggle" />
                {t('barra.verTodos')}
              </button>
            </div>

            <div className="barra-lista">
              <span className="sutil">
                {visibles.length === 1
                  ? t('barra.puerto')
                  : t('barra.puertos', { n: visibles.length })}
                {consulta ? ` ${t('barra.con', { q: consulta })}` : ''}
              </span>
              <span className="sutil">
                {t('barra.seLee', { n: Math.round(paquete.ajustes.intervalo / 1000) })}
                <span className="separador-dato" />
                {t('barra.docker', { estado: dockerSinMarca })}
              </span>
            </div>

            <Lista
              filas={visibles}
              abierto={abierto}
              alAbrir={setAbierto}
              alFijar={(fila) => void window.puente.accion('fijar', { puerto: fila.puerto, fijado: !fila.fijado })}
              alAvisar={avisar}
              alCongelar={setCongelado}
              alVerTodos={filtro !== 'todos' && !consulta
                ? () => {
                  setFiltro('todos')
                  void window.puente.accion('filtro:cambiar', { filtro: 'todos' })
                }
                : undefined}
            />
          </main>
        </div>
      ) : (
        <div className="cargando">
          <span className="girador" />
          <p>{t('lista.cargando')}</p>
        </div>
      )}

      {aviso ? <div className={`aviso-flotante ${aviso.tipo}`} role="status">{aviso.texto}</div> : null}

      {ajustesAbiertos && paquete ? (
        <DialogoAjustes
          paquete={paquete}
          alCerrar={() => setAjustesAbiertos(false)}
          alCambiar={cambiarAjustes}
          alAdmin={() => void window.puente.accion('admin')}
        />
      ) : null}
    </div>
  )
}
