# App design

Portero has a main window and a taskbar widget. Both read the same package from
the main process.

## Main window

- A custom title bar with the icon, the name, the version, the live status, the
  theme button, Settings, minimize and close.
- A left rail with the summary (In use, Free, System and Local, plus the watched
  total), the pinned ports, the widget switches and the administrator warning.
- A port list with search, filters and columns for port, process, reach, risk and
  status. The filters are All, Local, In use, Free and System. The app opens in
  Local, which keeps only the development servers bound to this machine, and
  remembers whatever filter the user picks. Free lists the watched ports that are
  not listening. Pinned only hides everything except the pinned ports.
- A detail panel that opens under the selected row with the reason, the process,
  the container, the path and the actions.

## Taskbar widget

- A 236x44 bar anchored inside the Windows taskbar.
- The bar shows the port count and the number in use.
- Click it to unfold a 396 pixel panel with the same All, Local, In use, Free and
  System filter as the app.
- Right-click it for the menu: hide, remove, free movement and anchor.
- Free movement detaches it from the taskbar. A flag file tells the native
  watchdog to release the window.
- A native watchdog hides it while a fullscreen app is in front.

## Theme

Dark and light only. The `auto` value was removed because it followed Windows
and opened the app as a white rectangle on a light Windows theme. The window is
hidden until React has painted and signals `ventana:lista`.

## Data

- `netstat -ano` for the port table.
- `tasklist` for the process names and sessions.
- `docker ps` for the container names.
- PowerShell for the process path when the detail opens.
- Settings in `%APPDATA%\Portero\settings.json`.

## Languages

The interface and the risk text come from the 12 dictionaries. The catalog stores
product names only. See `D:\Agentes\proyectos\portero\docs\LANGUAGES.md`.
