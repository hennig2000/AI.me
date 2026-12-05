"""Rotas que o totem chama (aime-web/js/models/api-client.js):

    POST /v1/sessions                 {point, consent, consent_language} -> {id, code, url}
    POST /v1/sessions/{id}/photos     multipart "file" -> {photo_id}  (202)
    POST /v1/sessions/{id}/close      sem corpo                      (204)
    GET  /v1/sessions/{id}/state      -> [{photo_id, state}, ...]

A foto recebe 202 antes de o souvenir existir: a geração roda em segundo plano, e o
totem e o celular a acompanham pela rota de estado.
"""

from __future__ import annotations

import logging
import mimetypes

from fastapi import APIRouter, BackgroundTasks, Form, Header, HTTPException, Request, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel

from ..models import credits, ratelimit, sessions, storage
from ..models.points import POINTS
from ..models.providers import CreditsExhausted, GenerationError, generate
from ..views import souvenir
from .common import get_session

logger = logging.getLogger("aime.api")

router = APIRouter()


class OpenSessionRequest(BaseModel):
    """Corpo da abertura da sessão: a chave do ponto turístico escolhido e o
    aviso de privacidade que o visitante aceitou (a versão e o idioma)."""

    point: str
    consent: str = ""
    consent_language: str = ""


@router.post("/v1/sessions")
async def open_session(payload: OpenSessionRequest, request: Request, x_kiosk_id: str = Header(alias="X-Kiosk-Id")):
    """Abre a sessão de uma visita; devolve o identificador, o código e o endereço do QR Code."""
    # Sem o aviso de privacidade aceito, não há visita (LGPD, arts. 8º e 9º), nem
    # para um cliente que pule a tela do aviso.
    if not payload.consent:
        raise HTTPException(422, "privacy notice not accepted")
    # Um totem com uma página antiga, que ainda mostra um ponto retirado, descobre
    # isso aqui, antes de o visitante posar.
    if payload.point not in POINTS:
        raise HTTPException(422, f"unknown point: {payload.point!r}")
    # Pelo mesmo motivo, a falta de créditos é dita aqui (models/credits.py).
    if not credits.available():
        raise HTTPException(503, "temporarily unavailable")
    client_address = request.client.host if request.client else "unknown"
    if not ratelimit.allow_session(client_address):
        raise HTTPException(429, "too many sessions from this address; try again later")
    session, code = sessions.new_session(payload.point, payload.consent, payload.consent_language)
    sessions.register(session)
    url = f"{str(request.base_url).rstrip('/')}/s/{session.id}"
    return {"id": session.id, "code": code, "url": url}


@router.post("/v1/sessions/{session_id}/photos", status_code=202)
async def submit_photo(
    session_id: str,
    file: UploadFile,
    tasks: BackgroundTasks,
    language: str = Form("pt"),
    x_kiosk_id: str = Header(alias="X-Kiosk-Id"),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
):
    """Aceita uma fotografia e agenda a geração do souvenir em segundo plano.
    ``language`` é o idioma da legenda; sem ele, a legenda sai em português."""
    session = get_session(session_id)
    try:
        photo_id, is_new = session.add_photo(idempotency_key)
    except sessions.SessionError as exc:
        raise HTTPException(409, str(exc)) from exc
    if not is_new:  # envio repetido: a mesma resposta, sem uma segunda geração
        return {"photo_id": photo_id}

    raw = await file.read()
    mime = file.content_type or "image/jpeg"
    storage.save_raw_photo(session_id, photo_id, raw, mimetypes.guess_extension(mime) or ".jpg")
    storage.save_state(session_id, photo_id, {"photo_id": photo_id, "state": "processing"})

    tasks.add_task(_process_photo, session_id, photo_id, raw, mime, session.point, language)
    return {"photo_id": photo_id}


def _process_photo(session_id: str, photo_id: str, raw: bytes, mime: str, point: str, language: str = "pt") -> None:
    """A tarefa em segundo plano: a ilustração vem do modelo, a moldura vem da
    visão, e o modelo de armazenamento guarda o resultado."""
    try:
        place = POINTS[point]
        illustration = generate(raw, mime, place)
        storage.save_souvenir(session_id, photo_id, souvenir.render(illustration, place, language=language))
        storage.save_state(session_id, photo_id, {"photo_id": photo_id, "state": "ready"})
    except CreditsExhausted as exc:  # o motivo fica no log; o estado, visto pelo celular, não o menciona
        logger.error("photo %s/%s failed: Gemini credits exhausted: %s", session_id, photo_id, exc)
        credits.exhausted()
        storage.save_state(session_id, photo_id, {"photo_id": photo_id, "state": "failed", "error": "generation failed"})
    except GenerationError as exc:
        logger.warning("photo %s/%s failed: %s", session_id, photo_id, exc)
        storage.save_state(session_id, photo_id, {"photo_id": photo_id, "state": "failed", "error": str(exc)})
    except Exception:  # sem este registro, a foto ficaria em "processing" para sempre
        logger.exception("unexpected error processing %s/%s", session_id, photo_id)
        storage.save_state(session_id, photo_id, {"photo_id": photo_id, "state": "failed", "error": "internal error"})
    finally:
        # A foto original só serve para a geração: sai do disco assim que ela
        # termina, com ou sem souvenir, como o aviso de privacidade promete.
        storage.delete_raw(session_id, photo_id)


@router.post("/v1/sessions/{session_id}/close", status_code=204)
async def close_session(session_id: str, x_kiosk_id: str = Header(alias="X-Kiosk-Id")):
    """Encerra a sessão: não entram novas fotografias, e as já aceitas continuam sendo geradas."""
    get_session(session_id).close()
    return Response(status_code=204)


@router.get("/v1/sessions/{session_id}/phone")
async def session_phone(session_id: str, x_kiosk_id: str = Header(alias="X-Kiosk-Id")):
    """Se o celular do visitante já entrou na sessão e quantos entraram; a tela de
    entrega do totem usa isso para decidir quando encerrar a visita."""
    session = get_session(session_id)
    return {"connected": session.phone_connected, "phones": session.phones}


@router.get("/v1/sessions/{session_id}/state")
async def session_state(session_id: str, x_kiosk_id: str | None = Header(default=None, alias="X-Kiosk-Id")):
    """O estado de cada fotografia da sessão."""
    # Chamada também pelo celular, que não tem identidade de quiosque: por isso o
    # X-Kiosk-Id é opcional aqui.
    get_session(session_id)  # 404 para um identificador desconhecido, como nas outras rotas
    return storage.list_state(session_id)
