import type { ReactNode } from 'react'

export function Interruptor({ activo, alCambiar, etiqueta, prueba }: { activo: boolean; alCambiar: (valor: boolean) => void; etiqueta: string; prueba?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      data-prueba={prueba}
      className={`interruptor ${activo ? 'si' : ''}`}
      onClick={() => alCambiar(!activo)}
    >
      <span className="bola" />
    </button>
  )
}

export function Campo({ etiqueta, ayuda, children }: { etiqueta: string; ayuda?: string; children: ReactNode }) {
  return (
    <div className="campo">
      <div className="campo-texto">
        <span className="campo-etiqueta">{etiqueta}</span>
        {ayuda ? <span className="campo-ayuda">{ayuda}</span> : null}
      </div>
      {children}
    </div>
  )
}

export function ChipQuitar({ texto, alQuitar }: { texto: string; alQuitar: () => void }) {
  return (
    <span className="chip-quitar">
      {texto}
      <button type="button" aria-label={`Quitar ${texto}`} onClick={alQuitar}>×</button>
    </span>
  )
}
