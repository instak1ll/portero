# Genera un certificado de firma de codigo autofirmado para las builds locales.
# No es un certificado de una autoridad: Windows lo vera como no confiable y
# SmartScreen avisara igual. Sirve para que el instalador y el exe vayan firmados
# y para probar el circuito de firma. Para quitar el aviso hace falta comprar un
# certificado de code signing (DigiCert, Sectigo, SSL.com...).
param(
  [string]$Carpeta = 'D:\Agentes\privado\portero-firma'
)

$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path $Carpeta | Out-Null
$pfx = Join-Path $Carpeta 'portero-dev.pfx'
$clave = Join-Path $Carpeta 'clave.txt'

if (-not (Test-Path -LiteralPath $pfx)) {
  $texto = [guid]::NewGuid().ToString('N')
  Set-Content -LiteralPath $clave -Value $texto -NoNewline
  $segura = ConvertTo-SecureString $texto -Force -AsPlainText
  $cert = New-SelfSignedCertificate `
    -Type CodeSigningCert `
    -Subject 'CN=Portero, O=Artem, C=ES' `
    -CertStoreLocation 'Cert:\CurrentUser\My' `
    -KeyExportPolicy Exportable `
    -KeyLength 2048 `
    -HashAlgorithm SHA256 `
    -NotAfter (Get-Date).AddYears(3)
  Export-PfxCertificate -Cert $cert -FilePath $pfx -Password $segura | Out-Null
  Write-Output "Certificado creado: $pfx"
} else {
  Write-Output "Certificado ya existente: $pfx"
}

Write-Output "Clave: $clave"
Write-Output ''
Write-Output 'Para compilar firmado:'
Write-Output "  `$env:CSC_LINK = '$pfx'"
Write-Output "  `$env:CSC_KEY_PASSWORD = Get-Content '$clave' -Raw"
Write-Output '  pnpm exec electron-builder --win nsis --x64'
