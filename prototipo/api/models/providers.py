"""A chamada ao Gemini: a foto do visitante e o fundo fixo do ponto vão com o comando,
e volta a ilustração com os visitantes desenhados nela."""

from __future__ import annotations

import base64
import mimetypes
import os

from google import genai

from ..settings import BACKGROUNDS_DIR
from .points import Point
from .prompts import build_on_background

MODEL = "gemini-3.1-flash-image"
STYLE = "cartoon_v2"

#: Os fundos são 4:3; pedir a mesma proporção evita que o modelo recorte o fundo ou
#: acrescente margens para acompanhar a foto do visitante.
ASPECT_RATIO = "4:3"

_client: genai.Client | None = None


#: Palavras com que o Gemini explica uma recusa por cobrança (HTTP 400 ou 403),
#: como a de uma conta de faturamento desativada ou de um teto de gastos.
_CREDIT_WORDS = ("quota", "billing", "credit", "spending", "prepay", "balance")


class GenerationError(RuntimeError):
    """Falta a ilustração de fundo ou a chamada ao provedor falhou."""


class CreditsExhausted(GenerationError):
    """O provedor recusou a chamada porque a cota ou os créditos do projeto acabaram."""


def _out_of_credits(exc: Exception) -> bool:
    """Indica se a recusa foi por cota ou créditos: 429 e 402 sempre; 400 e 403, pelo texto."""
    status = getattr(exc, "status_code", None) or getattr(exc, "code", None)
    if status in (402, 429):
        return True
    return status in (400, 403) and any(word in str(exc).lower() for word in _CREDIT_WORDS)


def _get_client() -> genai.Client:
    """O cliente do Gemini, criado na primeira chamada com a chave do ambiente."""
    global _client
    if _client is None:
        _client = genai.Client(api_key=os.environ["GOOGLE_API_KEY"])
    return _client


def _as_input_image(data: bytes, mime: str) -> dict:
    """Uma imagem no formato de entrada da API: os bytes em base64 e o tipo MIME."""
    return {"type": "image", "data": base64.b64encode(data).decode("utf-8"), "mime_type": mime}


def generate(photo: bytes, mime: str, point: Point) -> bytes:
    """A ilustração de uma fotografia, em bytes. Sem o fundo do ponto, a foto é
    registrada como falha, porque o comando depende dele."""
    background = BACKGROUNDS_DIR / point.background
    if not background.exists():
        raise GenerationError(f"no background for point {point.key!r} at {background}")

    inputs = [
        {"type": "text", "text": build_on_background(point.placement, style=STYLE, identity=point.identity)},
        _as_input_image(photo, mime),
        _as_input_image(background.read_bytes(), mimetypes.guess_type(background.name)[0] or "image/jpeg"),
    ]
    try:
        # store=False: por padrão, a API guarda o pedido e a resposta (a foto e o
        # souvenir) no AI Studio, e o aviso de privacidade promete apagar a foto.
        interaction = _get_client().interactions.create(
            model=MODEL,
            input=inputs,
            response_format={"type": "image", "aspect_ratio": ASPECT_RATIO},
            store=False,
        )
        return base64.b64decode(interaction.output_image.data)
    except Exception as exc:  # as falhas possíveis são as do provedor, que ele mesmo define
        if _out_of_credits(exc):
            raise CreditsExhausted(f"provider out of credits: {exc}") from exc
        raise GenerationError(f"provider failed: {exc}") from exc
