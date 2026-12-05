"""O que as rotas do totem e as do celular compartilham."""

from __future__ import annotations

from fastapi import HTTPException

from ..models import sessions


def get_session(session_id: str) -> sessions.Session:
    """A sessão aberta com este identificador, ou HTTP 404."""
    session = sessions.find(session_id)
    if session is None:
        raise HTTPException(404, "session unknown")
    return session
