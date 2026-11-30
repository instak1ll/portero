# Privacy

Portero is a local desktop app. It has no account, no analytics and no telemetry.

## What it reads

- The list of ports on this computer, through `netstat` and `tasklist`.
- The name, PID and path of the process behind a port, when you open its detail.
- Published container ports, through `docker ps` if Docker is installed.

## What it stores

Settings live in `%APPDATA%\Portero\settings.json` on this computer. They include
the theme, language, pinned ports, widget position and window settings. There is
also a local `app.log` for the app's own diagnostics. Nothing is uploaded.

## What it sends

Nothing. Portero does not contact a server. The installer and the releases are
downloaded from GitHub by you, not by the app.

## Third parties

The app uses Electron, React, Vite and a small native helper compiled with the
.NET Framework compiler that ships with Windows. None of them receives your data
from Portero.

## Contact

Open an issue at <https://github.com/instak1ll/portero/issues>.

Last updated: 29 November 2026.
