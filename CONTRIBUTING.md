# Contribuir a Portero

## Antes de abrir un pull request

```bat
pnpm typecheck
pnpm test:coverage
pnpm build
```

Los tres tienen que estar en verde. GitHub Actions los ejecuta en cada PR y el
check de CodeRabbit no deja fusionar si fallan.

## Reglas de los tests

- Un cambio de comportamiento lleva un test en `tests/` que falle sin el cambio.
- Un texto nuevo o cambiado se añade a **los 12 diccionarios** de `src/i18n/`.
  El test de claves falla si falta uno, si hay un texto vacío o si se pierde un
  marcador `{x}`.
- Los cambios de escaneo, riesgo o ajustes van con test en
  `tests/puertos.test.ts`, `tests/asesor.test.ts` o `tests/config.test.ts`.
- Los cambios de interfaz van con test en `tests/app.test.tsx` o
  `tests/widget.test.tsx`.
- No se baja el umbral de cobertura de `vitest.config.ts` para que pase un PR.
- En Windows, si toca el widget, se pasa además `node tools\vivo.mjs`, que abre
  la app real y comprueba tema, movimiento libre, idiomas e interruptor.

## Estilo

- TypeScript en la interfaz, ESM en el proceso principal.
- Nada de dependencias nuevas en `electron/` sin justificarlo.
- Comandos de Windows con `execFile` y argumentos separados, nunca por shell.
- Las rutas de los documentos, completas.

## Lo que no se toca

- `build/vigilante.exe` se compila desde `tools/vigilante/Programa.cs` con
  `tools\vigilante\compilar.ps1`. No se edita el binario a mano.
- Los ajustes se guardan en `%APPDATA%\Portero\ajustes.json`. Un cambio de
  formato tiene que pasar por `sanearAjustes` y por `tests/config.test.ts`.
