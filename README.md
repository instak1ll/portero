# Portero — Port Monitor

<div align="center">

<img src="build/icon.png" alt="Portero icon" width="112" height="112" />

![Portero](https://img.shields.io/badge/Portero-Port%20Monitor-blue)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)
![Windows](https://img.shields.io/badge/platform-Windows-0078d4)
![Languages](https://img.shields.io/badge/languages-12-3ed598)

[![CI](https://github.com/instak1ll/portero/actions/workflows/ci.yml/badge.svg)](https://github.com/instak1ll/portero/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/instak1ll/portero)](https://github.com/instak1ll/portero/releases)
[![Website](https://img.shields.io/badge/website-live-3ed598)](https://instak1ll.github.io/portero/)
[![License](https://img.shields.io/badge/license-MIT-3a3a3a)](LICENSE)

**A small, local-first port monitor for Windows, built with Electron, React and TypeScript.**

[Website](https://instak1ll.github.io/portero/) · [Download](https://github.com/instak1ll/portero/releases) · [Issues](https://github.com/instak1ll/portero/issues)

</div>

![Portero in the dark theme](assets/app.png)

Portero shows every port on your PC, which process holds it, how far it reaches,
and whether it should be open at all. A small pill lives in the Windows taskbar:
click it and the list unfolds above the bar.

No account. No cloud. Everything is read locally with `netstat`, `tasklist` and
`docker ps`.

## Features

- **Real-time port monitoring** — every common developer port and every listening
  port on the machine, refreshed every two seconds.
- **Taskbar widget** — anchored inside the Windows taskbar. Click it to unfold the
  list, right-click it to hide it, remove it or set it free.
- **Free movement** — a native helper detaches the widget from the taskbar so you
  can place it anywhere on screen, then anchor it again.
- **Why is this port open?** — click any port to see the likely service, how far
  it reaches (this machine, local network, all interfaces) and what to do about it.
  Sensitive services exposed to the network are marked high risk.
- **Process management** — close the process behind a port with two clicks. The
  second click is the one that ends it. System ports are never offered.
- **Admin detection** — Portero warns when it is not elevated and offers to
  restart as administrator in one click.
- **Smart filtering** — filter by All, Local, In use, Free or System, and search
  by port number, process, service or container with `Ctrl+K`.
- **Pinned ports** — keep the ports you use in the list even when nothing is
  listening, so one glance tells you whether the server started.
- **Show all ports** — every listening port is shown by default, not only the
  common list. Turn it off in Settings to see only the usual ports.
- **Free, In use and System** — the list tells you what is available, what is
  held and what the system owns. **Free** shows the watched ports that are not
  listening, so you can see at a glance that your server did not start.
- **Pinned only** — one switch hides everything except the ports you pinned, so
  you can check your own services at a glance. The status filters then apply to
  the pinned ports alone.
- **Local filter, on by default** — the app opens showing only the running dev
  servers bound to this machine, like ComfyUI, Vite, Node or Python. One click
  hides the Windows services, the background apps and the network-exposed ports.
  Switch to All, In use, Free or System whenever you want: Portero remembers your
  choice and the summary card counts Local next to In use, Free and System.
- **Docker** — published ports show the container name and image instead of
  `com.docker.backend`.
- **12 languages** — English, Spanish, Simplified Chinese, French, German,
  Italian, Portuguese, Russian, Japanese, Korean, Arabic (RTL) and Hindi. Detects
  the Windows language and can be changed in Settings.
- **Dark and light themes** — minimal near-black and a soft light theme, applied
  before the first paint.
- **Custom title bar** — frameless window with integrated controls.
- **Local by design** — no account, no analytics, no telemetry. Settings live in
  `%APPDATA%\Portero\settings.json`.
- **Hides in fullscreen** — a small native watchdog hides the widget while an app
  or game is in front, and brings it back when you leave.

## Screenshots

| Dark | Light |
|---|---|
| ![Dark theme](assets/app.png) | ![Light theme](assets/light.png) |

| Why is it open? | Widget | 12 languages |
|---|---|---|
| ![Why is this port open](assets/detail.png) | ![Taskbar widget](assets/widget.png) | ![Settings in Chinese](assets/chinese.png) |

<p align="center"><img src="assets/taskbar.png" alt="The Portero widget in the Windows taskbar" width="236" /></p>

| Pinned only | Free |
|---|---|
| ![Pinned only](assets/pinned.png) | ![Free](assets/free.png) |

| Local filter | Widget, local |
|---|---|
| ![Local filter](assets/local.png) | ![Widget, local](assets/widget-local.png) |

| Taskbar, local |
|---|
| ![Taskbar, local](assets/bar-local.png) |

## Download

The easiest way is the Windows installer:

**[Portero-1.0.0-setup.exe](https://github.com/instak1ll/portero/releases/download/v1.0.0/Portero-1.0.0-setup.exe)** · 122.5 MB · Windows 10/11 x64.

Check the download against [SHA256SUMS.txt](https://github.com/instak1ll/portero/releases/download/v1.0.0/SHA256SUMS.txt).

The build is signed with a local development certificate, so Windows SmartScreen
may warn. Choose **More info**, then **Run anyway**. A trusted certificate or the
Microsoft Store removes that warning.

### Microsoft Store

The Store listing is prepared and waiting for a Partner Center account. The
package, the English listing copy, the screenshots and the logos are in `store/`.
See [docs/STORE.md](docs/STORE.md) for the exact steps. Once published, the
Store signs the package and SmartScreen stops warning.

## Build from source

```bash
pnpm install
pnpm build
pnpm start
```

The installer is built with electron-builder:

```bash
pnpm exec electron-builder --win nsis --x64
```

## Tests

```bash
pnpm typecheck
pnpm test
pnpm test:coverage
pnpm build
node tools/verify.mjs    # 95 file and wiring checks
node tools/live.mjs         # real Electron app, 14 screenshots (Windows)
```

`pnpm test` runs 107 tests locally. The Docker test runs for real in GitHub
Actions (a `nginx:alpine` container) and is skipped on machines without Docker.
The suite reports 111 tests in CI. It covers port parsing, risk rules, settings,
all 12 dictionaries, the app, the widget, the multi-monitor geometry, the Local
filter and the fullscreen detector.

GitHub Actions runs typecheck, coverage and build on every push and pull request.
`main` is protected and requires the **Tipos, tests y compilación** check.
CodeRabbit is configured with path instructions and a pre-merge check; see
[CONTRIBUTING.md](CONTRIBUTING.md).

## Tech stack

### Frontend

- **React 19** — UI
- **TypeScript 5.9** — type safety
- **Vite 6** — build
- **Hand-written CSS** — no UI framework, no runtime CSS

### Desktop

- **Electron 45** — window, tray, IPC and the widget windows
- **Node 24** — `netstat`, `tasklist`, `docker ps`
- **C# / .NET Framework** — `tools/watchdog/Program.cs`, the native taskbar
  anchoring, fullscreen detection and free movement, compiled to
  `build/watchdog.exe` with the compiler that ships with Windows

### Quality

- **Vitest 5** + Testing Library — 107 local tests
- **GitHub Actions** — typecheck, coverage, build, real Docker test
- **CodeRabbit** — review and pre-merge checks

## Privacy

Portero reads your local port table and stores its settings on your computer. It
does not send anything. Read the full [privacy policy](PRIVACY.md).

## License

MIT. See [LICENSE](LICENSE).
