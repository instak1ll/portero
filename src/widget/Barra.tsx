import { Icono } from '../app/iconos'
import { useT } from '../i18n/contexto'
import type { Paquete } from '../app/tipos'

export function Barra({ paquete }: { paquete: Paquete | null }) {
  const { t } = useT()
  const ocupados = paquete ? paquete.puertos.filter((fila) => fila.estado === 'ocupado').length : 0
  const altos = paquete ? paquete.puertos.filter((fila) => fila.riesgo === 'alto' && fila.estado !== 'libre').length : 0

  const menu = () => {
    void window.puente.menu({
      abrir: t('menu.abrir'),
      enUso: t('menu.enUso', { n: ocupados }),
      ocultar: t('menu.ocultar'),
      quitar: t('menu.quitar'),
      movimientoLibre: t('menu.movimientoLibre'),
      anclar: t('menu.anclar'),
      salir: t('menu.salir')
    })
  }

  return (
    <div
      className="widget-barra"
      data-prueba="barra"
      onClick={() => void window.puente.panelAlternar()}
      onContextMenu={(evento) => { evento.preventDefault(); menu() }}
      title={t('widget.tooltip')}
    >
      <span className="w-agarre" aria-hidden="true" />
      <span className="w-logo"><Icono nombre="enchufe" tamano={14} /></span>
      <span className="w-titulo">{t('widget.titulo')}</span>
      <span className={`w-cuenta ${ocupados > 0 ? 'hay' : ''}`}>
        <span className="w-punto" />
        {t('widget.enUso', { n: ocupados })}
      </span>
      {altos > 0 ? <span className="w-peligro" title={t('widget.riesgoAlto', { n: altos })}>{altos}</span> : null}
      <span className="w-chevron"><Icono nombre="flecha" tamano={13} /></span>
    </div>
  )
}
