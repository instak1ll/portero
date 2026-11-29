import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: [
        'src/app/**/*.{ts,tsx}',
        'src/i18n/**/*.ts',
        'src/widget/**/*.tsx',
        'electron/puertos.mjs',
        'electron/config.mjs',
        'electron/asesor.mjs'
      ],
      exclude: ['src/app/main.tsx', 'src/app/iconos.tsx', 'src/app/tipos.ts'],
      thresholds: {
        lines: 65,
        functions: 60,
        branches: 55,
        statements: 65
      }
    }
  }
})
