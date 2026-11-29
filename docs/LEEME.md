# Portero

Monitor de puertos para Windows con dos caras: una ventana de trabajo y un widget
pequeño anclado a la barra de tareas que despliega la lista de puertos al pulsarlo.

Recreación propia. El original `t21dev/porter-app` se leyó para saber qué hace, no
se copió ni una línea: el catálogo, el asesor de riesgo, la interfaz y el widget
están escritos para este proyecto. Ver [PLAN.md](PLAN.md).

## Cómo se arranca

Doble clic en el acceso **Portero** del Escritorio. Si no existe:

```bat
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\Agentes\proyectos\portero\tools\instalar.ps1"
```

O directamente:

```bat
cd /d "D:\Agentes\proyectos\portero"
Lanzar.cmd
```

La app abre su ventana y, si el widget está activado (viene activado), aparece una
píldora **PUERTOS** dentro de la barra de tareas.

## La ventana

- **Resumen**: cuántos puertos están en uso, libres y cuántos son del sistema.
- **Fijados**: los puertos que quieres ver siempre, aunque estén libres. Sirven
  para saber de un golpe si el servidor de un proyecto arrancó.
- **Lista**: puerto, servicio probable, proceso y PID, alcance, riesgo y estado.
- **Buscar** con `Ctrl+K`, filtrar por Todos / En uso / Libres / Sistema y pulsar
  **Ver todos** para añadir todo lo que escuche en el equipo.
- **Clic en un puerto** abre el detalle: por qué está abierto, hasta dónde llega,
  riesgo, ruta del proceso, y botones para abrirlo en el navegador, copiar la URL,
  fijarlo o terminar el proceso.
- **Estrella** de la fila para fijar o dejar de fijar.
- **×** de la fila para terminar el proceso. Pide confirmación en el mismo botón,
  el segundo clic es el que mata.

## El widget

- Se enciende y se apaga en **Ajustes > Widget de la barra de tareas**. No hay que
  reiniciar: al apagarlo desaparece de la barra y al encenderlo vuelve.
- **Un clic** en la píldora despliega la lista encima de la barra de tareas, con
  los puertos en uso y los del sistema.
- Desde el panel puedes matar un proceso, abrir el puerto en el navegador o
  abrir la app completa.
- **Arrastra por el agarre** de la izquierda para moverlo a lo largo de la barra.
  La posición se guarda.
- **Movimiento libre**: clic derecho en la píldora > **Movimiento libre** (o el
  interruptor de Ajustes). El widget se suelta de la barra de tareas y se puede
  arrastrar a cualquier parte de la pantalla. Para volver, la misma opción dice
  **Anclar a la barra de tareas**.
- **Clic derecho** en la píldora: abrir, ocultar, movimiento libre, quitar o salir.
- **Escape** o clic fuera cierra el panel.
- Se ancla de verdad a la barra de tareas (`Shell_TrayWnd`) con el vigilante
  nativo propio de Portero. Si hay una app a pantalla completa, el widget se
  aparta.

## Idiomas

Portero habla **12 idiomas**: español, inglés, chino simplificado, francés,
alemán, italiano, portugués, ruso, japonés, coreano, árabe e hindi. El chino
cubre la issue #11 del proyecto original.

- Al arrancar **detecta el idioma de Windows**. Se miran primero el idioma de la
  interfaz y después la lista de preferencias, así que un Windows en español con
  el inglés de instalación delante sigue abriendo en español.
- En **Ajustes > Idioma** se puede elegir **Sistema** o cualquiera de los 12.
  El cambio se aplica al momento, también al widget y a los menús de la bandeja.
- El árabe se pinta de derecha a izquierda.
- Para añadir otra lengua, [IDIOMAS.md](IDIOMAS.md): un archivo nuevo con las
  mismas claves y dos líneas en `src/i18n/index.ts`. El test de claves avisa si
  falta una traducción.

## Ajustes

