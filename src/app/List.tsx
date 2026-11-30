import { useEffect, useRef, useState } from 'react'
import { Icono } from './icons'
import { useT } from '../i18n/context'
import type { DetalleProceso, Fila } from './types'
import { copiar, CLAVE_ESTADO, CLAVE_RIESGO, textoAlcance, urlDe } from './util'
import { avisoDe } from './notice'

const TIEMPO_CONFIRMA = 3500

export function Lista({ filas, abierto, alAbrir, alFijar, alAvisar, alCongelar, alVerTodos }: {
  filas: Fila[]
  abierto: number | null
  alAbrir: (puerto: number | null) => void
  alFijar: (fila: Fila) => void
  alAvisar: (texto: string, tipo?: 'ok' | 'error') => void
  alCongelar: (filas: Fila[] | null) => void
  // Con el filtro Local por defecto, un equipo sin servidores de desarrollo
  // arranca con la lista vacia. El boton deja volver a todos los puertos.
  alVerTodos?: () => void
}) {
  const { t } = useT()
  const [confirmando, setConfirmando] = useState<number | null>(null)
  const [detalle, setDetalle] = useState<DetalleProceso | null>(null)
  const [trabajando, setTrabajando] = useState(false)
  const temporizador = useRef<number | null>(null)
  const detalleRef = useRef<HTMLDivElement | null>(null)

  const filaAbierta = abierto ? filas.find((f) => f.puerto === abierto) : null
  const pidAbierto = filaAbierta?.pid ?? 0

  useEffect(() => {
    if (!abierto || !pidAbierto) { setDetalle(null); return }
    let vivo = true
    void window.puente.accion('detalle', { pid: pidAbierto }).then((datos) => {
      if (vivo) setDetalle(datos as DetalleProceso | null)
    })
    return () => { vivo = false }
  }, [abierto, pidAbierto])

  useEffect(() => {
    if (!abierto) return
    // Se espera a que el detalle y la ruta del proceso esten montados: la caja de
    // la ruta llega despues y hace crecer el bloque, asi que hay que repetir.
    const reloj = window.setTimeout(() => {
      detalleRef.current?.scrollIntoView({ block: 'end' })
    }, 80)
    return () => window.clearTimeout(reloj)
  }, [abierto, detalle])

  const pedirConfirmacion = (fila: Fila) => {
    if (confirmando === fila.puerto) {
      setConfirmando(null)
      if (temporizador.current) window.clearTimeout(temporizador.current)
      void matar(fila)
      return
    }
    setConfirmando(fila.puerto)
    if (temporizador.current) window.clearTimeout(temporizador.current)
    temporizador.current = window.setTimeout(() => setConfirmando(null), TIEMPO_CONFIRMA)
  }

  const matar = async (fila: Fila) => {
    setTrabajando(true)
    const respuesta = await window.puente.accion('matar', { pid: fila.pid, puerto: fila.puerto }) as { ok?: boolean; mensaje?: string }
    setTrabajando(false)
    if (respuesta && respuesta.ok) {
      alAvisar(t('aviso.procesoCerrado', { proceso: fila.proceso, pid: fila.pid }))
      alAbrir(null)
    } else {
      alAvisar(respuesta?.mensaje ? t('aviso.noSePudo', { mensaje: respuesta.mensaje }) : t('aviso.windowsNoDejo'), 'error')
    }
  }

  if (filas.length === 0) {
    return (
      <div className="vacio" data-prueba="vacio">
        <Icono nombre="buscar2" tamano={26} />
        <p>{t('lista.vacio')}</p>
        <span>{t('lista.vacioAyuda')}</span>
        {alVerTodos ? (
          <button type="button" className="boton-secundario" data-prueba="vacio-ver-todos" onClick={alVerTodos}>
            {t('lista.verTodos')}
          </button>
        ) : null}
      </div>
    )
  }

  return (
    <div className="tabla" onMouseEnter={() => alCongelar(filas)} onMouseLeave={() => alCongelar(null)}>
      <div className="tabla-cabecera" aria-hidden="true">
        <span />
        <span>{t('comun.puerto')}</span>
        <span>{t('comun.proceso')}</span>
        <span>{t('comun.alcance')}</span>
        <span>{t('comun.riesgo')}</span>
        <span>{t('comun.estado')}</span>
        <span />
      </div>
      <ul className="lista-puertos" data-prueba="lista">
        {filas.map((fila) => {
          const aviso = abierto === fila.puerto ? avisoDe(fila, t) : null
          return (
            <li key={fila.puerto} className={`fila-envoltorio ${abierto === fila.puerto ? 'abierta' : ''}`}>
              <div
                className={`fila ${fila.estado} ${fila.fijado ? 'fijada' : ''} ${fila.conexion ? 'conexion' : ''}`}
                data-prueba="fila"
                data-puerto={fila.puerto}
                onClick={() => alAbrir(abierto === fila.puerto ? null : fila.puerto)}
                role="button"
                tabIndex={0}
                onKeyDown={(evento) => {
                  if (evento.key === 'Enter' || evento.key === ' ') {
                    evento.preventDefault()
                    alAbrir(abierto === fila.puerto ? null : fila.puerto)
                  }
                }}
              >
                <button
                  type="button"
                  className={`boton-fijar ${fila.fijado ? 'activo' : ''}`}
                  title={fila.fijado ? t('comun.dejarDeFijar') : t('comun.fijar')}
                  onClick={(evento) => { evento.stopPropagation(); alFijar(fila) }}
                >
                  <Icono nombre="fijar" tamano={13} relleno={fila.fijado} />
                </button>

                <div className="celda puerto-celda">
                  <span className="numero">{fila.puerto}</span>
                  <span className="servicio">{fila.servicio?.etiqueta ?? t('comun.sinCatalogo')}</span>
                </div>

                <div className="celda proceso-celda">
                  <span className="proceso">{fila.estado === 'libre' ? t('lista.nadieEscucha') : fila.proceso}</span>
                  <span className="sub">
                    {fila.estado === 'libre' ? t('lista.libre') : t('comun.pid', { pid: fila.pid })}
                    {fila.docker ? ` · ${fila.docker.contenedor}` : ''}
                    {fila.conexion ? ` · ${t('comun.conexion')}` : ''}
                  </span>
                </div>

                <div className="celda alcance-celda">
                  <span className={`alcance ${fila.alcance}`}>{fila.estado === 'libre' ? '—' : textoAlcance(fila, t)}</span>
                </div>

                <div className="celda riesgo-celda">
                  {fila.riesgo === 'medio' || fila.riesgo === 'alto'
                    ? <span className={`chip-riesgo ${fila.riesgo}`}>{t(fila.riesgo === 'medio' ? 'lista.chipMedio' : 'lista.chipAlto')}</span>
                    : <span className="sutil">—</span>}
                </div>

                <div className="celda estado-celda">
                  <span className={`pastilla ${fila.estado}`}>
                    <span className="punto" />
                    {t(CLAVE_ESTADO[fila.estado])}
                  </span>
                </div>

                <div className="celda accion-celda" onClick={(evento) => evento.stopPropagation()}>
                  {fila.estado === 'ocupado' ? (
                    <button
                      type="button"
                      className={`boton-matar ${confirmando === fila.puerto ? 'confirmar' : ''}`}
                      disabled={trabajando}
                      title={t('lista.matarTitulo')}
                      onClick={() => pedirConfirmacion(fila)}
                    >
                      {confirmando === fila.puerto ? t('comun.seguro') : <Icono nombre="cerrar" tamano={13} />}
                    </button>
                  ) : null}
                </div>
              </div>

              {abierto === fila.puerto && aviso ? (
                <div className="detalle" data-prueba="detalle" ref={detalleRef}>
                  <div className="detalle-cabecera">
                    <div>
                      <span className="detalle-kicker">{t('lista.detalleKicker', { puerto: fila.puerto })}</span>
                      <h3>{fila.servicio?.etiqueta ?? t('lista.sinCatalogar')}</h3>
                    </div>
                    <span className={`chip-riesgo ${fila.riesgo}`}>{t(CLAVE_RIESGO[fila.riesgo])}</span>
                  </div>

                  <p className="detalle-motivo">{aviso.motivo}</p>
                  <p className="detalle-consejo">{aviso.consejo}</p>

                  <div className="rejilla-datos">
                    <div>
                      <span>{t('comun.alcance')}</span>
                      <b>{textoAlcance(fila, t)}</b>
                      <i className="mono">{fila.escuchas.join('  ') || '—'}</i>
                    </div>
                    <div>
                      <span>{t('comun.proceso')}</span>
                      <b>{fila.proceso || '—'}{fila.pid ? ` · ${t('comun.pid', { pid: fila.pid })}` : ''}</b>
                      <i className="mono">{fila.sesion === 0 ? t('comun.sesionServicios') : t('comun.tuSesion')}</i>
                    </div>
                    <div>
                      <span>{t('lista.contenedor')}</span>
                      <b>{fila.docker ? fila.docker.contenedor : t('comun.noEsDocker')}</b>
                      <i className="mono">{fila.docker?.imagen ?? '—'}</i>
                    </div>
                  </div>

                  {detalle ? (
                    <div className="ruta-proceso">
                      <span>{t('comun.ruta')}</span>
                      <code className="mono">{detalle.ruta || t('comun.rutaSinPermisos')}</code>
                      {detalle.comando ? <code className="mono comando">{detalle.comando}</code> : null}
                    </div>
                  ) : null}

                  <div className="acciones-detalle">
                    {fila.estado !== 'libre' && fila.puerto !== 445 && fila.puerto !== 135 ? (
                      <button type="button" className="boton-principal" onClick={() => void window.puente.accion('navegador', { puerto: fila.puerto })}>
                        <Icono nombre="externo" tamano={14} /> {t('lista.abrirNavegador')}
                      </button>
                    ) : null}
                    <button type="button" className="boton-secundario" onClick={() => void copiar(urlDe(fila.puerto)).then((ok) => alAvisar(ok ? t('aviso.urlCopiada') : t('aviso.noSePudoCopiar'), ok ? 'ok' : 'error'))}>
                      <Icono nombre="copiar" tamano={14} /> {t('lista.copiarUrl')}
                    </button>
                    <button type="button" className="boton-secundario" onClick={() => alFijar(fila)}>
                      <Icono nombre="fijar" tamano={14} /> {fila.fijado ? t('comun.dejarDeFijar') : t('comun.fijar')}
                    </button>
                    {fila.estado === 'ocupado' ? (
                      <button type="button" className="boton-peligro" disabled={trabajando} onClick={() => pedirConfirmacion(fila)}>
                        {confirmando === fila.puerto ? t('lista.confirmarTerminar') : t('lista.terminarProceso')}
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
