// Catalogo propio de puertos y asesor de riesgo.
// Nada de esto se copia del original: la tabla esta escrita para este proyecto,
// con los servicios que de verdad aparecen en un equipo de desarrollo Windows.

// El catalogo se usa para dos cosas: poner nombre a un puerto y decidir el
// riesgo. `sensible` marca lo que no deberia verse desde fuera del equipo.
export const SERVICIOS = [
  { puerto: 3000, etiqueta: 'Node / Next', tipo: 'desarrollo', detalle: 'Servidor de desarrollo de Node, Next.js o Grafana.' },
  { puerto: 3001, etiqueta: 'Node alternativo', tipo: 'desarrollo', detalle: 'Segundo servidor de Node, o el puerto de reserva de Next.' },
  { puerto: 4000, etiqueta: 'Phoenix / GraphQL', tipo: 'desarrollo', detalle: 'Servidor de desarrollo de Phoenix, Apollo o Gatsby.' },
  { puerto: 4200, etiqueta: 'Angular', tipo: 'desarrollo', detalle: 'Servidor de desarrollo de Angular.' },
  { puerto: 4321, etiqueta: 'Astro', tipo: 'desarrollo', detalle: 'Servidor de desarrollo de Astro.' },
  { puerto: 5000, etiqueta: 'Flask / .NET', tipo: 'desarrollo', detalle: 'Servidor de desarrollo de Flask o de ASP.NET Core.' },
  { puerto: 5173, etiqueta: 'Vite', tipo: 'desarrollo', detalle: 'Servidor de desarrollo de Vite, el que usa React o Vue por defecto.' },
  { puerto: 5174, etiqueta: 'Vite (segundo)', tipo: 'desarrollo', detalle: 'Segundo proyecto de Vite abierto a la vez.' },
  { puerto: 5500, etiqueta: 'Live Server', tipo: 'desarrollo', detalle: 'Servidor de Live Server de Visual Studio Code.' },
  { puerto: 6006, etiqueta: 'TensorBoard', tipo: 'desarrollo', detalle: 'Panel de TensorBoard.' },
  { puerto: 7000, etiqueta: 'Vite (HMR)', tipo: 'desarrollo', detalle: 'Servidor de recarga de Vite cuando se fija el puerto de HMR.' },
  { puerto: 8000, etiqueta: 'http.server / Laravel', tipo: 'desarrollo', detalle: 'Servidor HTTP de Python o de Laravel.' },
  { puerto: 8001, etiqueta: 'Kubernetes API', tipo: 'infraestructura', detalle: 'API de Kubernetes en un clúster local.', sensible: true },
  { puerto: 8080, etiqueta: 'HTTP alternativo', tipo: 'desarrollo', detalle: 'Servidor HTTP alternativo, Tomcat, proxy o un contenedor.' },
  { puerto: 8081, etiqueta: 'HTTP alternativo', tipo: 'desarrollo', detalle: 'Segundo servidor HTTP alternativo o un proxy.' },
  { puerto: 8443, etiqueta: 'HTTPS alternativo', tipo: 'desarrollo', detalle: 'Servidor HTTPS alternativo.' },
  { puerto: 8888, etiqueta: 'Jupyter', tipo: 'desarrollo', detalle: 'Servidor de cuadernos de Jupyter.' },
  { puerto: 9000, etiqueta: 'PHP-FPM / Portainer', tipo: 'desarrollo', detalle: 'PHP-FPM, Portainer o SonarQube.' },
  { puerto: 9090, etiqueta: 'Prometheus', tipo: 'infraestructura', detalle: 'Panel de Prometheus.' },
  { puerto: 9229, etiqueta: 'Inspector de Node', tipo: 'desarrollo', detalle: 'Depurador de Node. Permite ejecutar codigo en el proceso que lo abre.', sensible: true },
  { puerto: 1433, etiqueta: 'SQL Server', tipo: 'datos', detalle: 'Base de datos Microsoft SQL Server.', sensible: true },
  { puerto: 1521, etiqueta: 'Oracle', tipo: 'datos', detalle: 'Base de datos Oracle.', sensible: true },
  { puerto: 3306, etiqueta: 'MySQL / MariaDB', tipo: 'datos', detalle: 'Base de datos MySQL o MariaDB.', sensible: true },
  { puerto: 5432, etiqueta: 'PostgreSQL', tipo: 'datos', detalle: 'Base de datos PostgreSQL.', sensible: true },
  { puerto: 5433, etiqueta: 'PostgreSQL (segundo)', tipo: 'datos', detalle: 'Segunda instancia de PostgreSQL.', sensible: true },
  { puerto: 6379, etiqueta: 'Redis', tipo: 'datos', detalle: 'Redis, en memoria y sin autenticacion por defecto.', sensible: true },
  { puerto: 27017, etiqueta: 'MongoDB', tipo: 'datos', detalle: 'Base de datos MongoDB.', sensible: true },
  { puerto: 27018, etiqueta: 'MongoDB (segundo)', tipo: 'datos', detalle: 'Segunda instancia de MongoDB.', sensible: true },
  { puerto: 9200, etiqueta: 'Elasticsearch', tipo: 'datos', detalle: 'API HTTP de Elasticsearch.', sensible: true },
  { puerto: 9300, etiqueta: 'Elasticsearch (transporte)', tipo: 'datos', detalle: 'Transporte entre nodos de Elasticsearch.', sensible: true },
  { puerto: 11211, etiqueta: 'Memcached', tipo: 'datos', detalle: 'Memcached, sin autenticacion por defecto.', sensible: true },
  { puerto: 2181, etiqueta: 'ZooKeeper', tipo: 'infraestructura', detalle: 'ZooKeeper, coordinacion de Kafka u otros.', sensible: true },
  { puerto: 5672, etiqueta: 'RabbitMQ', tipo: 'infraestructura', detalle: 'Cola de mensajes RabbitMQ.', sensible: true },
  { puerto: 15672, etiqueta: 'RabbitMQ (panel)', tipo: 'infraestructura', detalle: 'Panel de administracion de RabbitMQ.', sensible: true },
  { puerto: 1883, etiqueta: 'MQTT', tipo: 'infraestructura', detalle: 'Broker MQTT sin cifrar.', sensible: true },
  { puerto: 8883, etiqueta: 'MQTT (TLS)', tipo: 'infraestructura', detalle: 'Broker MQTT cifrado.' },
  { puerto: 2375, etiqueta: 'Docker (API)', tipo: 'infraestructura', detalle: 'API de Docker sin TLS. Quien la alcanza puede crear contenedores.', sensible: true },
  { puerto: 2376, etiqueta: 'Docker (API TLS)', tipo: 'infraestructura', detalle: 'API de Docker con TLS.', sensible: true },
  { puerto: 8500, etiqueta: 'Consul', tipo: 'infraestructura', detalle: 'Consul, descubrimiento de servicios.', sensible: true },
  { puerto: 9092, etiqueta: 'Kafka', tipo: 'infraestructura', detalle: 'Broker de Kafka.', sensible: true },
  { puerto: 10250, etiqueta: 'Kubelet', tipo: 'infraestructura', detalle: 'Kubelet de un nodo de Kubernetes.', sensible: true },
  { puerto: 80, etiqueta: 'HTTP', tipo: 'sistema', detalle: 'Servidor web HTTP, normalmente de Windows o un proxy.' },
  { puerto: 443, etiqueta: 'HTTPS', tipo: 'sistema', detalle: 'Servidor web HTTPS, normalmente de Windows o un proxy.' },
  { puerto: 135, etiqueta: 'RPC de Windows', tipo: 'sistema', detalle: 'Llamada a procedimiento remoto de Windows.' },
  { puerto: 139, etiqueta: 'NetBIOS', tipo: 'sistema', detalle: 'Comparticion de archivos antigua de Windows.' },
  { puerto: 445, etiqueta: 'SMB', tipo: 'sistema', detalle: 'Comparticion de archivos de Windows.' },
  { puerto: 3389, etiqueta: 'Escritorio remoto', tipo: 'sistema', detalle: 'Escritorio remoto de Windows.' },
  { puerto: 5985, etiqueta: 'WinRM', tipo: 'sistema', detalle: 'Administracion remota de Windows.', sensible: true },
  { puerto: 5986, etiqueta: 'WinRM (TLS)', tipo: 'sistema', detalle: 'Administracion remota de Windows cifrada.', sensible: true }
]

