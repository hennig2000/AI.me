"""O serviço aime, em FastAPI e MVC: serve o totem em /totem e a página do celular em
/s/{id}, na mesma origem. Execute a partir de prototipo/ com run.ps1 ou run.sh."""

from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .controllers import pages, phone, totem
from .models import sessions
from .settings import AIME_WEB_DIR, BUILD_ID, PHONE_DIR, RETENTION_HOURS

logger = logging.getLogger("aime.api")

#: De quanto em quanto tempo o serviço procura visitas a apagar.
PURGE_INTERVAL_SECONDS = 10 * 60


async def _purge_forever() -> None:
    """A cada PURGE_INTERVAL_SECONDS, apaga as visitas que venceriam RETENTION_HOURS
    antes da próxima passagem, para nenhuma passar do prazo do aviso de privacidade."""
    while True:
        try:
            removed = await asyncio.to_thread(sessions.purge, RETENTION_HOURS * 3600 - PURGE_INTERVAL_SECONDS)
            if removed:
                logger.info("purged %d visit(s) older than %g h", removed, RETENTION_HOURS)
        except Exception:  # uma falha aqui não pode derrubar o serviço
            logger.exception("purge failed")
        await asyncio.sleep(PURGE_INTERVAL_SECONDS)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Liga a limpeza periódica com o serviço e a desliga com ele."""
    task = asyncio.create_task(_purge_forever())
    yield
    task.cancel()


app = FastAPI(title="aime API", lifespan=lifespan)

# Permissivo de propósito, para testar o aime-web a partir de outra origem (`?api=`).
# Em produção, o totem é servido por esta mesma origem.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.middleware("http")
async def no_cache_static(request: Request, call_next):
    """Obriga o navegador a revalidar /totem e /s-assets a cada carregamento, para
    não continuar usando uma cópia antiga dos módulos."""
    response = await call_next(request)
    if request.url.path.startswith("/totem") or request.url.path.startswith("/s-assets"):
        response.headers["Cache-Control"] = "no-cache"
    return response


app.include_router(totem.router)
app.include_router(phone.router)
app.include_router(pages.router)

if PHONE_DIR.exists():
    app.mount("/s-assets", StaticFiles(directory=PHONE_DIR), name="phone-assets")

if AIME_WEB_DIR.exists():
    app.mount("/totem", StaticFiles(directory=AIME_WEB_DIR, html=True), name="totem")
    # Os mesmos arquivos, em um endereço à prova de cache (ver /novo em controllers/pages.py).
    app.mount(f"/b/{BUILD_ID}/totem", StaticFiles(directory=AIME_WEB_DIR, html=True), name="totem-versioned")
