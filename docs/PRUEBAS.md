# Pruebas de Portero

Fecha: 2026-11-29. Equipo: Windows, 2560x1440, sesión sin administrador.
Electron 45.2.2, Node 24.13.0, Vite 6.4.5, TypeScript 5.9.3, Vitest 5.1.2.

## Suite automática

```bat
pnpm typecheck
pnpm test:coverage
```

Resultado: **94 tests en verde en 7 archivos, 0 fallos**.

Cobertura: **78,45 % de líneas**, 73,91 % de sentencias, 64,66 % de ramas y
61,08 % de funciones. El umbral de `vitest.config.ts` es 65 % de líneas: si un PR
lo baja, el CI falla.

| Archivo | Qué cubre |
|---|---|
| `tests/puertos.test.ts` | Direcciones, netstat, tasklist, Docker, alcance, filas, resumen, ver todos y conexiones salientes. |
| `tests/asesor.test.ts` | Riesgo alto, medio, bajo, local, catálogo y procesos del sistema. |
| `tests/config.test.ts` | Tema automático retirado, idioma, puertos, coordenadas, movimiento libre y cambios parciales. |
| `tests/i18n.test.ts` | Las 12 lenguas tienen las mismas claves, sin textos vacíos y con los mismos marcadores. Detección regional y RTL. |
| `tests/aviso.test.ts` | El texto de «por qué está abierto» en español y en chino. |
| `tests/app.test.tsx` | Filas, resumen, filtros, detalle, tema, idiomas (inglés y chino), RTL, widget y movimiento libre. |
| `tests/widget.test.tsx` | Barra, menú traducido, panel, cierre y confirmación antes de matar. |

## Comprobaciones de archivos y cableado

```bat
node tools\verificar.mjs
```

Resultado: **95 correctas, 0 fallos**. Comprueba lógica pura, existencia de todos
los archivos, firmas, scripts, CI, CodeRabbit, prueba en vivo y cableado.

## Prueba en vivo

```bat
node tools\vivo.mjs
```

Abre dos servidores de prueba en `127.0.0.1:5173` y `0.0.0.0:5432`, lanza la app
real con datos temporales y pulsa lo que pulsaría una persona.

Resultado: **0 fallos**, 8 pasos:

| Paso | Resultado |
|---|---|
| App | 30 filas, 2 en uso, 25 libres, 3 del sistema |
| Detalle del 5173 | Abierto, con ruta `C:\Program Files\nodejs\node.exe` |
| Tema | Oscuro → claro (`rgb(246, 247, 249)`) → oscuro. Sin automático. |
| Ajustes | Abiertos, con los 12 idiomas en el selector |
| Interruptor del widget | Apagar quita la barra, encender la devuelve |
| Movimiento libre | El vigilante suelta la ventana (`anclado: false`), se mueve a (240, 240) y al volver se reancla (`anclado: true`) |
| Idiomas | Inglés «Settings», chino «设置», vuelta al sistema «Ajustes» |
| Widget | Barra y panel capturados con 5 puertos |

Capturas en `docs\pruebas`:

| Archivo | Qué enseña |
|---|---|
| `01-app.png` | La app en español |
| `02-detalle.png` | Detalle «por qué está abierto» |
| `03-ajustes.png` | Ajustes con idioma y movimiento libre |
| `04-barra.png` | La píldora (236x44) |
| `05-panel.png` | El panel con 5 puertos |
| `06-escritorio.png` | El widget dentro de la barra de tareas real |
| `07-tema-claro.png` | La app en tema claro, sin quedar en blanco |
| `08-movimiento-libre.png` | La app con el widget suelto |
| `09-ingles.png` | Ajustes en inglés |
| `10-chino.png` | Ajustes en chino simplificado |

## Bugs corregidos en esta tanda

1. **El tema automático dejaba la app en blanco.** Se retiró. Ahora solo hay
   oscuro y claro. Un `auto` guardado se convierte en oscuro al cargar.
2. **El primer pintado podía destellar.** El tema viaja en la URL de la ventana y
   se aplica antes de montar React. El fondo nativo de la ventana también cambia
   con el tema.
3. **Windows en español abría en inglés.** `getPreferredSystemLanguages()`
   devolvía `en-US` primero. Ahora se mira `getLocale()` y luego la lista, y se
   usa la primera lengua que la app entiende.
4. **El movimiento libre no existía.** El vigilante C# acepta un archivo bandera
   y suelta o reancla la ventana en caliente. Probado en vivo con `anclado:
   false` y `anclado: true`.

## Lo que no se probó

- Elevación real con UAC y matar un proceso de sesión 0.
- Docker real (no está instalado en este equipo).
- Barra de tareas arriba, segundo monitor, DPI distinto.
- Juego a pantalla completa real (el vigilante reportó `busy` con el harness
  delante durante las pruebas, y se aisló en modo prueba para las capturas).
- Arranque con Windows tras reiniciar.
- Instalador y firma de código, que no existen todavía.
- Las 12 traducciones están revisadas a mano, pero no por hablantes nativos de
  cada lengua.

## Honestidad sobre el portero

`node D:\Agentes\tools\portero.mjs` se pasó sobre la captura principal y sobre el
icono, y los dos dicen PASA con su sha256 en `docs\PORTERO-app.md` y
`docs\PORTERO-icono.md`. Lo ejecuté yo, no un A13 independiente.

## Prueba del portero de CI

Este PR existe solo para comprobar que el CI y CodeRabbit actuan. No fusionar.

