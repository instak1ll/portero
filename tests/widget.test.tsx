import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProveedorIdioma } from '../src/i18n/context'
import { Barra } from '../src/widget/Bar'
import { Panel } from '../src/widget/Panel'
import { crearFila, crearPaquete, crearPuente } from './helpers'

function montarWidget(componente: 'barra' | 'panel', paquete = crearPaquete()) {
  const entorno = crearPuente(paquete)
  window.puente = entorno.puente as unknown as Window['puente']
  render(
    <ProveedorIdioma idioma="es">
      {componente === 'barra' ? <Barra paquete={paquete} /> : <Panel paquete={paquete} />}
    </ProveedorIdioma>
  )
  return entorno
}

describe('widget', () => {
  it('la barra despliega el panel al pulsarla', async () => {
    const { puente } = montarWidget('barra')
    const usuario = userEvent.setup()
    await usuario.click(document.querySelector('[data-prueba="barra"]') as HTMLElement)
    expect(puente.panelAlternar).toHaveBeenCalled()
    expect(screen.getByText('2 en uso')).toBeInTheDocument()
  })

  it('la barra pide el menú con las etiquetas traducidas', async () => {
    const { puente } = montarWidget('barra')
    fireEvent.contextMenu(document.querySelector('[data-prueba="barra"]') as HTMLElement)
    expect(puente.menu).toHaveBeenCalledWith(expect.objectContaining({
      abrir: 'Abrir Portero',
      movimientoLibre: 'Movimiento libre'
    }))
  })

  it('el panel pinta los puertos en uso', () => {
    montarWidget('panel')
    expect(screen.getByText('5173')).toBeInTheDocument()
    expect(screen.getByText('5432')).toBeInTheDocument()
    expect(screen.getByText('3000')).toBeInTheDocument()
    expect(screen.getByText('2 en uso · 1 del sistema')).toBeInTheDocument()
  })

  it('el panel usa el filtro local compartido por la app', () => {
    const base = crearPaquete()
    const paquete = {
      ...base,
      meta: { ...base.meta, filtro: 'local' },
      puertos: [
        ...base.puertos,
        crearFila({ puerto: 9010, proceso: 'lghub_agent.exe', pid: 300, servicio: null, alcance: 'local', estado: 'ocupado' })
      ]
    }
    montarWidget('panel', paquete)
    expect(screen.getByText('5173')).toBeInTheDocument()
    expect(screen.queryByText('9010')).not.toBeInTheDocument()
    expect(screen.queryByText('5432')).not.toBeInTheDocument()
    expect(screen.queryByText('445')).not.toBeInTheDocument()
    expect(screen.queryByText('3000')).not.toBeInTheDocument()
  })

  it('el panel muestra solo los fijados', () => {
    const base = crearPaquete()
    const paquete = { ...base, meta: { ...base.meta, soloFijados: true } }
    montarWidget('panel', paquete)
    expect(screen.getByText('3000')).toBeInTheDocument()
    expect(screen.queryByText('5173')).not.toBeInTheDocument()
    expect(screen.queryByText('5432')).not.toBeInTheDocument()
  })

  it('el panel cierra con su botón', async () => {
    const { puente } = montarWidget('panel')
    const usuario = userEvent.setup()
    await usuario.click(screen.getByTitle('Cerrar'))
    expect(puente.panelCerrar).toHaveBeenCalled()
  })

  it('el panel pide confirmación antes de matar', async () => {
    const { puente } = montarWidget('panel')
    const usuario = userEvent.setup()
    const boton = screen.getAllByTitle('Terminar el proceso')[0]
    await usuario.click(boton)
    expect(screen.getByText('¿Seguro?')).toBeInTheDocument()
    await usuario.click(boton)
    expect((puente.accion as unknown as { mock: { calls: unknown[][] } }).mock.calls.some(
      ([tipo]) => tipo === 'matar'
    )).toBe(true)
  })
})
