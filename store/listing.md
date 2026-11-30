# Microsoft Store listing — Portero

Copy for Partner Center. Everything below is in English because the Store listing
is in English.

## Identity

| Field | Value |
|---|---|
| App name | Portero — Port Monitor |
| Category | Developer tools |
| Price | Free |
| Age rating | Everyone |
| Supported languages | English, Spanish, Simplified Chinese, French, German, Italian, Portuguese, Russian, Japanese, Korean, Arabic, Hindi |
| System requirements | Windows 10 or 11, x64 |
| Website | https://instak1ll.github.io/portero/ |
| Support | https://github.com/instak1ll/portero/issues |
| Privacy policy | https://instak1ll.github.io/portero/privacy.html |

## Short description (max 270 characters)

See every open port on Windows, the process behind it, how far it reaches, and close it in two clicks. A quiet taskbar widget, 12 languages, no account, no telemetry.

## Description (max 10,000 characters)

Portero is a quiet port monitor for Windows. It shows every port on your PC, which process holds it, how far it reaches, and lets you close it in two clicks. A small pill lives in the Windows taskbar: click it and the list unfolds above the bar.

**Know what is open**
Every row shows the port, the likely service, the process name and PID, the listening address, the reach and a risk level. Free ports stay in the list when you pin them, so one glance tells you whether your server started.

**Why is this port open?**
Click a port and Portero explains what it probably is, whether it is bound to this machine, the local network or all interfaces, and what to do about it. A sensitive service exposed on all interfaces is marked high risk. A Windows service is marked as system and never offered for closing.

**Close it safely**
The close button asks twice: the second click is the one that ends the process. System ports are never offered. Without administrator rights Portero says so and offers to restart elevated.

**A taskbar widget**
The widget is anchored inside the Windows taskbar. Click it for the list, right-click it to hide it, remove it or set it free. Free movement detaches it from the bar so you can place it anywhere on screen. It hides itself while a fullscreen app or game is in front.

**12 languages**
English, Spanish, Simplified Chinese, French, German, Italian, Portuguese, Russian, Japanese, Korean, Arabic (right to left) and Hindi. It detects the Windows language and you can change it in Settings.

**Docker**
Published ports show the container name and image instead of `com.docker.backend`.

**Local filter, the default view**
Portero opens showing only the running dev servers bound to this machine, such as ComfyUI, Vite, Node or Python. The Windows services, the background apps and the ports exposed to the network are hidden. Switch to All, In use, Free or System whenever you want: the choice is remembered.

**Pinned only**
One switch hides everything except the ports you pinned. The status filters then apply to the pinned ports alone, so you can check your own services at a glance.

**Free, In use and System**
The filters tell you what is available, what is held and what the system owns. Free lists the watched common, pinned and custom ports that are not listening.

**Local by design**
No account, no analytics, no telemetry. Portero reads the local port table with `netstat`, `tasklist` and `docker ps`. Settings live in `%APPDATA%\Portero`.

**Small details**
Dark and light themes. Search with Ctrl+K. Filter by Free, In use or System. Every listening port is shown by default. Add the local port of outgoing connections in Settings.

## Keywords (max 7)

port monitor, open ports, taskbar widget, developer tools, docker, network, windows

## What's new in 1.0.0

First public release. Port list, taskbar widget with free movement, the Local filter shared by the app and the widget and shown by default, the Pinned only mode, Free/In use/System categories, risk advisor, Docker container names, 12 languages, dark and light themes, and a test suite with 111 tests.

## Screenshots

Upload the seven files in `store/assets/screenshots` in this order:

1. `01-app.png` — the dark theme on the default Local view.
2. `02-detail.png` — the “Why is this port open?” panel.
3. `03-light.png` — the light theme.
4. `04-chinese.png` — Settings in Simplified Chinese.
5. `05-local.png` — the Local filter, where the app opens: only the dev servers bound to this machine.
6. `06-free.png` — the Free filter with the watched ports that are not listening.
7. `07-pinned.png` — the Pinned only mode with the five pinned ports.

All are 1366x768 PNG.

## Store logo and tiles

- `logo-300.png` — Store logo (300x300).
- `logo-150.png`, `logo-50.png`, `logo-44.png` — app icons.
- `tile-310x150.png`, `tile-620x300.png` — wide tiles.
- `logo-620.png`, `logo-1080.png` — extra square art if Partner Center asks.

## Notes

- The Store signs the package, so the SmartScreen warning from the GitHub
  installer disappears.
- The package identity in Partner Center must replace the placeholders in
  `electron-builder.yml` before submitting. See `docs/STORE.md`.
