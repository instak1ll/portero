# Publishing

## Repository

- Code: https://github.com/instak1ll/portero
- Release: https://github.com/instak1ll/portero/releases/tag/v1.0.0
- CI: https://github.com/instak1ll/portero/actions/workflows/ci.yml
- Website: https://instak1ll.github.io/portero/

## Installer

`D:\Agentes\proyectos\portero\release\Portero-1.0.0-setup.exe`, 122.5 MB. It
installs per user in
`C:\Users\Linux\AppData\Local\Programs\Portero` and creates the Desktop shortcut.

The installer is signed with a self-signed certificate,
`CN=Portero, O=Artem, C=ES`. `Get-AuthenticodeSignature` returns `UnknownError`
because the root is not a public authority. **SmartScreen still warns.** A
certificate from a CA or the Microsoft Store removes that warning.

The certificate and its password live in
`D:\Agentes\privado\portero-firma` and are not committed.

## Website

The landing is in `D:\Agentes\proyectos\portero\site`. It is plain HTML, CSS and
JavaScript. GitHub Pages publishes it with
`D:\Agentes\proyectos\portero\.github\workflows\pages.yml`.

- Site: https://instak1ll.github.io/portero/
- Privacy: https://instak1ll.github.io/portero/privacy.html

## CI

GitHub Actions runs typecheck, coverage and build on every push and pull request.
On Ubuntu the Docker test runs against a real `nginx:alpine` container. The suite
reports 111 tests. `main` requires the **Tipos, tests y compilación** check.

## CodeRabbit

`D:\Agentes\proyectos\portero\.coderabbit.yaml` has the path instructions and a
pre-merge check in error mode. The GitHub App still has to be installed on the
account at https://github.com/apps/coderabbitai and given access to
`instak1ll/portero`.

## Microsoft Store

The English listing, the assets, the seven screenshots and a signed test APPX are
ready. The submission needs Partner Center and the identity it assigns. The steps
are in `D:\Agentes\proyectos\portero\docs\STORE.md`.

## Screenshots

- README, site and Store: English at 1366x768.
- The only non-English screenshot is the languages one, in Simplified Chinese.
- Sources: `D:\Agentes\proyectos\portero\assets`,
  `D:\Agentes\proyectos\portero\site\assets` and
  `D:\Agentes\proyectos\portero\store\assets\screenshots`.

Sunset: **2027-02-01**.
