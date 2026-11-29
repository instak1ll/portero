import { useEffect, useRef, useState } from 'react'
import { Icono } from '../app/iconos'
import { useT } from '../i18n/contexto'
import type { Fila, Paquete } from '../app/tipos'
import { CLAVE_ESTADO, hace, textoAlcance } from '../app/util'

export function Panel({ paquete }: { paquete: Paquete | null }) {
  const { t, idioma } = useT()
  const [confirmando, setConfirmando] = useState<number | null>(null)
  const temporizador = useRef<number | null>(null)

  useEffect(() => {
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') void window.puente.panelCerrar()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])

  const filas = paquete ? paquete.puertos.filter((fila) => fila.estado !== 'libre') : []
  const ocupados = filas.filter((fila) => fila.estado === 'ocupado').length
  const sistema = filas.filter((fila) => fila.estado === 'sistema').length

  const matar = (fila: Fila) => {
    if (confirmando === fila.puerto) {
      setConfirmando(null)
      if (temporizador.current) window.clearTimeout(temporizador.current)
      void window.puente.accion('matar', { pid: fila.pid, puerto: fila.puerto })
      return
    }
    setConfirmando(fila.puerto)
    if (temporizador.current) window.clearTimeout(temporizador.current)
    temporizador.current = window.setTimeout(() => setConfirmando(null), 3200)
  }

  return (
    <section className="panel-widget" data-prueba="panel">
      <header className="pw-cabecera">
        <div className="pw-titulo">
          <h2>{t('widget.titulo')}</h2>
          <span>{paquete ? t('widget.cuenta', { n: ocupados, m: sistema }) : t('titulo.leyendo')}</span>
        </div>
        <div className="pw-cabecera-acciones">
          {paquete ? <span className="pw-hace">{hace(paquete.meta.ultima, idioma)}</span> : null}
          <button type="button" className="pw-cerrar" title={t('widget.cerrar')} onClick={() => void window.puente.panelCerrar()}>
            <Icono nombre="cerrar" tamano={14} />
          </button>
        </div>
      </header>

      <div className="pw-lista">
        {filas.length === 0 ? (
          <div className="pw-vacio">
            <Icono nombre="enchufe" tamano={22} />
            <p>{t('widget.sinNada')}</p>
            <span>{t('widget.sinNadaAyuda')}</span>
          </div>
        ) : (
          filas.map((fila) => (
            <div key={fila.puerto} className={`pw-fila ${fila.estado}`}>
              <span className={`pw-punto ${fila.estado}`} />
              <div className="pw-puerto">
                <b>{fila.puerto}</b>
                <span>{t(CLAVE_ESTADO[fila.estado])}</span>
              </div>
              <div className="pw-detalle">
                <span className="pw-servicio">{fila.servicio?.etiqueta ?? t('comun.sinCatalogo')}</span>
                <span className="pw-proceso">{`${fila.proceso} · ${textoAlcance(fila, t)}`}</span>
              </div>
              <div className="pw-acciones">
                {fila.estado === 'ocupado' ? (
                  <button
                    type="button"
                    className={`pw-matar ${confirmando === fila.puerto ? 'confirmar' : ''}`}
                    title={t('widget.matar')}
                    onClick={() => matar(fila)}
                  >
                    {confirmando === fila.puerto ? t('comun.seguro') : <Icono nombre="cerrar" tamano={12} />}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="pw-abrir"
                  title={t('widget.abrirNavegador')}
                  onClick={() => void window.puente.accion('navegador', { puerto: fila.puerto })}
                >
                  <Icono nombre="externo" tamano={12} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <footer className="pw-pie">
        <button type="button" className="pw-boton" onClick={() => void window.puente.accion('app:abrir')}>
          {t('widget.abrir')}
          <Icono nombre="flecha" tamano={13} />
        </button>
        <span className="pw-nota">{t('widget.nota')}</span>
      </footer>
    </section>
  )
}
