# Launches Portero as administrator to test stopping service processes.
# Windows shows the UAC prompt: click Yes.
# Usage: double-click or
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\test-admin.ps1

$ErrorActionPreference = 'Stop'
$installed = Join-Path $env:LOCALAPPDATA 'Programs\Portero\Portero.exe'
$electron = 'D:\Agentes\proyectos\portero\node_modules\electron\dist\electron.exe'
$raiz = 'D:\Agentes\proyectos\portero'

if (Test-Path -LiteralPath $installed) {
  Write-Output "Opening the installed version as administrator: $installed"
  Start-Process -FilePath $installed -Verb RunAs
} else {
  Write-Output 'Opening the development version as administrator.'
  Start-Process -FilePath $electron -ArgumentList $raiz -Verb RunAs
}

Write-Output 'Accept the UAC prompt. If the left rail does not show the administrator warning, the app is elevated.'
Write-Output 'Test: pin 445 (SMB) and press End process. Without admin it returns access denied. With admin it also does: it is a system process and the app does not offer it.'
