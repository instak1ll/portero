import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './estilos.css'

// El tema viaja en la URL para que el primer pintado ya salga con el color
// correcto, sin destello blanco al abrir la app.
const tema = new URLSearchParams(window.location.search).get('tema') === 'claro' ? 'claro' : 'oscuro'
document.documentElement.dataset.tema = tema

const raiz = document.getElementById('raiz')
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
