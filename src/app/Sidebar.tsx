import { useState } from 'react'
import { Icono } from './icons'
import { Interruptor } from './controls'
import { useT } from '../i18n/context'
import type { Fila, Paquete } from './types'
import { esLocalDeDesarrollo } from './util'

export function PanelLateral({ paquete, alFiltrar, alWidget, alLibre, alAdmin }: {
  paquete: Paquete | null
  alFiltrar: (puerto: number | null) => void
  alWidget: (activo: boolean) => void
  alLibre: (libre: boolean) => void
  alAdmin: () => void
}) {
  const { t } = useT()
  const [nuevo, setNuevo] = useState('')
  const ajustes = paquete?.ajustes
  const resumen = paquete?.resumen ?? { total: 0, ocupados: 0, libres: 0, sistema: 0 }
  const filas: Fila[] = paquete?.puertos ?? []
  const fijados = ajustes?.fijados ?? []
  // Local es un subconjunto de En uso: servidores de desarrollo atados a este
  // equipo. Se cuenta aqui con la misma regla que usa el filtro.
  const locales = filas.filter(esLocalDeDesarrollo).length
  const porcentajeLocal = resumen.total > 0 ? (locales / resumen.total) * 100 : 0
  const porcentajeOcupado = resumen.total > 0 ? (Math.max(0, resumen.ocupados - locales) / resumen.total) * 100 : 0

  const estadoDe = (puerto: number) => filas.find((f) => f.puerto === puerto)?.estado ?? 'libre'

  const anadirFijado = () => {
    const numero = Number(nuevo)
    if (!Number.isInteger(numero) || numero < 1 || numero > 65535) return
    void window.puente.accion('ajustes:cambiar', { fijados: [...new Set([...fijados, numero])].sort((a, b) => a - b) })
    setNuevo('')
  }

  const dockerEstado = paquete
    ? paquete.meta.docker === 'con-contenedores' ? t('comun.dockerConectado')
      : paquete.meta.docker === 'no-instalado' ? t('comun.dockerNoInstalado')
        : paquete.meta.docker === 'no-disponible' ? t('comun.dockerParado')
          : t('comun.dockerSinContenedores')
    : t('comun.dockerMirando')

  return (
    <aside className="rail">
      <section className="tarjeta resumen" data-prueba="resumen">
        <div className="tarjeta-cabecera">
          <h2>{t('rail.ahora')}</h2>
          <span className="sutil">{t('rail.vigilados', { n: resumen.total })}</span>
        </div>
        <div className="cuentas">
          <div className="cuenta ocupado">
            <b>{resumen.ocupados}</b>
            <span>{t('comun.enUso')}</span>
          </div>
          <div className="cuenta libre">
            <b>{resumen.libres}</b>
            <span>{t('comun.libres')}</span>
          </div>
          <div className="cuenta sistema">
            <b>{resumen.sistema}</b>
            <span>{t('comun.sistema')}</span>
          </div>
          <div className="cuenta local">
            <b>{locales}</b>
            <span>{t('comun.local')}</span>
          </div>
        </div>
        <div className="barra-distribucion" title={`${t('comun.enUso')} · ${t('comun.local')} ${locales}`}>
          <span className="tramo local" style={{ width: `${porcentajeLocal}%` }} />
          <span className="tramo ocupado" style={{ width: `${porcentajeOcupado}%` }} />
        </div>
      </section>

      <section className="tarjeta">
        <div className="tarjeta-cabecera">
          <h2>{t('rail.fijados')}</h2>
          <span className="sutil">{fijados.length}</span>
        </div>
        <ul className="lista-fijados">
          {fijados.map((puerto) => {
            const estado = estadoDe(puerto)
            const fila = filas.find((f) => f.puerto === puerto)
            return (
              <li key={puerto}>
                <button type="button" className="fijado-boton" onClick={() => alFiltrar(puerto)} title={`${t('comun.puerto')} ${puerto}`}>
                  <span className={`punto ${estado}`} />
                  <span className="mono">{puerto}</span>
                  <span className="fijado-servicio">{fila?.servicio?.etiqueta ?? t('comun.sinCatalogo')}</span>
                </button>
                <button
                  type="button"
                  className="quitar-fijado"
                  title={t('comun.dejarDeFijar')}
                  onClick={() => void window.puente.accion('fijar', { puerto, fijado: false })}
                >
                  ×
                </button>
              </li>
            )
          })}
          {fijados.length === 0 ? <li className="vacio-pequeno">{t('rail.ningunFijado')}</li> : null}
        </ul>
        <div className="anadir-fijado">
          <input
            value={nuevo}
            onChange={(evento) => setNuevo(evento.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
            onKeyDown={(evento) => { if (evento.key === 'Enter') anadirFijado() }}
            placeholder={t('rail.puerto')}
            inputMode="numeric"
            aria-label={t('rail.puerto')}
          />
          <button type="button" onClick={anadirFijado} disabled={!nuevo}>{t('comun.fijar')}</button>
        </div>
      </section>

      <section className="tarjeta">
        <div className="tarjeta-cabecera">
          <h2>{t('rail.widget')}</h2>
        </div>
        <div className="fila-ajuste">
          <div className="fila-ajuste-texto">
            <span>{t('rail.barraTareas')}</span>
            <span className="sutil">{t('rail.despliega')}</span>
          </div>
          <Interruptor activo={ajustes?.widget === true} etiqueta={t('ajustes.mostrarWidget')} alCambiar={alWidget} />
        </div>
        <div className="fila-ajuste">
          <div className="fila-ajuste-texto">
            <span>{t('ajustes.movimientoLibre')}</span>
            <span className="sutil">{t('ajustes.movimientoLibreAyuda')}</span>
          </div>
          <Interruptor activo={ajustes?.barra?.libre === true} etiqueta={t('ajustes.movimientoLibre')} alCambiar={alLibre} />
        </div>
      </section>

      {paquete && !paquete.meta.admin ? (
        <section className="tarjeta aviso-admin" data-prueba="aviso-admin">
          <div className="aviso-cabecera"><Icono nombre="escudo" tamano={16} /><b>{t('rail.sinAdmin')}</b></div>
          <p>{t('rail.sinAdminTexto')}</p>
          <button type="button" className="boton-secundario" onClick={alAdmin}>{t('rail.reiniciarAdmin')}</button>
        </section>
      ) : null}

      <div className="rail-pie">
        <span className="punto-vivo" />
        <span>{dockerEstado}</span>
      </div>
    </aside>
  )
}
