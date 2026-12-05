#!/usr/bin/env bash
# Executa a API do aime localmente. Em run.ps1 está explicado por que o --reload
# é opcional (RELOAD=1 ./run.sh), e não o padrão: as sessões ficam em memória.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

PYTHON=".venv/Scripts/python.exe"
[ -x "$PYTHON" ] || PYTHON=".venv/bin/python"
if [ ! -x "$PYTHON" ]; then
  echo "venv not found -- create it first: python3 -m venv .venv && .venv/bin/pip install -r requirements.txt" >&2
  exit 1
fi

ARGS=(-m uvicorn api.main:app --host 0.0.0.0 --port 8000)
[ "${RELOAD:-0}" = "1" ] && ARGS+=(--reload)

echo "aime API -> http://localhost:8000/totem/?dev   (phone/API same origin)"
exec "$PYTHON" "${ARGS[@]}"
