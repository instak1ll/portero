# Publishing Portero to the Microsoft Store

The Store submission cannot be completed from this machine without your Partner
Center account. Everything else is ready: the package, the English listing, the
screenshots, the logos and the privacy policy.

## What is ready

- `D:\Agentes\proyectos\portero\store\listing.md`: the English listing copy.
- `D:\Agentes\proyectos\portero\store\assets`: logo 300x300, icons 44, 50, 150
  and 620, tiles 310x150 and 620x300.
- `D:\Agentes\proyectos\portero\store\assets\screenshots`: seven screenshots at
  1366x768. The fourth one is the languages screenshot, in Simplified Chinese.
  The fifth one is the Local filter. The sixth one is Free. The seventh one is
  Pinned only.
- `D:\Agentes\proyectos\portero\PRIVACY.md` and the published page
  `https://instak1ll.github.io/portero/privacy.html`.
- `D:\Agentes\proyectos\portero\electron-builder.yml`, section `appx`, with
  development values.
- A test APPX at
  `D:\Agentes\proyectos\portero\release\Portero-1.0.0-setup.appx` (164 MB),
  signed with the development certificate.

## What you need to do

1. Sign in at https://partner.microsoft.com/dashboard and create or use a
   developer account. The individual or company account has a one-time fee.
2. Reserve the name **Portero** in **Apps > New product**. Partner Center assigns
   the package identity.
3. Copy these values from **App management > App identity**:
   - `Package/Identity/Name`
   - `Package/Identity/Publisher`
   - `Package/Properties/PublisherDisplayName`
   - `Application ID`
4. Replace the values in `electron-builder.yml`, section `appx`:
   `identityName`, `publisher`, `publisherDisplayName` and `applicationId`. The
   `publisher` must be exactly the Partner Center value, not `CN=Portero`.
5. Build the package:

   ```bat
   cd /d "D:\Agentes\proyectos\portero"
   pnpm exec electron-builder --win appx --x64
   ```

   The package is written to `D:\Agentes\proyectos\portero\release\`.
6. Sign it with the Windows SDK signtool if electron-builder's bundled copy
   fails:

   ```bat
   "C:\Program Files (x86)\Windows Kits\10\bin\10.0.26100.0\x64\signtool.exe" sign /fd SHA256 /f "D:\Agentes\privado\portero-firma\portero-dev.pfx" /p "THE_PASSWORD" "D:\Agentes\proyectos\portero\release\Portero-1.0.0-setup.appx"
   ```

   The `publisher` in `AppxManifest.xml` must match the certificate subject
   exactly. The development certificate is `CN=Portero, O=Artem, C=ES`.
7. In Partner Center, upload the APPX, fill the listing from
   `D:\Agentes\proyectos\portero\store\listing.md`, upload the seven screenshots
   and the logos, add the privacy policy and support URLs, choose **Developer
   tools** and submit for certification.
8. The Store signs the package with its own certificate. That removes the
   SmartScreen warning that the GitHub installer has.

## Why this cannot be finished here

- Partner Center requires your identity and your acceptance of its terms.
- Reserving the name and submitting for certification happen inside your account.
- The Store package must carry the identity that Partner Center assigns. A
  package with an invented identity cannot be published.

## Notes

- The app is free and open source. It can be published for free.
- The age rating is **Everyone**.
- The listing is in English. The app itself has 12 languages and detects the
  Windows language.
- If the Store rejects something, the usual causes are the package identity or
  the privacy policy. The policy is published at
  `https://instak1ll.github.io/portero/privacy.html`.