| Ajuste | Qué hace |
|---|---|
| Tema | Oscuro o claro. El automático se retiró: seguía a Windows y dejaba la app entera en blanco al abrirla en un sistema claro. |
| Idioma | Sistema (el de Windows) o uno de los 12. |
| Frecuencia | Cada cuánto se leen los puertos, de 1 a 5 segundos. |
| Orden | Por número, primero los que están en uso, o por nombre de proceso. |
| Ver todos | Añade a la lista todo lo que escuche, no solo el catálogo. |
| Conexiones salientes | Añade el puerto local de cada conexión abierta. |
| Widget | Enciende o apaga la barra de la barra de tareas. |
| Movimiento libre | Suelta el widget de la barra para colocarlo en cualquier sitio. |
| Fijados | Puertos que salen siempre. |
| Propios | Puertos de tus proyectos que no están en el catálogo. |
| Arrancar con Windows | Abre Portero al iniciar sesión. |
| Permisos | Reinicia la app como administrador si hace falta matar servicios. |

## Dónde se guarda todo

```text
%APPDATA%\Portero\ajustes.json
%APPDATA%\Portero\registro.log
```

No hay base de datos ni nube. Borrar esa carpeta deja la app como nueva.

## Matar procesos y administrador

Sin permisos de administrador se pueden ver todos los puertos y cerrar los
procesos de tu propia sesión. Los procesos de servicios y de otros usuarios
necesitan elevación: la app avisa en el panel izquierdo y ofrece reiniciarse como
administrador (Windows pedirá confirmación).

Los puertos marcados como **Sistema** no se pueden matar desde la app, y es a
propósito.

## Docker

Si Docker está instalado y corriendo, los puertos publicados muestran el nombre
del contenedor y su imagen en vez del `com.docker.backend`. Se consulta cada
5 segundos y no bloquea el escaneo si Docker no está.

## Límites conocidos

- Solo Windows. Usa `netstat`, `tasklist` y PowerShell para leer el sistema.
- No están los 7.000 idiomas del mundo. Están 12 lenguas completas y el sistema
  para añadir más con un archivo. El chino simplificado, que era la issue #11,
  está cubierto.
- No hay instalador `.exe` ni firma de código. Se ejecuta desde la carpeta del
  proyecto y Windows puede pedir confirmación de SmartScreen la primera vez.
- No se vigilan puertos UDP salvo que se pidan con **Ver todos** (el escaneo pide
  TCP a propósito, por velocidad).
- El widget no se puede mover a otro monitor si el principal cambia de sitio: se
  recoloca al cambiar la configuración de pantalla.
- El vigilante nativo es un binario propio en `build\vigilante.exe`. Si falta, la
  app funciona pero el widget no se ancla, no se suelta con el movimiento libre
  ni se esconde a pantalla completa.
- `tasklist` puede no dar el nombre de un proceso protegido. En ese caso se
  muestra `PID N`.
- Docker no está instalado en este equipo, así que la integración está probada
  con datos simulados en las pruebas, no contra un Docker real.

## Pruebas y CI

```bat
cd /d "D:\Agentes\proyectos\portero"
pnpm typecheck              :: tipos
pnpm test                   :: 94 tests de Vitest
pnpm test:coverage          :: tests y umbral de cobertura (78 % de líneas)
pnpm build                  :: compila app y widget
node tools\verificar.mjs    :: 95 comprobaciones de archivos y cableado
node tools\vivo.mjs         :: app real, 10 capturas y cambios de idioma
```

GitHub Actions ejecuta tipos, tests con cobertura y compilación en cada push y
cada pull request (`.github/workflows/ci.yml`). CodeRabbit tiene instrucciones
para exigir tests en cada cambio y un `pre_merge_checks` que bloquea si el CI no
está en verde. La plantilla de PR recuerda la lista.


## Desinstalar

1. Clic derecho en la píldora del widget → **Salir de Portero**.
2. Borra el acceso del Escritorio.
3. Borra `D:\Agentes\proyectos\portero`.
4. Si quieres borrar también los ajustes, borra `%APPDATA%\Portero`.

## Sunset

Revisión: **2027-02-01**. Para entonces se decide si se empaqueta con instalador,
si se añade UDP y si se amplían los idiomas a las lenguas de Windows que faltan.
