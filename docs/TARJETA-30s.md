# Tarjeta de 30 segundos: Portero v2

## Lo que pediste

- Mirar las issues y poner la app en todos los idiomas, detectando el de Windows
  y con un selector en Ajustes.
- Arreglar el blanco al cambiar de tema y al abrir la app.
- Que el widget esté abajo como Notas, con clic derecho para **movimiento libre**,
  y que no se vea al jugar.
- Cubrir la app con tests para que CodeRabbit bloquee un PR con tests rojos.

## Lo que hay

- **12 idiomas completos**: español, inglés, chino simplificado, francés, alemán,
  italiano, portugués, ruso, japonés, coreano, árabe e hindi. El chino cubre la
  issue #11. Detecta Windows y se cambia en Ajustes > Idioma.
- **Tema**: solo oscuro y claro. El automático se retiró porque era el que dejaba
  la app en blanco. El tema se aplica antes del primer pintado.
- **Widget**: anclado abajo, dentro de la barra de tareas. Clic derecho >
  Movimiento libre lo suelta y se puede arrastrar a cualquier parte. La misma
  opción lo vuelve a anclar. Se esconde a pantalla completa.
- **Tests**: 94 tests de Vitest, 78,45 % de líneas. CI de GitHub Actions con
  tipos, cobertura y compilación. CodeRabbit con instrucciones de tests y
  `pre_merge_checks` que bloquea si el CI no está en verde.

## Qué mirar

1. `docs\pruebas\07-tema-claro.png`: el tema claro ya no es un folio en blanco.
2. `docs\pruebas\10-chino.png`: Ajustes en chino.
3. `docs\pruebas\09-ingles.png`: Ajustes en inglés.
4. `docs\pruebas\06-escritorio.png`: el widget dentro de la barra de tareas.
5. `pnpm test`: 94 tests en verde.

## La prueba

```bat
cd /d "D:\Agentes\proyectos\portero"
pnpm typecheck
pnpm test:coverage
pnpm build
node tools\verificar.mjs    :: 95 comprobaciones, 0 fallos
node tools\vivo.mjs         :: 10 capturas, 8 pasos, 0 fallos
```

La prueba en vivo comprueba de verdad:

- 30 filas, 2 en uso.
- El detalle del 5173.
- Oscuro → claro → oscuro.
- Apagar y encender el widget.
- Movimiento libre: el vigilante suelta la ventana, se mueve a (240, 240) y al
  volver se reancla.
- Inglés «Settings», chino «设置» y vuelta al español.

## Lo que NO está hecho

- No están los 7.000 idiomas del mundo. Hay 12 completos y un sistema para añadir
  más con un archivo (`docs\IDIOMAS.md`).
- No hay instalador `.exe` ni firma.
- Docker no está instalado aquí: la integración está probada con datos simulados.
- No se ha probado UAC real, barra arriba, multi-monitor ni un juego real.
- Las traducciones están revisadas a mano, no por nativos de cada lengua.

## Arrancar

Doble clic en **Portero** del Escritorio. O
`D:\Agentes\proyectos\portero\Lanzar.cmd`.

Guía: `D:\Agentes\proyectos\portero\docs\LEEME.md`.
Idiomas: `D:\Agentes\proyectos\portero\docs\IDIOMAS.md`.
Pruebas: `D:\Agentes\proyectos\portero\docs\PRUEBAS.md`.

Sunset: **2027-02-01**.
