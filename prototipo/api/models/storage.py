"""Sessões, estados das fotos e imagens em disco local, no lugar do Cloud Storage; só
este módulo mudaria na troca. A pasta data/ tem fotos reais e não vai para o Git."""

from __future__ import annotations

import json
import shutil

from ..settings import DATA_DIR

SESSIONS_DIR = DATA_DIR / "sessions"
STATE_DIR = DATA_DIR / "state"
RAW_DIR = DATA_DIR / "raw"
SOUVENIR_DIR = DATA_DIR / "souvenir"

for _dir in (SESSIONS_DIR, STATE_DIR, RAW_DIR, SOUVENIR_DIR):
    _dir.mkdir(parents=True, exist_ok=True)


def save_session(data: dict) -> None:
    """Grava o registro de uma sessão, um arquivo JSON por sessão."""
    (SESSIONS_DIR / f"{data['id']}.json").write_text(json.dumps(data), encoding="utf-8")


def save_state(session_id: str, photo_id: str, state: dict) -> None:
    """Grava o estado de uma foto (processing, ready ou failed), um arquivo JSON por foto."""
    folder = STATE_DIR / session_id
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"{photo_id}.json").write_text(json.dumps(state), encoding="utf-8")


def list_state(session_id: str) -> list[dict]:
    """Os estados de todas as fotos da sessão (lista vazia enquanto não houver nenhuma)."""
    folder = STATE_DIR / session_id
    if not folder.exists():
        return []
    return [json.loads(path.read_text(encoding="utf-8")) for path in sorted(folder.glob("*.json"))]


def save_raw_photo(session_id: str, photo_id: str, data: bytes, suffix: str) -> None:
    """Grava a fotografia original, como o totem a enviou."""
    folder = RAW_DIR / session_id
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"{photo_id}{suffix}").write_bytes(data)


def save_souvenir(session_id: str, photo_id: str, png_bytes: bytes) -> None:
    """Grava o souvenir pronto, em PNG."""
    folder = SOUVENIR_DIR / session_id
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"{photo_id}.png").write_bytes(png_bytes)


def read_souvenir(session_id: str, photo_id: str) -> bytes | None:
    """O souvenir em PNG, ou None se ele não existir (em geração, com falha ou desconhecido)."""
    path = SOUVENIR_DIR / session_id / f"{photo_id}.png"
    return path.read_bytes() if path.exists() else None


def delete_raw(session_id: str, photo_id: str) -> None:
    """Apaga a fotografia original, qualquer que seja a extensão com que foi gravada."""
    for path in (RAW_DIR / session_id).glob(f"{photo_id}.*"):
        path.unlink(missing_ok=True)


def list_sessions() -> list[tuple[str, float]]:
    """O identificador e o momento de criação de cada sessão gravada."""
    found = []
    for path in SESSIONS_DIR.glob("*.json"):
        try:
            found.append((path.stem, float(json.loads(path.read_text(encoding="utf-8"))["created_at"])))
        except (OSError, ValueError, KeyError):
            continue  # um registro ilegível fica para a limpeza manual
    return found


def delete_session(session_id: str) -> None:
    """Apaga tudo o que uma visita deixou no disco: o registro, os estados e as imagens."""
    (SESSIONS_DIR / f"{session_id}.json").unlink(missing_ok=True)
    for folder in (STATE_DIR, RAW_DIR, SOUVENIR_DIR):
        shutil.rmtree(folder / session_id, ignore_errors=True)
