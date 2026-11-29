# Compila el vigilante nativo con el compilador de .NET Framework que trae Windows.
# No hace falta SDK, ni internet, ni paquetes: csc.exe esta en System32/Framework64.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File tools\vigilante\compilar.ps1
$ErrorActionPreference = 'Stop'

$raiz = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$fuente = Join-Path $PSScriptRoot 'Programa.cs'
$salida = Join-Path $raiz 'build\vigilante.exe'

$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
    throw "No se encuentra el compilador de .NET Framework en $csc"
}

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $salida) | Out-Null

# /nologo y /warn:0 para que la salida quede limpia y solo se vea lo importante.
& $csc /nologo /optimize+ /platform:x64 /target:exe "/out:$salida" /warn:0 $fuente
if ($LASTEXITCODE -ne 0) { throw "csc fallo con codigo $LASTEXITCODE" }

$item = Get-Item $salida
Write-Output "compilado: $($item.FullName) ($([math]::Round($item.Length / 1024, 1)) KB)"
& $salida estado
