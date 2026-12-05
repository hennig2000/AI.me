"""Repassa ao Google Forms a avaliação por estrelas do celular, conferindo que o Google
a registrou. Não leva nada da visita, e o comentário não vai para o log."""

from __future__ import annotations

import logging

import httpx

from ..settings import RATING_FORM_COMMENT, RATING_FORM_STARS, RATING_FORM_URL

logger = logging.getLogger("aime.api")

#: Segundos de espera pela resposta do Google; o visitante aguarda com o botão desabilitado.
TIMEOUT_SECONDS = 10


async def deliver(stars: int, comment: str) -> bool:
    """Envia a avaliação e indica se o Google a registrou: só vale um 200 no próprio
    endereço de envio (formulário fechado ou que exige login redireciona)."""
    if not RATING_FORM_URL:
        return False
    data = {RATING_FORM_STARS: str(stars)}
    if comment:
        data[RATING_FORM_COMMENT] = comment
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS, follow_redirects=True) as client:
            response = await client.post(RATING_FORM_URL, data=data)
    except httpx.HTTPError as error:
        logger.warning("rating not delivered: %s", type(error).__name__)
        return False
    recorded = response.status_code == 200 and response.url.path.endswith("/formResponse")
    if not recorded:
        logger.warning("rating refused by the form: HTTP %d at %s", response.status_code, response.url.path)
    return recorded
