// Se carga antes que React: pinta el fondo del tema correcto desde el primer
// instante. Sin esto, entre que Electron abre la ventana y React monta se ve
// un folio blanco.
const tema = new URLSearchParams(window.location.search).get('tema') === 'claro' ? 'claro' : 'oscuro'
document.documentElement.dataset.tema = tema
document.documentElement.style.background = tema === 'claro' ? '#f6f7f9' : '#0b0c0f'
document.documentElement.style.colorScheme = tema === 'claro' ? 'light' : 'dark'
