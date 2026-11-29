# Idiomas de Portero

Portero trae 12 idiomas completos. El motor está en `src/i18n` y no tiene
dependencias.

## Los que hay

| Código | Idioma | Archivo |
|---|---|---|
| `es` | Español (base) | `src/i18n/es.ts` |
| `en` | English | `src/i18n/en.ts` |
| `zh-CN` | 简体中文 | `src/i18n/zh-CN.ts` |
| `fr` | Français | `src/i18n/fr.ts` |
| `de` | Deutsch | `src/i18n/de.ts` |
| `it` | Italiano | `src/i18n/it.ts` |
| `pt` | Português | `src/i18n/pt.ts` |
| `ru` | Русский | `src/i18n/ru.ts` |
| `ja` | 日本語 | `src/i18n/ja.ts` |
| `ko` | 한국어 | `src/i18n/ko.ts` |
| `ar` | العربية (de derecha a izquierda) | `src/i18n/ar.ts` |
| `hi` | हिन्दी | `src/i18n/hi.ts` |

## Cómo se elige

1. Al arrancar, el proceso principal manda a la interfaz la lista
   `idiomasSistema` (`app.getLocale()`, `app.getSystemLocale()` y
   `app.getPreferredSystemLanguages()`).
2. Si el ajuste es `sistema`, la interfaz usa la primera lengua de esa lista que
   tenga diccionario. Si no hay ninguna, cae a inglés.
3. En Ajustes > Idioma se puede forzar cualquiera de las 12.
4. El árabe pone `dir="rtl"` en el documento.

## Añadir una lengua

1. Copia `src/i18n/en.ts` a `src/i18n/<código>.ts`.
2. Traduce todos los valores. **No traduzcas los marcadores** `{n}`, `{pid}`,
   `{puerto}`, `{servicio}`... El test de claves compara los marcadores.
3. Añade el código a `Idioma`, al objeto `DICCIONARIOS` y a la lista `IDIOMAS` en
   `src/i18n/index.ts`, y al mapa `MAPA_BASE` si quieres que se detecte desde
   Windows.
4. Ejecuta `pnpm test`. El test `tests/i18n.test.ts` comprueba que hay
   exactamente las mismas claves que `es.ts`, que no hay textos vacíos y que los
   marcadores coinciden.

No hay que tocar ningún componente: todo el texto sale de `useT()`.

## Notas de estilo

- Los nombres de servicio (PostgreSQL, Vite, SMB) no se traducen.
- Los textos de consejo son frases cortas. Si una traducción necesita más
  espacio, la interfaz hace salto de línea y no se corta.
- El chino, el japonés y el coreano no necesitan plurales: las claves usan
  `{n}` y cada lengua escribe su forma.
