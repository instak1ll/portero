import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { crearTraductor, esRtl, type Idioma, type Traductor } from './index'

interface ValorIdioma {
  idioma: Idioma
  t: Traductor
  rtl: boolean
}

const VALOR_POR_DEFECTO: ValorIdioma = {
  idioma: 'es',
  t: crearTraductor('es'),
  rtl: false
}

const ContextoIdioma = createContext<ValorIdioma>(VALOR_POR_DEFECTO)

export function useT(): ValorIdioma {
  return useContext(ContextoIdioma)
}

export function ProveedorIdioma({ idioma, children }: { idioma: Idioma; children: ReactNode }) {
  const valor = useMemo<ValorIdioma>(() => ({
    idioma,
    t: crearTraductor(idioma),
    rtl: esRtl(idioma)
  }), [idioma])

  useEffect(() => {
    document.documentElement.lang = idioma
    document.documentElement.dir = valor.rtl ? 'rtl' : 'ltr'
  }, [idioma, valor.rtl])

  return <ContextoIdioma.Provider value={valor}>{children}</ContextoIdioma.Provider>
}
