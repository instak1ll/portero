# Plan and decisions

## Objective

A port monitor for Windows with two surfaces: a main window and a small widget
anchored to the taskbar that unfolds the port list when clicked. The app must be
local, fast, usable without an account and translated into 12 languages.

## Stack

**Electron 45 + React 19 + Vite 6 + TypeScript 5.9**. No Tauri.

The widget needs to be owned by the Windows taskbar with
`SetWindowLongPtr(GWLP_HWNDPARENT, Shell_TrayWnd)` and hidden when a fullscreen
app is in front. That native piece is in
`D:\Agentes\proyectos\portero\tools\watchdog\Program.cs`, compiled to
`D:\Agentes\proyectos\portero\build\watchdog.exe`. Electron is already installed
and tested on this machine.

## Modules

```text
D:\Agentes\proyectos\portero\electron\
  main.mjs        window, widget, tray, IPC, periodic scan
  preload.cjs     contextBridge
  ports.mjs       pure netstat, tasklist and docker parsing
  advisor.mjs     port catalog and risk rules
  config.mjs      settings and sanitising
  screen.mjs      multi-monitor geometry
  selftest.mjs    live test with screenshots
  watchdog.mjs    bridge to build\watchdog.exe
D:\Agentes\proyectos\portero\src\app\
  main.tsx        React entry
  App.tsx         main window
  List.tsx        port list and detail
  Sidebar.tsx     summary, pinned ports, widget switches
  Settings.tsx    settings dialog
  TitleBar.tsx    custom title bar
  styles.css      theme and layout
D:\Agentes\proyectos\portero\src\i18n\
  es.ts, en.ts, zh-CN.ts, fr.ts, de.ts, it.ts, pt.ts, ru.ts, ja.ts, ko.ts, ar.ts, hi.ts
  context.tsx     language provider and direction
D:\Agentes\proyectos\portero\src\widget\
  Bar.tsx         taskbar bar
  Panel.tsx       unfolded panel
```

## Data flow

1. `main.mjs` reads `netstat -ano`, `tasklist` and `docker ps`.
2. `ports.mjs` parses the text and builds the rows.
3. `advisor.mjs` names the service and assigns a risk.
4. `main.mjs` sends the package to the main window and the widget over IPC.
5. `src/i18n` turns the labels and risk rules into the selected language.

## Decisions

- **Electron** instead of Tauri because the native taskbar anchoring already works
  in this author's Notas Taskbar project and rewriting it in Rust adds risk with
  no visible gain.
- **PID lock file plus `show.flag`** instead of
  `app.requestSingleInstanceLock`, because the installed exe returned false and
  exited with code 0.
- **The window is hidden until React signals `ventana:lista`**, with a 2.5 second
  fallback, so it never opens as a white rectangle.
- **The catalog carries product names only**. The risk text and the interface
  strings live in the 12 dictionaries. That fixes the Spanish copy that used to
  leak into every language.
- **The screenshots are English at 1366x768**, except the languages screenshot,
  which is in Simplified Chinese.
- **The docs and file names are English**.
- **The Store package is prepared but not submitted**. That needs Partner Center.

## Limits

- The installer is signed with a local certificate, so SmartScreen warns.
- A real UAC test needs a human click.
- There is only one physical monitor on this machine.
- A D3D-exclusive game is not available for testing. The fullscreen detector is
  tested with a real fullscreen window.

Sunset: **2027-02-01**.
