# Languages

Portero speaks 12 languages:

| Code | Language | Native name |
|---|---|---|
| `en` | English | English |
| `es` | Spanish | Español |
| `zh-CN` | Simplified Chinese | 简体中文 |
| `fr` | French | Français |
| `de` | German | Deutsch |
| `it` | Italian | Italiano |
| `pt` | Portuguese | Português |
| `ru` | Russian | Русский |
| `ja` | Japanese | 日本語 |
| `ko` | Korean | 한국어 |
| `ar` | Arabic | العربية |
| `hi` | Hindi | हिन्दी |

## Detection

On start the app reads the Windows language. It asks `app.getLocale()` first and
then `app.getPreferredSystemLanguages()`, so a Windows in Spanish with English
listed first still opens in Spanish.

The selector in Settings has **System** plus the 12 languages. The choice is saved
in `%APPDATA%\Portero\settings.json`.

## Right to left

Arabic sets `dir="rtl"` on the document. The layout mirrors the list, the rail and
the settings dialog.

## Where the text lives

- `D:\Agentes\proyectos\portero\src\i18n\es.ts` is the base dictionary. Its keys
  define the `Clave` type.
- The other 11 files are `Record<Clave, string>` and must have every key.
- The interface uses `useT()` from
  `D:\Agentes\proyectos\portero\src\i18n\context.tsx`.
- The port catalog in
  `D:\Agentes\proyectos\portero\electron\advisor.mjs` stores product names
  only. The risk text and the descriptions come from the dictionaries, so they
  change with the language.

The catalog used to carry Spanish descriptions. That text was shown in every
language because it did not go through the dictionary. It is gone. The service
names are product names and stay the same in every language by design.

## Add a language

1. Copy `D:\Agentes\proyectos\portero\src\i18n\en.ts` to the new code.
2. Translate every value and keep the placeholders (`{n}`, `{puerto}`, `{motor}`).
3. Add the language to `D:\Agentes\proyectos\portero\src\i18n\index.ts` with its
   native name and its right-to-left flag.
4. Add the file to `D:\Agentes\proyectos\portero\src\i18n\index.ts`.
5. Run `pnpm test`. The i18n test checks that every key exists and that the
   placeholders match.

## Known gap

The 12 translations are written by hand but have not been reviewed by native
speakers of every language. Product names and the port catalog labels stay in
English by design. The interface and the risk text are translated.
