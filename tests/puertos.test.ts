import { describe, expect, it } from 'vitest'
import {
  alcanceDe,
  construirFilas,
  parsearDocker,
  parsearNetstat,
  parsearTasklist,
  partirDireccion,
  resumenDe
} from '../electron/puertos.mjs'
import { PUERTOS_COMUNES } from '../electron/asesor.mjs'

const NETSTAT = `
Conexiones activas

  Proto  Direccion local        Direccion remota       Estado           PID
  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING        1200
  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING        4
  TCP    127.0.0.1:5173         0.0.0.0:0              ESCUCHANDO       22140
  TCP    192.168.1.5:5173       192.168.1.10:52144     ESTABLISHED      22140
  TCP    [::]:5432              [::]:0                 LISTENING        3300
  UDP    0.0.0.0:500            *:*                                    1234
  basura que no es una fila
`

const TASKLIST = `"System Idle Process","0","Services","0","8 K"
"svchost.exe","1200","Services","0","12.345 K"
"node.exe","22140","Console","1","123.456 K"
"postgres.exe","3300","Console","1","45.000 K"
`

const DOCKER = `{"Names":"db","Image":"postgres:16","Ports":"0.0.0.0:5432->5432/tcp, [::]:5432->5432/tcp","State":"running"}
{"Names":"web","Image":"nginx","Ports":"127.0.0.1:8080->80/tcp","State":"running"}
{"Names":"viejo","Image":"x","Ports":"0.0.0.0:9000->9000/tcp","State":"exited"}
`

describe('direcciones', () => {
  it('parte IPv4, IPv6 y comodín', () => {
    expect(partirDireccion('0.0.0.0:135')).toEqual({ host: '0.0.0.0', puerto: 135 })
    expect(partirDireccion('[::1]:5173')).toEqual({ host: '::1', puerto: 5173 })
    expect(partirDireccion('*:*')).toEqual({ host: '*', puerto: 0 })
  })
})

describe('netstat', () => {
  const leido = parsearNetstat(NETSTAT)

  it('separa escuchas y conexiones', () => {
    expect(leido.escuchas).toHaveLength(5)
    expect(leido.conexiones).toHaveLength(1)
  })

  it('no depende del idioma del estado', () => {
    expect(leido.escuchas.some((fila) => fila.puerto === 5173 && fila.estado === 'ESCUCHANDO')).toBe(true)
  })

  it('lee el PID y el puerto', () => {
    expect(leido.escuchas.some((fila) => fila.puerto === 5173 && fila.pid === 22140)).toBe(true)
  })
})

describe('tasklist', () => {
  const procesos = parsearTasklist(TASKLIST)

  it('lee nombre, PID, sesión y memoria', () => {
    expect(procesos.size).toBe(4)
    expect(procesos.get(22140)).toEqual({ nombre: 'node.exe', sesion: 1, memoria: '123.456 K' })
    expect(procesos.get(1200).sesion).toBe(0)
  })
})

describe('docker', () => {
  const publicados = parsearDocker(DOCKER)

  it('lee los puertos publicados y descarta los contenedores parados', () => {
    expect(publicados.size).toBe(2)
    expect(publicados.get(5432)).toEqual({ contenedor: 'db', imagen: 'postgres:16' })
    expect(publicados.has(9000)).toBe(false)
  })
})

describe('alcance', () => {
  it('distingue local, red y todas', () => {
    expect(alcanceDe(['127.0.0.1', '::1'])).toBe('local')
    expect(alcanceDe(['192.168.1.5'])).toBe('red')
    expect(alcanceDe(['127.0.0.1', '0.0.0.0'])).toBe('todas')
  })
})

describe('construcción de filas', () => {
  const escuchas = [
    { puerto: 5173, host: '127.0.0.1', pid: 22140 },
    { puerto: 5432, host: '0.0.0.0', pid: 3300 },
    { puerto: 6379, host: '0.0.0.0', pid: 4400 },
    { puerto: 135, host: '0.0.0.0', pid: 1200 }
  ]
  const procesos = new Map([
    [22140, { nombre: 'node.exe', sesion: 1, memoria: '' }],
    [3300, { nombre: 'postgres.exe', sesion: 1, memoria: '' }],
    [4400, { nombre: 'redis-server.exe', sesion: 1, memoria: '' }],
    [1200, { nombre: 'svchost.exe', sesion: 0, memoria: '' }]
  ])
  const docker = new Map([[5432, { contenedor: 'db', imagen: 'postgres:16' }]])
  const ajustes = { fijados: [9999], propios: [], verTodos: false, incluirConexiones: false }
  const filas = construirFilas({ escuchas, conexiones: [], procesos, docker, ajustes, comunes: PUERTOS_COMUNES })
  const por = (puerto: number) => filas.find((fila) => fila.puerto === puerto)

  it('incluye catálogo, fijado y puertos del sistema que escuchan', () => {
    expect(filas).toHaveLength(PUERTOS_COMUNES.length + 2)
  })

  it('marca los estados correctos', () => {
    expect(por(5173)?.estado).toBe('ocupado')
    expect(por(135)?.estado).toBe('sistema')
    expect(por(9999)?.estado).toBe('libre')
  })

  it('marca el riesgo de una base de datos expuesta', () => {
    expect(por(5432)?.riesgo).toBe('alto')
    expect(por(5432)?.servicio?.sensible).toBe(true)
    expect(por(6379)?.riesgo).toBe('alto')
  })

  it('asocia el contenedor de Docker al puerto', () => {
    expect(por(5432)?.docker?.contenedor).toBe('db')
  })

  it('el fijado libre sale sin proceso', () => {
    expect(por(9999)?.estado).toBe('libre')
    expect(por(9999)?.fijado).toBe(true)
    expect(por(9999)?.proceso).toBe('')
  })

  it('cuenta el resumen', () => {
    expect(resumenDe(filas).ocupados).toBe(3)
    expect(resumenDe(filas).sistema).toBe(1)
  })

  it('con ver todos aparece cualquier puerto escuchando', () => {
    const todas = construirFilas({
      escuchas: [...escuchas, { puerto: 45678, host: '127.0.0.1', pid: 999 }],
      conexiones: [],
      procesos,
      docker,
      ajustes: { ...ajustes, verTodos: true },
      comunes: PUERTOS_COMUNES
    })
    expect(todas.some((fila) => fila.puerto === 45678)).toBe(true)
  })

  it('con conexiones salientes aparecen sus puertos', () => {
    const conConexiones = construirFilas({
      escuchas: [],
      conexiones: [{ puerto: 60000, host: '127.0.0.1', pid: 22140, remotoPuerto: 443 }],
      procesos,
      docker,
      ajustes: { ...ajustes, verTodos: true, incluirConexiones: true },
      comunes: PUERTOS_COMUNES
    })
    expect(conConexiones.some((fila) => fila.puerto === 60000 && fila.conexion)).toBe(true)
  })
})
