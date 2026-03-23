$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js no esta instalado o no esta en PATH."
  Write-Host "Instala Node.js y vuelve a intentar."
  Read-Host "Pulsa Enter para salir"
  exit 1
}

if (-not (Test-Path (Join-Path $PSScriptRoot "node_modules"))) {
  Write-Host "Instalando dependencias..."
  & npm.cmd install
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Fallo la instalacion de dependencias."
    Read-Host "Pulsa Enter para salir"
    exit $LASTEXITCODE
  }
}

Start-Process "http://localhost:3000"
& npm.cmd start
