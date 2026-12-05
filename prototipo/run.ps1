# Executa a API do aime localmente, com o totem em /totem e o celular em /s/{id}.
# O -Reload é opcional porque, ao reiniciar o processo, descarta as sessões em memória.
param(
    [switch]$Reload
)

Set-Location $PSScriptRoot

$python = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    Write-Error "venv not found at .venv -- create it first:`n  py -3.13 -m venv .venv`n  .venv\Scripts\python.exe -m pip install -r requirements.txt"
    exit 1
}

$uvicornArgs = @("-m", "uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000")
if ($Reload) { $uvicornArgs += "--reload" }

Write-Host "aime API -> http://localhost:8000/totem/?dev   (phone/API same origin)"
& $python @uvicornArgs
