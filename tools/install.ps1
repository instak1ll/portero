# Creates the Portero Desktop shortcut and, optionally, the startup entry.
param(
  [switch]$StartWithWindows
)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$destino = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Portero.lnk'
$vbs = Join-Path $raiz 'Portero.vbs'
$icon = Join-Path $raiz 'build\icon.ico'

if (-not (Test-Path -LiteralPath $vbs)) { throw "Portero.vbs is missing in $raiz" }
if (-not (Test-Path -LiteralPath $icon)) { throw 'build\icon.ico is missing. Run build\make-icon.py' }

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($destino)
$shortcut.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
$shortcut.Arguments = '"' + $vbs + '"'
$shortcut.WorkingDirectory = $raiz
$shortcut.IconLocation = $icon
$shortcut.Description = 'Portero: port monitor with a taskbar widget'
$shortcut.Save()

Write-Output "Shortcut created: $destino"

if ($StartWithWindows) {
  $startup = [Environment]::GetFolderPath('Startup')
  $startupLink = Join-Path $startup 'Portero.lnk'
  Copy-Item -LiteralPath $destino -Destination $startupLink -Force
  Write-Output "Start with Windows: $startupLink"
  Write-Output 'You can also enable it in Settings > General > Start with Windows.'
}
