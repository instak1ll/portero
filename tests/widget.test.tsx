import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProveedorIdioma } from '../src/i18n/contexto'
import { Barra } from '../src/widget/Barra'
import { Panel } from '../src/widget/Panel'
import { crearPaquete, crearPuente } from './ayuda'

function montarWidget(componente: 'barra' | 'panel') {
  const paquete = crearPaquete()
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
    expect(screen.queryByText('3000')).not.toBeInTheDocument()
    expect(screen.getByText('2 en uso · 1 del sistema')).toBeInTheDocument()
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
