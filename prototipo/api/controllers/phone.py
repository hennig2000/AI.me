"""Rotas que só o celular do visitante chama (o totem nunca as usa):

    GET  /s/{id}                              a página do celular (phone/index.html)
    POST /v1/sessions/{id}/access             {code} -> {token}
    GET  /v1/sessions/{id}/photos/{photo_id}  token Bearer -> image/png
    POST /v1/ratings                          {stars, comment} (204)

O código exibido no totem é trocado por um token de leitura, exigido em cada download.
A avaliação não pertence a nenhuma sessão e vai para o Google Forms (models/ratings.py).
"""

from __future__ import annotations

from fastapi import APIRouter, Header, HTTPException, Request
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, Field

from ..models import ratelimit, ratings, sessions, storage
from ..settings import PHONE_DIR
from .common import get_session

router = APIRouter()


class AccessRequest(BaseModel):
    """Corpo da troca do código: o código digitado pelo visitante."""

    code: str


class RatingRequest(BaseModel):
    """Corpo da avaliação: a nota, de 1 a 5 estrelas, e o comentário opcional,
    com o mesmo limite de caracteres do campo da página."""

    stars: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=500)


@router.get("/s/{session_id}")
async def phone_page(session_id: str):
    """A página do celular; é ela que lê o identificador da sessão no endereço."""
    index = PHONE_DIR / "index.html"
    if not index.exists():
        raise HTTPException(500, f"phone page not found at {index}")
    return FileResponse(index)


@router.post("/v1/sessions/{session_id}/access")
async def access_session(session_id: str, payload: AccessRequest):
    """Troca o código de acesso pelo token de leitura: 410 se a sessão expirou,
    409 se a foto já chegou a MAX_PHONES celulares, 403 se o código está errado
    e 429 quando as tentativas se esgotam."""
    session = get_session(session_id)
    if session.is_expired():
        raise HTTPException(410, "session expired")
    right, locked_out, full = session.try_code(payload.code)
    if full:
        raise HTTPException(409, "session reached the maximum number of phones")
    if not right:
        if locked_out:
            raise HTTPException(429, "too many attempts")
        raise HTTPException(403, "wrong code")
    return {"token": session.read_token}


@router.get("/v1/sessions/{session_id}/photos/{photo_id}")
async def download_photo(session_id: str, photo_id: str, authorization: str = Header(alias="Authorization")):
    """O souvenir em PNG, para quem apresenta o token de leitura da sessão."""
    session = get_session(session_id)
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "expected a Bearer token")
    if not sessions.check_token(session, authorization.removeprefix("Bearer ").strip()):
        raise HTTPException(403, "invalid token")
    data = storage.read_souvenir(session_id, photo_id)
    if data is None:
        raise HTTPException(404, "photo not ready, failed, or unknown")
    return Response(content=data, media_type="image/png")


@router.post("/v1/ratings", status_code=204)
async def rate(payload: RatingRequest, request: Request):
    """Repassa a avaliação ao Google Forms e só responde 204 quando o Google a
    registrou: 502 se ele a recusou ou não respondeu, 429 quando um mesmo
    endereço avalia demais."""
    client_address = request.client.host if request.client else "unknown"
    if not ratelimit.allow_rating(client_address):
        raise HTTPException(429, "too many ratings from this address; try again later")
    if not await ratings.deliver(payload.stars, payload.comment.strip()):
        raise HTTPException(502, "rating not recorded by the form")
    return Response(status_code=204)


# Não há entrega por e-mail: o download pelo QR Code já cobre a entrega.
