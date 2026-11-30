# Delivery card

## What was asked

A port monitor for Windows with a taskbar widget, 12 languages, English
documentation, English screenshots, a GitHub Pages site and a Microsoft Store
package.

## What is done

- **App**: port list, detail, risk advisor, process stop, pinned ports, custom
  ports, the Pinned only mode, Free/In use/System categories, dark and light
  themes, 12 languages, taskbar widget, free movement, fullscreen hiding and the
  Local filter shared by the app and the widget, which is also the default view.
- **Screenshots**: English at 1366x768 for the README, the site and the Store.
  The only non-English screenshot is the languages one, in Simplified Chinese.
- **Documentation**: English names and English content.
- **Website**: https://instak1ll.github.io/portero/
- **Repository**: https://github.com/instak1ll/portero
- **Release**: https://github.com/instak1ll/portero/releases/tag/v1.0.0
- **Store**: English listing, assets, seven screenshots and a signed test APPX in
  `D:\Agentes\proyectos\portero\release\Portero-1.0.0-setup.appx`.
- **CI**: 111 tests in GitHub Actions, including a real Docker container.
  `main` requires the **Tipos, tests y compilación** check.

## What is not done

- The Store submission. It needs your Partner Center account, the reserved name,
  the identity and the certification. The steps are in
  `D:\Agentes\proyectos\portero\docs\STORE.md`.
- A trusted code-signing certificate for the GitHub installer. SmartScreen warns
  until the app is installed from the Store or signed by a CA.
- A real UAC approval. It needs a human click.
- A second physical monitor and a D3D-exclusive game.

## The test

```bat
cd /d "D:\Agentes\proyectos\portero"
pnpm quality
node tools\verify.mjs
node tools\live.mjs
```

- `pnpm quality`: types, tests and build.
- `node tools\verify.mjs`: 95 checks.
- `node tools\live.mjs`: 14 checks, 14 screenshots, 0 failures.

## Links

- Site: https://instak1ll.github.io/portero/
- Repository: https://github.com/instak1ll/portero
- Release: https://github.com/instak1ll/portero/releases/tag/v1.0.0
- Store guide: `D:\Agentes\proyectos\portero\docs\STORE.md`
- Tests: `D:\Agentes\proyectos\portero\docs\TESTS.md`
- Publishing: `D:\Agentes\proyectos\portero\docs\PUBLISHING.md`
