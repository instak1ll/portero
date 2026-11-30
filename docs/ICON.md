# Icon

The icon is a dark rounded square with three horizontal port bars: green for free,
amber for in use and blue for system. It is drawn by
`D:\Agentes\proyectos\portero\build\make-icon.py`.

## Files

- `D:\Agentes\proyectos\portero\build\icon.png`: 256x256 PNG for the window, the
  tray and the README.
- `D:\Agentes\proyectos\portero\build\icon.ico`: multi-size ICO for the installer
  and the shortcut.
- `D:\Agentes\proyectos\portero\site\assets\icon.png`: copy for the website.
- `D:\Agentes\proyectos\portero\store\assets\logo-300.png` and the other Store
  logos are generated from the same design by
  `D:\Agentes\proyectos\portero\build\make-store-assets.py`.

## Generate

```bat
cd /d "D:\Agentes\proyectos\portero"
python build\make-icon.py
python build\make-store-assets.py
```

The scripts use Pillow. The icon is original and does not use the Porter icon.
