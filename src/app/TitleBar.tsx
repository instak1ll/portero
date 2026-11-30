import { Icono } from './icons'
import { useT } from '../i18n/context'
import type { Ajustes, Meta } from './types'
import { hace } from './util'

export function BarraTitulo({ meta, ajustes, estado, alAjustes, alTema }: {
  meta: Meta | null
  ajustes: Ajustes | null
  estado?: string
  alAjustes: () => void
  alTema: (tema: Ajustes['tema']) => void
}) {
  const { t, idioma } = useT()
  const tema = ajustes?.tema ?? 'oscuro'
  const siguiente = tema === 'oscuro' ? 'claro' : 'oscuro'
  const iconoTema = tema === 'oscuro' ? 'luna' : 'sol'
  const tituloTema = tema === 'oscuro' ? t('titulo.temaOscuro') : t('titulo.temaClaro')

  return (
    <header className="barra-titulo" data-prueba="barra-titulo">
      <div className="marca">
        <span className="marca-icono"><Icono nombre="enchufe" tamano={17} /></span>
        <span className="marca-nombre">Portero</span>
        <span className="marca-version">v{meta?.version ?? '1.0.0'}</span>
      </div>

      <div className="latido" title={t('titulo.leyendo')}>
        <span className={`punto-vivo ${meta && meta.escuchando > 0 ? 'hay' : ''}`} />
        <span>{estado ?? (meta ? t('titulo.enUso', { n: meta.escuchando }) : t('titulo.leyendo'))}</span>
        {meta ? <span className="latido-sep">·</span> : null}
        {meta ? <span className="latido-hace">{hace(meta.ultima, idioma)}</span> : null}
      </div>

      <div className="controles-ventana">
        <button
          type="button"
          className="boton-icono"
          title={`${tituloTema}. ${t('titulo.cambiarTema')}`}
          data-prueba="boton-tema"
          onClick={() => alTema(siguiente)}
        >
          <Icono nombre={iconoTema} tamano={16} />
        </button>
        <button type="button" className="boton-icono" title={t('titulo.ajustes')} data-prueba="boton-ajustes" onClick={alAjustes}>
          <Icono nombre="ajustes" tamano={16} />
        </button>
        <span className="separador-ventana" />
        <button type="button" className="boton-ventana" title={t('titulo.minimizar')} onClick={() => void window.puente.accion('ventana:minimizar')}>
          <Icono nombre="minimizar" tamano={15} />
        </button>
        <button type="button" className="boton-ventana" title={t('titulo.maximizar')} onClick={() => void window.puente.accion('ventana:maximizar')}>
          <Icono nombre="maximizar" tamano={13} />
        </button>
        <button type="button" className="boton-ventana cerrar" title={t('titulo.cerrar')} onClick={() => void window.puente.accion('ventana:cerrar')}>
          <Icono nombre="cerrar" tamano={15} />
        </button>
      </div>
    </header>
  )
}
