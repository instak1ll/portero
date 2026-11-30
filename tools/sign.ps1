# Creates a self-signed code-signing certificate for local builds.
# It is not a certificate from an authority: Windows sees it as untrusted and
# SmartScreen still warns. It signs the installer and the exe and lets us test
# the signing path. To remove the warning, buy a code-signing certificate
# (DigiCert, Sectigo, SSL.com and so on) or publish through the Microsoft Store.
param(
  [string]$Folder = 'D:\Agentes\privado\portero-firma'
)

$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path $Folder | Out-Null
$pfx = Join-Path $Folder 'portero-dev.pfx'
$passwordFile = Join-Path $Folder 'clave.txt'

if (-not (Test-Path -LiteralPath $pfx)) {
  $password = [guid]::NewGuid().ToString('N')
  Set-Content -LiteralPath $passwordFile -Value $password -NoNewline
  $securePassword = ConvertTo-SecureString $password -Force -AsPlainText
  $cert = New-SelfSignedCertificate `
    -Type CodeSigningCert `
    -Subject 'CN=Portero, O=Artem, C=ES' `
    -CertStoreLocation 'Cert:\CurrentUser\My' `
    -KeyExportPolicy Exportable `
    -KeyLength 2048 `
    -HashAlgorithm SHA256 `
    -NotAfter (Get-Date).AddYears(3)
  Export-PfxCertificate -Cert $cert -FilePath $pfx -Password $securePassword | Out-Null
  Write-Output "Certificate created: $pfx"
} else {
  Write-Output "Certificate already exists: $pfx"
}

Write-Output "Password file: $passwordFile"
Write-Output ''
Write-Output 'To build a signed installer:'
Write-Output "  `$env:CSC_LINK = '$pfx'"
Write-Output "  `$env:CSC_KEY_PASSWORD = Get-Content '$passwordFile' -Raw"
Write-Output '  pnpm exec electron-builder --win nsis --x64'
