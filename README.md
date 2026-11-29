# Portero

**A quiet port monitor for Windows with a taskbar widget that unfolds the list, 12 languages, and a test suite that guards every change.**

[![CI](https://github.com/instak1ll/portero/actions/workflows/ci.yml/badge.svg)](https://github.com/instak1ll/portero/actions/workflows/ci.yml)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)
![Platform](https://img.shields.io/badge/platform-Windows-0078d4)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

![Portero](assets/app.png)

Portero shows which ports are open on your PC, which process owns each one, how
far it reaches, and whether it should be open at all. It lives in the taskbar as
a small pill. Click it and the list unfolds above the bar.

No account. No cloud. Everything is read locally with `netstat`, `tasklist` and
`docker ps`.

## Features

- **Live port list** with status, process, PID, listening address and risk.
- **Taskbar widget**: anchored inside the Windows taskbar, unfolds the list on
  click, closes on Escape or focus loss.
- **Free movement**: right-click the widget > Free movement. The native helper
  detaches it from the taskbar and you can drag it anywhere. The same menu
  anchors it again.
- **Why is this port open?** Every row explains the likely service, how far it
  reaches (this machine, local network, all interfaces) and what to do.
- **Kill with two clicks**: the second click is the one that ends the process.
  System ports are never offered.
- **Pin ports** so they stay in the list even when nothing is listening.
- **Docker**: published ports show the container name and image.
- **12 languages**: English, Spanish, Simplified Chinese, French, German,
  Italian, Portuguese, Russian, Japanese, Korean, Arabic (RTL) and Hindi. It
  detects the Windows language and you can override it in Settings.
- **Dark and light themes**, applied before the first paint.
- **Hides during fullscreen apps and games** through a small native watchdog.
- **100% local**. Settings live in `%APPDATA%\Portero\ajustes.json`.

## Install

Download the latest `Portero-x.y.z-setup.exe` from
[Releases](https://github.com/instak1ll/portero/releases) and run it. It installs
per user, creates a Desktop shortcut, and does not need administrator rights.

> The installer is signed with a local development certificate. Windows
> SmartScreen will still warn because the certificate is not from a public
> authority. Choose **More info > Run anyway**. A trusted code-signing
> certificate is required to remove that warning.

Requires Windows 10 or 11, x64.

## Build from source

```bash
pnpm install
pnpm build
pnpm start
```

The installer is built with electron-builder:

```bash
# Optional: sign with a certificate (CSC_LINK / CSC_KEY_PASSWORD)
pnpm exec electron-builder --win nsis --x64
```

The app itself is Electron 45 + React 19 + Vite 6 + TypeScript. The taskbar
anchoring, fullscreen detection and free movement come from a small C# helper in
`tools/vigilante/Programa.cs`, compiled to `build/vigilante.exe`.

## Tests

```bash
pnpm typecheck
pnpm test
pnpm test:coverage
pnpm build
node tools/verificar.mjs    # 95 file and wiring checks
node tools/vivo.mjs         # real Electron app, 10 screenshots (Windows)
```

`pnpm test` runs 100+ Vitest tests: port parsing, risk rules, settings, all 12
dictionaries, the app, the widget and the multi-monitor geometry. The Docker test
runs for real in GitHub Actions and is skipped on machines without Docker.

GitHub Actions runs typecheck, coverage and build on every push and pull request.
CodeRabbit is configured with path instructions and a pre-merge check that blocks
a PR when the CI is not green. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Screenshots

| Detail | Widget | Light |
|---|---|---|
| ![Detail](assets/detail.png) | ![Widget](assets/widget.png) | ![Light](assets/light.png) |

| Simplified Chinese | Taskbar |
|---|---|
| ![Chinese](assets/chinese.png) | ![Taskbar](assets/taskbar.png) |

## Clean room

Portero is a clean-room recreation inspired by
[t21dev/porter-app](https://github.com/t21dev/porter-app). The original was read
to understand the behaviour. No code, styles, catalog or advisor text was
copied. The port catalog, risk rules, UI and widget are original. See
[ATTRIBUTION.md](ATTRIBUTION.md).

## License

MIT. See [LICENSE](LICENSE).
