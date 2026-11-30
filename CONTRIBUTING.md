# Contributing

## Setup

Use **pnpm only**. Never npm or npx.

```bat
cd /d "D:\Agentes\proyectos\portero"
pnpm install
```

## Before a pull request

```bat
pnpm typecheck
pnpm test
pnpm build
node tools\verify.mjs
node tools\live.mjs
```

`node tools\live.mjs` needs a Windows desktop. It opens the real app, runs 13
checks and writes 14 screenshots to
`D:\Agentes\proyectos\portero\docs\screenshots`. The Docker test is skipped when
Docker is not installed and runs for real in GitHub Actions.

## Style

- TypeScript and React. No semicolons in the delivered prose.
- All user-facing text goes through `D:\Agentes\proyectos\portero\src\i18n`.
  Never hardcode a sentence in a component.
- The port catalog stores product names only. Risk text belongs in the
  dictionaries.
- Settings changes go through `sanearAjustes` in
  `D:\Agentes\proyectos\portero\electron\config.mjs`.
- The main process owns the windows, the tray and the scan. The renderer talks to
  it through `window.puente` from
  `D:\Agentes\proyectos\portero\electron\preload.cjs`.

## Pull requests

- One topic per pull request.
- Include a test for a bug fix.
- `main` requires the **Tipos, tests y compilación** check.
- CodeRabbit is configured in `D:\Agentes\proyectos\portero\.coderabbit.yaml`.
  The GitHub App has to be installed on the account for the review and the
  pre-merge checks to run.

## Docs and screenshots

The docs are in English under `D:\Agentes\proyectos\portero\docs`. The screenshots
in the README, the site and the Store are English at 1366x768. The only exception
is the languages screenshot, in Simplified Chinese.
