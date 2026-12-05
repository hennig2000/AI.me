"""As páginas do próprio serviço: a raiz, a verificação de funcionamento e o
endereço do totem à prova de cache."""

from __future__ import annotations

from fastapi import APIRouter
from fastapi.responses import RedirectResponse

from ..settings import BUILD_ID

router = APIRouter()


@router.get("/")
async def root():
    """A raiz leva ao totem."""
    return RedirectResponse(url="/totem/")


@router.get("/status")
async def status():
    """Verificação de funcionamento: responde com a versão publicada."""
    # Não é /healthz: nos domínios *.run.app, o Google intercepta esse caminho antes
    # de ele chegar ao contêiner.
    return {"ok": True, "build": BUILD_ID}


@router.get("/novo")
async def novo():
    """Abre o totem em /b/{BUILD_ID}/totem, um endereço novo a cada versão, para o
    navegador não usar uma cópia antiga dos módulos em cache."""
    return RedirectResponse(url=f"/b/{BUILD_ID}/totem/?dev")
