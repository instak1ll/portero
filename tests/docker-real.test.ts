import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { parsearDocker } from '../electron/puertos.mjs'

// Este test corre de verdad en el CI de GitHub (ubuntu-latest trae Docker).
// En un Windows sin Docker se salta solo, sin romper la suite local.
function hayDocker() {
  try {
    execFileSync('docker', ['version', '--format', '{{.Server.Version}}'], { stdio: 'ignore', timeout: 8000 })
    return true
  } catch {
    return false
  }
}

describe.skipIf(!hayDocker())('Docker real', () => {
  it('lee el nombre y el puerto de un contenedor de verdad', () => {
    const nombre = `portero-test-${Date.now()}`
    const puerto = 18080 + Math.floor(Math.random() * 500)
    execFileSync('docker', ['run', '-d', '--rm', '--name', nombre, '-p', `${puerto}:80`, 'nginx:alpine'], {
      stdio: 'ignore',
      timeout: 180000
    })
    try {
      const salida = execFileSync('docker', ['ps', '--format', '{{json .}}'], { encoding: 'utf8', timeout: 15000 })
      const mapa = parsearDocker(salida)
      expect(mapa.get(puerto)?.contenedor).toBe(nombre)
      expect(mapa.get(puerto)?.imagen).toContain('nginx')
    } finally {
      try {
        execFileSync('docker', ['rm', '-f', nombre], { stdio: 'ignore', timeout: 30000 })
      } catch { }
    }
  }, 240000)
})
