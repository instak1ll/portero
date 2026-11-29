# Portero: plan y decisiones

## Qué se pidió

Recrear `https://github.com/t21dev/porter-app` sin usar su código, con la
metodología de `https://github.com/storytold/craft-anything` (estudiar, construir,
comprobar, refinar), y añadir un widget como el de Notas Taskbar que despliegue
los puertos. El widget se activa y desactiva desde la app.

## Clean room

El repositorio original se descargó en
`D:\Agentes\proyectos\_referencias\porter-app` y se leyó para entender el
comportamiento y la lista de funciones. No se copió código, ni componentes, ni
hojas de estilo, ni el catálogo de puertos, ni el asesor de riesgo. Todo eso está
escrito de cero en este proyecto.

`D:\Agentes\proyectos\_referencias\craft-anything` se leyó como método: mirar el
objetivo con herramientas reales, construir aparte, comparar y refinar. No se
ejecutó su motor porque exige un agente de código externo y Rust compilado, y el
trabajo se podía hacer aquí con medida propia.

## Stack

**Electron 45 + React 19 + Vite 6 + TypeScript**, no Tauri como el original.

Motivo: el widget tiene que anclarse a la barra de tareas de Windows con
`SetWindowLongPtr(GWLP_HWNDPARENT, Shell_TrayWnd)` y esconderse a pantalla
completa. Esa pieza ya está resuelta y probada en `notas-taskbar`
(`build\vigilante.exe` y `electron/vigilante.mjs`). Con Tauri habría que reescribir
el anclaje nativo y compilar Rust, con más riesgo y ninguna ventaja visible para
este encargo. Electron ya está instalado y probado en este equipo.

## Arquitectura

```text
electron/
  main.mjs        ventana, widget, bandeja, IPC, escaneo periódico
  preload.cjs     puente seguro (contextIsolation)
  puertos.mjs     parseo puro de netstat, tasklist y docker
  asesor.mjs      catálogo propio y reglas de riesgo
  config.mjs      ajustes y saneado
  vigilante.mjs   puente con build\vigilante.exe
  prueba.mjs      prueba en vivo con capturas (solo con PORTERO_CAPTURA)
src/app/          interfaz completa
src/widget/       barra y panel del widget
tools/            verificar.mjs, vivo.mjs, instalar.ps1
```

### Lectura de puertos

- `netstat -ano -p TCP`: escuchas y conexiones. Se reconoce una escucha porque el
  puerto remoto es 0, no por la palabra de estado (que Windows traduce).
- `tasklist /fo csv /nh`: nombre, PID y sesión de cada proceso.
- `docker ps --format {{json .}}`: puertos publicados, cada 5 segundos.
- El detalle de un proceso (ruta y línea de comandos) se pide solo al abrir el
  detalle, con `Get-CimInstance Win32_Process`. No se paga en cada escaneo.

### Modelo de una fila

`puerto, estado (libre/ocupado/sistema), proceso, pid, sesión, alcance
(local/red/todas), escuchas, servicio, docker, riesgo, motivo, consejo, fijado,
común, conexión`.

### Riesgo

Reglas propias, sin copiar la tabla del original:

- Puerto sensible (bases de datos, Redis, Elastic, Docker API, Kafka, WinRM) y
  alcance `todas` o `red`: **alto**.
- Puerto de desarrollo en `todas`: **medio**.
- Servicio de Windows: **bajo**, y nunca se ofrece matarlo.
- Sin catálogo y solo local: **ok**.

### Widget

Dos ventanas: la píldora (44 px, `toolbar`, siempre encima, anclada) y el panel
(396 px de ancho, alto calculado según filas, `pop-up-menu`). El panel se cierra
al perder el foco o con Escape. El interruptor de Ajustes crea o destruye ambas.

## Decisiones

1. Electron sobre Tauri para reutilizar el anclaje probado.
2. Catálogo y asesor propios, con nombres y consejos en español.
3. El estado se guarda en `%APPDATA%\Portero\ajustes.json`, sin base de datos.
4. El escaneo es TCP por defecto. UDP solo aparece con **Ver todos** y la API lo
   marca como escucha.
5. Los puertos del sistema (`135, 139, 445, 80, 443, 3389...`) se añaden a la
   lista solo si están escuchando, para no llenar la vista de filas vacías.
6. La lista congela su orden mientras el ratón está encima, para que no se mueva
   bajo el puntero con los refrescos.
7. El cierre de la ventana con widget activo la oculta a la bandeja. Sin widget,
   cierra la app.
8. La prueba en vivo usa una carpeta de datos temporal y servidores de prueba en
   5173 y 5432. No toca los ajustes reales.

## Lo que falta (a propósito en esta entrega)

- Empaquetado con `electron-builder` y firma.
- UDP como opción explícita y salida de conexiones por defecto.
- Sustituir `vigilante.exe` por un binario propio de Portero.
- Multi-monitor probado, barra de tareas arriba y juego a pantalla completa real.
- Docker real en este equipo.

## Sunset

**2027-02-01**. Se revisa si merece instalador, si el vigilante heredado sigue
siendo aceptable y si se añade UDP.
