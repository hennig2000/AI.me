"""Quando o Gemini recusa a geração por falta de créditos, pausa as novas visitas por
PAUSE_SECONDS, para ninguém posar para uma foto que não pode ser gerada."""

from __future__ import annotations

import threading
import time

PAUSE_SECONDS = 10 * 60

_lock = threading.Lock()
_paused_until = 0.0


def available() -> bool:
    """Indica se o servidor aceita novas visitas (não está em pausa por falta de créditos)."""
    with _lock:
        return time.time() >= _paused_until


def exhausted() -> None:
    """O provedor recusou a geração por falta de créditos: pausa as novas visitas."""
    global _paused_until
    with _lock:
        _paused_until = time.time() + PAUSE_SECONDS
