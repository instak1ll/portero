import { useState } from 'react'
import { Icono } from './iconos'
import { Campo, ChipQuitar, Interruptor } from './controles'
import { useT } from '../i18n/contexto'
import { IDIOMAS, nombreDeIdioma, resolverIdioma } from '../i18n'
import type { Ajustes, Paquete } from './tipos'

const INTERVALOS = [
  { valor: 1000, texto: '1' },
  { valor: 2000, texto: '2' },
  { valor: 3000, texto: '3' },
  { valor: 5000, texto: '5' }
]

export function DialogoAjustes({ paquete, alCerrar, alCambiar, alAdmin }: {
  paquete: Paquete
  alCerrar: () => void
  alCambiar: (cambios: Partial<Ajustes>) => void
  alAdmin: () => void
}) {
  const { t } = useT()
  const ajustes = paquete.ajustes
  const sistema = resolverIdioma('sistema', paquete.meta.idiomasSistema ?? paquete.meta.idiomaSistema)
  const [nuevoFijado, setNuevoFijado] = useState('')
  const [nuevoPropio, setNuevoPropio] = useState('')

  const anadir = (lista: number[], valor: string, campo: 'fijados' | 'propios') => {
    const numero = Number(valor)
    if (!Number.isInteger(numero) || numero < 1 || numero > 65535) return
    alCambiar({ [campo]: [...new Set([...lista, numero])].sort((a, b) => a - b) } as Partial<Ajustes>)
  }

  const quitar = (lista: number[], puerto: number, campo: 'fijados' | 'propios') => {
    alCambiar({ [campo]: lista.filter((p) => p !== puerto) } as Partial<Ajustes>)
  }

  return (
    <div className="capa-dialogo" onMouseDown={(evento) => { if (evento.target === evento.currentTarget) alCerrar() }}>
      <div className="dialogo" role="dialog" aria-modal="true" aria-label={t('ajustes.titulo')} data-prueba="dialogo-ajustes">
        <header className="dialogo-cabecera">
          <div>
            <h2>{t('ajustes.titulo')}</h2>
            <span className="sutil">{t('ajustes.subtitulo')}</span>
          </div>
          <button type="button" className="boton-icono" onClick={alCerrar} title={t('ajustes.cerrar')}>
            <Icono nombre="cerrar" tamano={16} />
          </button>
        </header>

        <div className="dialogo-cuerpo">
          <section className="bloque">
            <h3>{t('ajustes.general')}</h3>
            <Campo etiqueta={t('ajustes.tema')} ayuda={t('ajustes.temaAyuda')}>
              <div className="segmentado pequeno">
                <button
                  type="button"
                  className={ajustes.tema === 'oscuro' ? 'activo' : ''}
                  onClick={() => alCambiar({ tema: 'oscuro' })}
                >
                  <Icono nombre="luna" tamano={13} /> {t('titulo.temaOscuro')}
                </button>
                <button
                  type="button"
                  className={ajustes.tema === 'claro' ? 'activo' : ''}
                  onClick={() => alCambiar({ tema: 'claro' })}
                >
                  <Icono nombre="sol" tamano={13} /> {t('titulo.temaClaro')}
                </button>
              </div>
            </Campo>
            <Campo etiqueta={t('ajustes.idioma')} ayuda={t('ajustes.idiomaAyuda')}>
              <select value={ajustes.idioma} onChange={(evento) => alCambiar({ idioma: evento.target.value })} data-prueba="selector-idioma">
                <option value="sistema">{t('ajustes.idiomaSistema', { idioma: nombreDeIdioma(sistema) })}</option>
                {IDIOMAS.map((info) => (
                  <option key={info.codigo} value={info.codigo}>{info.nombre}</option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta={t('ajustes.frecuencia')} ayuda={t('ajustes.frecuenciaAyuda')}>
              <select value={ajustes.intervalo} onChange={(evento) => alCambiar({ intervalo: Number(evento.target.value) })}>
                {INTERVALOS.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{t('barra.seLee', { n: opcion.texto })}</option>)}
              </select>
            </Campo>
            <Campo etiqueta={t('ajustes.orden')}>
              <select value={ajustes.orden} onChange={(evento) => alCambiar({ orden: evento.target.value as Ajustes['orden'] })}>
                <option value="puerto">{t('ajustes.ordenPuerto')}</option>
                <option value="estado">{t('ajustes.ordenEstado')}</option>
                <option value="nombre">{t('ajustes.ordenNombre')}</option>
              </select>
            </Campo>
            <Campo etiqueta={t('ajustes.verTodos')} ayuda={t('ajustes.verTodosAyuda')}>
              <Interruptor activo={ajustes.verTodos} etiqueta={t('ajustes.verTodos')} alCambiar={(valor) => alCambiar({ verTodos: valor })} />
            </Campo>
            <Campo etiqueta={t('ajustes.conexiones')} ayuda={t('ajustes.conexionesAyuda')}>
              <Interruptor activo={ajustes.incluirConexiones} etiqueta={t('ajustes.conexiones')} alCambiar={(valor) => alCambiar({ incluirConexiones: valor })} />
            </Campo>
          </section>

          <section className="bloque">
            <h3>{t('ajustes.widget')}</h3>
            <Campo etiqueta={t('ajustes.mostrarWidget')} ayuda={t('ajustes.mostrarWidgetAyuda')}>
              <Interruptor prueba="interruptor-widget" activo={ajustes.widget} etiqueta={t('ajustes.mostrarWidget')} alCambiar={(valor) => alCambiar({ widget: valor })} />
            </Campo>
            {ajustes.widget ? (
              <p className="nota">{t('ajustes.widgetArrastra')}</p>
            ) : (
              <p className="nota">{t('ajustes.widgetApagado')}</p>
            )}
            <Campo etiqueta={t('ajustes.movimientoLibre')} ayuda={t('ajustes.movimientoLibreAyuda')}>
              <Interruptor
                prueba="interruptor-libre"
                activo={ajustes.barra.libre}
                etiqueta={t('ajustes.movimientoLibre')}
                alCambiar={(valor) => alCambiar({ barra: { ...ajustes.barra, libre: valor } })}
              />
            </Campo>
            {ajustes.barra.libre ? <p className="nota">{t('ajustes.movimientoLibreNota')}</p> : null}
          </section>

          <section className="bloque">
            <h3>{t('ajustes.fijados')}</h3>
            <p className="nota">{t('ajustes.fijadosAyuda')}</p>
            <div className="chips">
              {ajustes.fijados.map((puerto) => (
                <ChipQuitar key={puerto} texto={String(puerto)} alQuitar={() => quitar(ajustes.fijados, puerto, 'fijados')} />
              ))}
              {ajustes.fijados.length === 0 ? <span className="sutil">{t('rail.ningunFijado')}</span> : null}
            </div>
            <div className="fila-anadir">
              <input
                value={nuevoFijado}
                onChange={(evento) => setNuevoFijado(evento.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
                onKeyDown={(evento) => {
                  if (evento.key === 'Enter') { anadir(ajustes.fijados, nuevoFijado, 'fijados'); setNuevoFijado('') }
                }}
                placeholder="3000"
                inputMode="numeric"
                aria-label={t('ajustes.fijados')}
              />
              <button type="button" className="boton-secundario" onClick={() => { anadir(ajustes.fijados, nuevoFijado, 'fijados'); setNuevoFijado('') }}>{t('comun.anadir')}</button>
            </div>
          </section>

          <section className="bloque">
            <h3>{t('ajustes.propios')}</h3>
            <p className="nota">{t('ajustes.propiosAyuda')}</p>
            <div className="chips">
              {ajustes.propios.map((puerto) => (
                <ChipQuitar key={puerto} texto={String(puerto)} alQuitar={() => quitar(ajustes.propios, puerto, 'propios')} />
              ))}
              {ajustes.propios.length === 0 ? <span className="sutil">{t('comun.ninguno')}</span> : null}
            </div>
            <div className="fila-anadir">
              <input
                value={nuevoPropio}
                onChange={(evento) => setNuevoPropio(evento.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
                onKeyDown={(evento) => {
                  if (evento.key === 'Enter') { anadir(ajustes.propios, nuevoPropio, 'propios'); setNuevoPropio('') }
                }}
                placeholder="8123"
                inputMode="numeric"
                aria-label={t('ajustes.propios')}
              />
              <button type="button" className="boton-secundario" onClick={() => { anadir(ajustes.propios, nuevoPropio, 'propios'); setNuevoPropio('') }}>{t('comun.anadir')}</button>
            </div>
          </section>

          <section className="bloque">
            <h3>{t('ajustes.sistema')}</h3>
            <Campo etiqueta={t('ajustes.arranque')} ayuda={t('ajustes.arranqueAyuda')}>
              <Interruptor activo={ajustes.arranque} etiqueta={t('ajustes.arranque')} alCambiar={(valor) => alCambiar({ arranque: valor })} />
            </Campo>
            <Campo etiqueta={t('ajustes.permisos')} ayuda={paquete.meta.admin ? t('ajustes.admin') : t('ajustes.sinAdmin')}>
              {paquete.meta.admin
                ? <span className="chip-ok">{t('ajustes.administrador')}</span>
                : <button type="button" className="boton-secundario" onClick={alAdmin}><Icono nombre="escudo" tamano={14} /> {t('rail.reiniciarAdmin')}</button>}
            </Campo>
            <Campo etiqueta={t('ajustes.carpetaDatos')} ayuda={t('ajustes.carpetaDatosAyuda')}>
              <button type="button" className="boton-secundario" onClick={() => void window.puente.accion('datos:abrir')}>{t('ajustes.abrirCarpeta')}</button>
            </Campo>
            <p className="nota pequena">{t('ajustes.pie', { version: paquete.meta.version, plataforma: paquete.meta.plataforma })}</p>
          </section>
        </div>

        <footer className="dialogo-pie">
          <button type="button" className="boton-principal" onClick={alCerrar}>{t('comun.hecho')}</button>
        </footer>
      </div>
    </div>
  )
}
