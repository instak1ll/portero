# Lanza Portero con permisos de administrador para probar el cierre de procesos
# de servicios. Windows mostrara el aviso de UAC: hay que pulsar Si.
# Uso: doble clic o
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\probar-admin.ps1

$ErrorActionPreference = 'Stop'
$instalado = 'D:\Agentes\proyectos\portero\_instalado\Portero.exe'
$electron = 'D:\Agentes\proyectos\portero\node_modules\electron\dist\electron.exe'
$raiz = 'D:\Agentes\proyectos\portero'

if (Test-Path -LiteralPath $instalado) {
  Write-Output "Abriendo la version instalada como administrador: $instalado"
  Start-Process -FilePath $instalado -Verb RunAs
} else {
  Write-Output "Abriendo la version de desarrollo como administrador."
  Start-Process -FilePath $electron -ArgumentList $raiz -Verb RunAs
}

Write-Output 'Acepta el aviso de UAC. Si el panel izquierdo no muestra el aviso de administrador, la app va elevada.'
Write-Output 'Prueba: fija el 445 (SMB) y pulsa Terminar proceso. Sin admin da acceso denegado. Con admin, tambien lo dara: es un proceso del sistema y la app no lo ofrece.'
