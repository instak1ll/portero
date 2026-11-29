# Crea el acceso directo de Portero en el Escritorio y, si se pide, en el arranque.
param(
  [switch]$ArranqueConWindows
)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$destino = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Portero.lnk'
$vbs = Join-Path $raiz 'Portero.vbs'
$icono = Join-Path $raiz 'build\icono.ico'

if (-not (Test-Path -LiteralPath $vbs)) { throw "No esta Portero.vbs en $raiz" }
if (-not (Test-Path -LiteralPath $icono)) { throw "No esta build\icono.ico. Ejecuta build\hacer-icono.py" }

$shell = New-Object -ComObject WScript.Shell
$acceso = $shell.CreateShortcut($destino)
$acceso.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
$acceso.Arguments = '"' + $vbs + '"'
$acceso.WorkingDirectory = $raiz
$acceso.IconLocation = $icono
$acceso.Description = 'Portero: monitor de puertos con widget en la barra de tareas'
$acceso.Save()

Write-Output "Acceso creado: $destino"

if ($ArranqueConWindows) {
  $inicio = [Environment]::GetFolderPath('Startup')
  $enArranque = Join-Path $inicio 'Portero.lnk'
  Copy-Item -LiteralPath $destino -Destination $enArranque -Force
  Write-Output "Arranque con Windows: $enArranque"
  Write-Output 'Tambien se puede activar desde Ajustes > Sistema > Arrancar con Windows.'
}
