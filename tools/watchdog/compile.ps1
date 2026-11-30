# Compiles the native watchdog with the .NET Framework compiler that ships with Windows.
# No SDK, internet or packages: csc.exe is in System32/Framework64.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File tools\watchdog\compile.ps1
$ErrorActionPreference = 'Stop'

$raiz = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$fuente = Join-Path $PSScriptRoot 'Program.cs'
$salida = Join-Path $raiz 'build\watchdog.exe'

$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
    throw "The .NET Framework compiler is not at $csc"
}

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $salida) | Out-Null

# /nologo and /warn:0 keep the output clean.
& $csc /nologo /optimize+ /platform:x64 /target:exe "/out:$salida" /warn:0 $fuente
if ($LASTEXITCODE -ne 0) { throw "csc failed with code $LASTEXITCODE" }

$item = Get-Item $salida
Write-Output "compiled: $($item.FullName) ($([math]::Round($item.Length / 1024, 1)) KB)"
& $salida estado
