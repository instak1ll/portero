// Geometria pura del widget. Trabaja con cajas {x, y, width, height}, igual que
// las pantallas de Electron, para poder probar multi-monitor y barra arriba sin
// hardware.

export function metricasDe(bounds, workArea, altoBarra) {
  const altoInferior = (bounds.y + bounds.height) - (workArea.y + workArea.height)
  if (altoInferior >= 30 && altoInferior <= 120) {
    return { top: bounds.y + bounds.height - altoInferior, alto: altoInferior }
  }
  const altoSuperior = workArea.y - bounds.y
  if (altoSuperior >= 30 && altoSuperior <= 120) {
    return { top: bounds.y, alto: altoSuperior }
  }
  return { top: workArea.y + workArea.height - altoBarra, alto: altoBarra }
}

export function xPermitido(x, ancho, pantalla) {
  const minimo = pantalla.x + 8
  const maximo = pantalla.x + pantalla.width - ancho - 8
  return Math.round(Math.min(Math.max(Number(x) || 0, minimo), Math.max(minimo, maximo)))
}

export function yPermitido(y, alto, pantalla) {
  const minimo = pantalla.y + 8
  const maximo = pantalla.y + pantalla.height - alto - 8
  return Math.round(Math.min(Math.max(Number(y) || 0, minimo), Math.max(minimo, maximo)))
}

// Coloca el panel encima del widget. Si no cabe arriba (widget pegado al borde
// superior), lo abre debajo. Siempre dentro de la pantalla que toca.
export function posicionPanel({ barra, pantalla, anchoPanel, altoPanel, hueco = 8 }) {
  const centro = barra.x + barra.width / 2
  const minimoX = pantalla.x + 8
  const maximoX = pantalla.x + pantalla.width - anchoPanel - 8
  const x = Math.round(Math.min(Math.max(centro - anchoPanel / 2, minimoX), Math.max(minimoX, maximoX)))
  let y = barra.y - altoPanel - hueco
  if (y < pantalla.y + 8) {
    y = Math.min(barra.y + barra.height + hueco, pantalla.y + pantalla.height - altoPanel - 8)
  }
  return {
    x,
    y: Math.max(pantalla.y + 8, y),
    width: anchoPanel,
    height: altoPanel
  }
}