const POR_PUERTO = new Map(SERVICIOS.map((servicio) => [servicio.puerto, servicio]))

// Puertos que la app vigila cuando no se pide "ver todos".
export const PUERTOS_COMUNES = [
  3000, 3001, 4200, 4321, 5000, 5173, 5174, 5500,
  8000, 8080, 8081, 8443, 9000, 9090, 9229,
  1433, 3306, 5432, 6379, 27017,
  5672, 15672, 9200, 11211, 1883, 2375, 8500
]

// Procesos que pertenecen al sistema. No se matan y no se presentan como
// "ocupado": son de Windows o de su seguridad.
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

// El riesgo se calcula aqui. El texto que lo explica lo pone la interfaz en el
// idioma elegido, con estas mismas reglas.
export function asesorar({ puerto, alcance }) {
  const servicio = servicioDe(puerto)
  const expuesto = alcance === 'todas' || alcance === 'red'

  if (!servicio) return { riesgo: alcance === 'todas' ? 'bajo' : 'ok' }
  if (servicio.sensible && expuesto) return { riesgo: 'alto' }
  if (servicio.tipo === 'desarrollo' && alcance === 'todas') return { riesgo: 'medio' }
  if (servicio.tipo === 'sistema') return { riesgo: 'bajo' }
  return { riesgo: 'ok' }
}
