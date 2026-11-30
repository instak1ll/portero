// Theme toggle. The choice is remembered and the initial theme follows the OS.
const raiz = document.documentElement
const guardado = localStorage.getItem('portero-tema')
const prefiereClaro = window.matchMedia('(prefers-color-scheme: light)').matches

function aplicar(tema) {
  raiz.dataset.theme = tema
  const boton = document.getElementById('theme')
  if (boton) boton.title = tema === 'claro' ? 'Switch to dark theme' : 'Switch to light theme'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', tema === 'claro' ? '#f6f7fa' : '#08090c')
}

aplicar(guardado || (prefiereClaro ? 'claro' : 'oscuro'))

document.getElementById('theme')?.addEventListener('click', () => {
  const siguiente = raiz.dataset.theme === 'claro' ? 'oscuro' : 'claro'
  localStorage.setItem('portero-tema', siguiente)
  aplicar(siguiente)
})

// Close the mobile menu after a link is tapped.
for (const enlace of document.querySelectorAll('.nav-links a')) {
  enlace.addEventListener('click', () => {
    document.body.classList.remove('menu-abierto')
  })
}
