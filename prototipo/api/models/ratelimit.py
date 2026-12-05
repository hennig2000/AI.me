"""Limite por endereço, em memória, para abrir sessões (a ação que gera custo) e para
enviar avaliações (para o serviço não repassar envios em massa ao formulário)."""

from __future__ import annotations

import threading
import time

from ..settings import MAX_RATINGS_PER_HOUR, MAX_SESSIONS_PER_HOUR

WINDOW_SECONDS = 3600

_lock = threading.Lock()
_hits: dict[tuple[str, str], list[float]] = {}


def _allow(kind: str, client_address: str, limit: int) -> bool:
    """Indica se `client_address` pode fazer mais uma ação `kind` agora (janela móvel de uma hora)."""
    now = time.time()
    key = (kind, client_address)
    with _lock:
        recent = [t for t in _hits.get(key, []) if now - t < WINDOW_SECONDS]
        if len(recent) >= limit:
            _hits[key] = recent
            return False
        recent.append(now)
        _hits[key] = recent
        return True


def allow_session(client_address: str) -> bool:
    """Indica se `client_address` pode abrir mais uma sessão agora."""
    return _allow("session", client_address, MAX_SESSIONS_PER_HOUR)


def allow_rating(client_address: str) -> bool:
    """Indica se `client_address` pode enviar mais uma avaliação agora."""
    return _allow("rating", client_address, MAX_RATINGS_PER_HOUR)
