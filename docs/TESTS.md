# Tests

## Local

```bat
cd /d "D:\Agentes\proyectos\portero"
pnpm typecheck
pnpm test
pnpm test:coverage
pnpm build
node tools\verify.mjs
node tools\live.mjs
```

- `pnpm test`: 107 tests passed and 1 Docker test skipped when Docker is not
  installed.
- `pnpm test:coverage`: the same suite with the thresholds in
  `D:\Agentes\proyectos\portero\vitest.config.ts`: 65% lines, 60% functions,
  55% branches and 65% statements.
- `node tools\verify.mjs`: 95 file and wiring checks.
- `node tools\live.mjs`: the real Electron app, 14 checks and 14 screenshots. It
  starts two test servers, opens the app, checks that it starts in Local with the
  5173 test server, that the Local count of the summary card matches the list, the
  Local filter in the widget, the Free filter, the detail, the theme, Settings, the
  widget switch, free movement, the languages, the fullscreen detector and the
  widget panel.

## CI

GitHub Actions runs typecheck, coverage and build on every push and pull request.
On the Ubuntu runner the Docker test runs for real against an `nginx:alpine`
container. The suite reports 111 tests in CI, including that one.

## What is covered

- `netstat`, `tasklist` and `docker ps` parsing.
- Risk rules for sensitive ports, reach and system processes.
- Settings sanitising and partial updates.
- All 12 dictionaries, placeholders and right-to-left Arabic.
- The main window, detail, filters, theme and language selector.
- The Local filter, shared by the app and the widget, which keeps only the
  development servers bound to this machine and leaves out the background apps.
- The Free filter, which lists the watched common, pinned and custom ports that
  are not listening.
- The Pinned only mode, which keeps the pinned ports and applies the status
  filters to them alone.
- The widget bar and panel.
- Multi-monitor geometry with simulated screens.
- The fullscreen detector with a real fullscreen window.

## What is not covered

- A real UAC approval. The script is
  `D:\Agentes\proyectos\portero\tools\test-admin.ps1`, but the UAC prompt needs a
  human click.
- A second physical monitor. The geometry is tested with simulated screens.
- A D3D-exclusive game with anti-cheat. The detector is tested with a real
  fullscreen window.
- Microsoft Store certification. That happens in Partner Center.
- Windows startup after a reboot.
