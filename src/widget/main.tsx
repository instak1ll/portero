import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Barra } from './Barra'
import { Panel } from './Panel'
import { ProveedorIdioma } from '../i18n/contexto'
import { resolverIdioma } from '../i18n'
import type { Paquete } from '../app/tipos'
import '../app/estilos.css'
import './widget.css'

const parametros = new URLSearchParams(window.location.search)
const vista = parametros.get('vista') === 'panel' ? 'panel' : 'barra'

// Igual que en la app: el tema llega en la URL para no destellar al abrir.
document.documentElement.dataset.tema = parametros.get('tema') === 'claro' ? 'claro' : 'oscuro'

function Raiz() {
  const [paquete, setPaquete] = useState<Paquete | null>(null)

  useEffect(() => {
    let vivo = true
    const dejarDeEscuchar = window.puente.alDatos((datos) => setPaquete(datos))
    void window.puente.pedirEstado().then((datos) => { if (vivo) setPaquete(datos) })
    return () => { vivo = false; dejarDeEscuchar() }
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
      {vista === 'panel' ? <Panel paquete={paquete} /> : <Barra paquete={paquete} />}
    </ProveedorIdioma>
  )
}

const raiz = document.getElementById('raiz')
if (raiz) createRoot(raiz).render(<Raiz />)
