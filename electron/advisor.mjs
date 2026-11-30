// Port catalog and risk advisor.
// Labels are product names, the same in every language. The interface
// translates the risk text, so the catalog carries no user-facing Spanish.

export const SERVICIOS = [
  { puerto: 3000, etiqueta: 'Node / Next', tipo: 'desarrollo' },
  { puerto: 3001, etiqueta: 'Node (2)', tipo: 'desarrollo' },
  { puerto: 4000, etiqueta: 'Phoenix / GraphQL', tipo: 'desarrollo' },
  { puerto: 4200, etiqueta: 'Angular', tipo: 'desarrollo' },
  { puerto: 4321, etiqueta: 'Astro', tipo: 'desarrollo' },
  { puerto: 5000, etiqueta: 'Flask / .NET', tipo: 'desarrollo' },
  { puerto: 5173, etiqueta: 'Vite', tipo: 'desarrollo' },
  { puerto: 5174, etiqueta: 'Vite (2)', tipo: 'desarrollo' },
  { puerto: 5500, etiqueta: 'Live Server', tipo: 'desarrollo' },
  { puerto: 6006, etiqueta: 'TensorBoard', tipo: 'desarrollo' },
  { puerto: 7000, etiqueta: 'Vite (HMR)', tipo: 'desarrollo' },
  { puerto: 8000, etiqueta: 'http.server / Laravel', tipo: 'desarrollo' },
  { puerto: 8001, etiqueta: 'Kubernetes API', tipo: 'infraestructura', sensible: true },
  { puerto: 8080, etiqueta: 'HTTP (alt)', tipo: 'desarrollo' },
  { puerto: 8081, etiqueta: 'HTTP (alt 2)', tipo: 'desarrollo' },
  { puerto: 8188, etiqueta: 'ComfyUI', tipo: 'desarrollo' },
  { puerto: 8443, etiqueta: 'HTTPS (alt)', tipo: 'desarrollo' },
  { puerto: 8888, etiqueta: 'Jupyter', tipo: 'desarrollo' },
  { puerto: 9000, etiqueta: 'PHP-FPM / Portainer', tipo: 'desarrollo' },
  { puerto: 9090, etiqueta: 'Prometheus', tipo: 'infraestructura' },
  { puerto: 9229, etiqueta: 'Node inspector', tipo: 'desarrollo', sensible: true },
  { puerto: 1433, etiqueta: 'SQL Server', tipo: 'datos', sensible: true },
  { puerto: 1521, etiqueta: 'Oracle', tipo: 'datos', sensible: true },
  { puerto: 3306, etiqueta: 'MySQL / MariaDB', tipo: 'datos', sensible: true },
  { puerto: 5432, etiqueta: 'PostgreSQL', tipo: 'datos', sensible: true },
  { puerto: 5433, etiqueta: 'PostgreSQL (2)', tipo: 'datos', sensible: true },
  { puerto: 6379, etiqueta: 'Redis', tipo: 'datos', sensible: true },
  { puerto: 27017, etiqueta: 'MongoDB', tipo: 'datos', sensible: true },
  { puerto: 27018, etiqueta: 'MongoDB (2)', tipo: 'datos', sensible: true },
  { puerto: 9200, etiqueta: 'Elasticsearch', tipo: 'datos', sensible: true },
  { puerto: 9300, etiqueta: 'Elasticsearch (transport)', tipo: 'datos', sensible: true },
  { puerto: 11211, etiqueta: 'Memcached', tipo: 'datos', sensible: true },
  { puerto: 2181, etiqueta: 'ZooKeeper', tipo: 'infraestructura', sensible: true },
  { puerto: 5672, etiqueta: 'RabbitMQ', tipo: 'infraestructura', sensible: true },
  { puerto: 15672, etiqueta: 'RabbitMQ (UI)', tipo: 'infraestructura', sensible: true },
  { puerto: 1883, etiqueta: 'MQTT', tipo: 'infraestructura', sensible: true },
  { puerto: 8883, etiqueta: 'MQTT (TLS)', tipo: 'infraestructura' },
  { puerto: 2375, etiqueta: 'Docker (API)', tipo: 'infraestructura', sensible: true },
  { puerto: 2376, etiqueta: 'Docker (API TLS)', tipo: 'infraestructura', sensible: true },
  { puerto: 8500, etiqueta: 'Consul', tipo: 'infraestructura', sensible: true },
  { puerto: 9092, etiqueta: 'Kafka', tipo: 'infraestructura', sensible: true },
  { puerto: 10250, etiqueta: 'Kubelet', tipo: 'infraestructura', sensible: true },
  { puerto: 80, etiqueta: 'HTTP', tipo: 'sistema' },
  { puerto: 443, etiqueta: 'HTTPS', tipo: 'sistema' },
  { puerto: 135, etiqueta: 'Windows RPC', tipo: 'sistema' },
  { puerto: 139, etiqueta: 'NetBIOS', tipo: 'sistema' },
  { puerto: 445, etiqueta: 'SMB', tipo: 'sistema' },
  { puerto: 3389, etiqueta: 'Remote Desktop', tipo: 'sistema' },
  { puerto: 5985, etiqueta: 'WinRM', tipo: 'sistema', sensible: true },
  { puerto: 5986, etiqueta: 'WinRM (TLS)', tipo: 'sistema', sensible: true }
]

const POR_PUERTO = new Map(SERVICIOS.map((servicio) => [servicio.puerto, servicio]))

// Ports watched when "show all" is off.
export const PUERTOS_COMUNES = [
  3000, 3001, 4200, 4321, 5000, 5173, 5174, 5500,
  8000, 8080, 8081, 8188, 8443, 9000, 9090, 9229,
  1433, 3306, 5432, 6379, 27017,
  5672, 15672, 9200, 11211, 1883, 2375, 8500
]

// Processes owned by the system. They are never killed and never shown as
// "in use": they belong to Windows or its security stack.
export const PROCESOS_SISTEMA = new Set([
  'system', 'idle', 'registry', 'smss.exe', 'csrss.exe', 'wininit.exe',
  'winlogon.exe', 'services.exe', 'lsass.exe', 'svchost.exe', 'spoolsv.exe',
  'fontdrvhost.exe', 'msmpeng.exe', 'securityhealthservice.exe',
  'wudfhost.exe', 'searchindexer.exe', 'sihost.exe', 'taskhostw.exe',
  'msdtc.exe', 'dllhost.exe', 'audiodg.exe'
])

export function servicioDe(puerto) {
  return POR_PUERTO.get(Number(puerto)) || null
}

export function esProcesoSistema(nombre, sesion) {
  const limpio = String(nombre || '').toLowerCase()
  if (PROCESOS_SISTEMA.has(limpio)) return true
  return Number(sesion) === 0
}

// The risk is calculated here. The interface turns it into a sentence in the
// selected language, with these rules.
export function asesorar({ puerto, alcance }) {
  const servicio = servicioDe(puerto)
  const expuesto = alcance === 'todas' || alcance === 'red'

  if (!servicio) return { riesgo: alcance === 'todas' ? 'bajo' : 'ok' }
  if (servicio.sensible && expuesto) return { riesgo: 'alto' }
  if (servicio.tipo === 'desarrollo' && alcance === 'todas') return { riesgo: 'medio' }
  if (servicio.tipo === 'sistema') return { riesgo: 'bajo' }
  return { riesgo: 'ok' }
}
