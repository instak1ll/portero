# Portero guide

Portero is a port monitor for Windows. It has two windows: the main window and a
small widget that lives in the taskbar.

![Portero](../assets/app.png)

## Run it

- Double-click **Portero** on the Desktop.
- For development:

  ```bat
  cd /d "D:\Agentes\proyectos\portero"
  pnpm install
  pnpm build
  pnpm start
  ```

- For the installer:

  ```bat
  cd /d "D:\Agentes\proyectos\portero"
  pnpm exec electron-builder --win nsis --x64
  ```

## Main window

- **Top bar**: theme, Settings, minimize and close.
- **Left rail**: the summary (In use, Free, System and Local, plus the watched
  total), pinned ports, the widget switches and the administrator warning.
- **List**: the app opens in **Local**. Search with `Ctrl+K`, filter by All,
  Local, In use, Free and System. Turn off **Show all ports** to see only the
  common list.
- **Local** (the default view): only the running dev servers bound to this
  machine (Vite, ComfyUI, Node, Python...). The Windows services, the background
  apps and the ports exposed to the network are left out.
- **Pinned only**: switch it on to hide everything except the ports you pinned.
  The status filters then apply to the pinned ports alone.
- **Free, In use and System**: Free lists the watched common, pinned and custom
  ports that are not listening. It is the fastest way to see that a server did
  not start. In use lists the ports that a process holds. System lists the ports
  owned by Windows.
- **Rows**: port, service, process and PID, reach, risk and status.
- **Detail**: click a row to see why the port is open, how far it reaches, the
  process, the container, the path and the actions.
- **Stop a process**: the button asks twice. The second click is the one that
  ends the process. System ports are never offered.

## The widget

- It is anchored inside the Windows taskbar.
- Click it to unfold the list.
- Right-click it for the menu: hide, remove, free movement or anchor again.
- **Free movement** detaches it from the taskbar so you can place it anywhere.
  The same menu anchors it again.
- It hides itself while a fullscreen app or game is in front and comes back when
  the app closes.

## Settings

- **Theme**: dark or light.
- **Language**: detect Windows or pick one of the 12 languages.
- **Frequency**: read the ports every 1, 2, 3 or 5 seconds.
- **Order**: by port, by in-use first or by process name.
- **Show all ports** (on by default) and **Include outgoing connections**.
- **Pinned ports** and **custom ports**.
- **Taskbar widget** and **free movement**.
- **Start with Windows**.
- **Data folder** and **administrator** status.

## Data

- Settings: `%APPDATA%\Portero\settings.json`.
- Log: `%APPDATA%\Portero\app.log`.
- Uninstalling keeps the data folder unless you remove it yourself.

## Administrator

Without administrator rights Portero can watch every port, but it can only stop
processes owned by your session. The app says so in the left rail and offers
**Restart as administrator**.
