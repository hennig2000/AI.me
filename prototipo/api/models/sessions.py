"""Sessões de visita: o código de acesso (guardado só como resumo com sal), a validade,
as tentativas e as fotos. Ficam em memória, e cada mudança é gravada em disco."""

from __future__ import annotations

import hashlib
import secrets
import threading
import time
from dataclasses import asdict, dataclass, field

from . import storage

CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"  # sem 0, O, 1, I e L
CODE_LENGTH = 4
MAX_ACCESS_ATTEMPTS = 10  # tentativas erradas, somadas as de todo o grupo; as certas não contam
MAX_PHONES = 15  # celulares que podem abrir a mesma foto (um grupo inteiro)
MAX_PHOTOS_PER_SESSION = 1  # uma imagem por visita; o mesmo valor de aime-web/js/settings.js
SESSION_TTL_SECONDS = 30 * 60

_lock = threading.Lock()
_sessions: dict[str, Session] = {}


class SessionError(Exception):
    """A sessão não aceita mais fotografias: está encerrada, expirada ou cheia."""


def _hash_code(code: str, salt: str) -> str:
    """O resumo SHA-256 do código com o sal da sessão, sem distinguir maiúsculas de minúsculas."""
    return hashlib.sha256(f"{salt}:{code.upper()}".encode()).hexdigest()


@dataclass
class Session:
    """Uma visita: o ponto escolhido, o resumo do código, o token de leitura do
    celular, a validade, as tentativas de código e as fotografias aceitas."""

    id: str
    point: str
    code_hash: str
    salt: str
    read_token: str
    created_at: float
    expires_at: float
    closed: bool = False
    phone_connected: bool = False
    phones: int = 0
    access_attempts: int = 0
    photo_ids: list[str] = field(default_factory=list)
    idempotency: dict[str, str] = field(default_factory=dict)
    #: A versão do aviso de privacidade aceito e o idioma em que foi lido; com
    #: ``created_at``, é a prova do consentimento (LGPD, art. 8º, § 2º).
    consent: str = ""
    consent_language: str = ""

    def is_expired(self) -> bool:
        """Indica se a sessão passou do prazo de validade (SESSION_TTL_SECONDS)."""
        return time.time() > self.expires_at

    def save(self) -> None:
        """Grava o registro da sessão em disco."""
        storage.save_session(asdict(self))

    def add_photo(self, idempotency_key: str | None) -> tuple[str, bool]:
        """Registra uma foto e devolve o seu identificador e se ela é nova. Uma
        Idempotency-Key repetida devolve o mesmo identificador, sem gerar de novo."""
        with _lock:
            if self.closed or self.is_expired():
                raise SessionError("session closed or expired")
            if idempotency_key and idempotency_key in self.idempotency:
                return self.idempotency[idempotency_key], False
            if len(self.photo_ids) >= MAX_PHOTOS_PER_SESSION:
                raise SessionError("session already has the maximum number of photos")
            photo_id = secrets.token_urlsafe(8)
            self.photo_ids.append(photo_id)
            if idempotency_key:
                self.idempotency[idempotency_key] = photo_id
        self.save()
        return photo_id, True

    def try_code(self, attempt: str) -> tuple[bool, bool, bool]:
        """Confere um código e devolve se estava certo, se a sessão bloqueou novas
        tentativas e se já atingiu MAX_PHONES. Cada acerto conta mais um celular."""
        with _lock:
            right = check_code(self, attempt)
            full = right and self.phones >= MAX_PHONES
            if right and not full:
                self.phones += 1
                self.phone_connected = True  # o totem troca a tela de entrega quando vê isso
            locked_out = self.access_attempts >= MAX_ACCESS_ATTEMPTS
        self.save()
        return right and not full, locked_out, full

    def close(self) -> None:
        """Não aceita novas fotografias (o visitante tocou em Terminei); as já
        aceitas continuam sendo geradas."""
        self.closed = True
        self.save()


def new_session(point: str, consent: str = "", consent_language: str = "") -> tuple[Session, str]:
    """Cria uma sessão e a devolve junto com o código em texto claro, no único
    momento em que ele existe; daqui em diante, guarda-se só o resumo com sal.
    """
    code = "".join(secrets.choice(CODE_ALPHABET) for _ in range(CODE_LENGTH))
    salt = secrets.token_hex(16)
    now = time.time()
    session = Session(
        id=secrets.token_urlsafe(12),
        point=point,
        code_hash=_hash_code(code, salt),
        salt=salt,
        read_token=secrets.token_urlsafe(24),
        created_at=now,
        expires_at=now + SESSION_TTL_SECONDS,
        consent=consent,
        consent_language=consent_language,
    )
    return session, code


def purge(max_age_seconds: float) -> int:
    """Apaga as visitas criadas há mais de ``max_age_seconds``: o registro, os
    estados e o souvenir, da memória e do disco. Devolve quantas saíram."""
    limit = time.time() - max_age_seconds
    with _lock:
        for session_id in [key for key, session in _sessions.items() if session.created_at < limit]:
            del _sessions[session_id]
    removed = 0
    for session_id, created_at in storage.list_sessions():
        if created_at < limit:
            storage.delete_session(session_id)
            removed += 1
    return removed


def register(session: Session) -> None:
    """Inclui uma sessão nova entre as abertas e grava o seu registro."""
    with _lock:
        _sessions[session.id] = session
    session.save()


def find(session_id: str) -> Session | None:
    """A sessão aberta com este identificador, se estiver neste processo."""
    with _lock:
        return _sessions.get(session_id)


def check_code(session: Session, attempt: str) -> bool:
    """Confere um código. Só os erros contam para MAX_ACCESS_ATTEMPTS, para que um
    grupo inteiro possa entrar com o mesmo código."""
    if session.access_attempts >= MAX_ACCESS_ATTEMPTS:
        return False
    right = secrets.compare_digest(session.code_hash, _hash_code(attempt, session.salt))
    if not right:
        session.access_attempts += 1
    return right


def check_token(session: Session, token: str) -> bool:
    """Confere, em tempo constante, o token de leitura apresentado pelo celular."""
    return secrets.compare_digest(session.read_token, token)
