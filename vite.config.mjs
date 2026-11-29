import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Dos paginas: la app completa (index.html) y el widget (widget.html).
// El proceso principal las sirve por el protocolo propio `portero://`.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        app: resolve(import.meta.dirname, 'index.html'),
        widget: resolve(import.meta.dirname, 'widget.html')
      }
    }
  },
  server: {
    port: 5199,
    strictPort: true
  }
})
