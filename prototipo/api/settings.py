"""Caminhos e variáveis de ambiente do servidor (a contraparte de aime-web/js/settings.js).
A chave da API vem de prototipo/.env na execução local e do Secret Manager no Cloud Run."""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

from dotenv import load_dotenv

APP_ROOT = Path(__file__).resolve().parent.parent  # prototipo/
PROJECT_ROOT = APP_ROOT.parent  # tcc final/

load_dotenv(APP_ROOT / ".env")

#: As duas interfaces que este processo serve (o Dockerfile define as duas).
AIME_WEB_DIR = Path(os.environ.get("AIME_WEB_DIR", PROJECT_ROOT / "aime-web"))
PHONE_DIR = Path(os.environ.get("PHONE_DIR", PROJECT_ROOT / "phone"))

#: Sessões, estados das fotos e imagens, no disco desta máquina (models/storage.py).
DATA_DIR = APP_ROOT / "data"

#: A ilustração de fundo fixa de cada ponto turístico (models/points.py).
BACKGROUNDS_DIR = APP_ROOT / "assets" / "backgrounds"

#: A cidade impressa em todos os souvenirs (views/souvenir.py).
CITY = "Blumenau"

#: A saudação em alemão impressa acima da cidade (views/souvenir.py). Com ela, a
#: moldura diz "Grüße aus Blumenau", saudações de Blumenau, como os cartões-postais.
GREETING = "Grüße aus"

#: A marca no canto de baixo do souvenir (views/souvenir.py), para quem recebe a
#: imagem saber de onde ela veio. Vazia, o souvenir sai sem marca.
BRAND = "AI.me"

#: O fuso de Blumenau para a data do souvenir, porque o contêiner roda em UTC. Fixo,
#: porque o Brasil não adota mais o horário de verão.
TIMEZONE = timezone(timedelta(hours=-3), "BRT")

#: Horas até apagar o registro e o souvenir de uma visita (sessions.purge). Deve ser
#: igual ao RETENTION_HOURS de aime-web/js/settings.js, que o aviso de privacidade mostra.
RETENTION_HOURS = float(os.environ.get("RETENTION_HOURS", "24"))

#: Sessões que um mesmo endereço pode abrir por hora (models/ratelimit.py).
MAX_SESSIONS_PER_HOUR = int(os.environ.get("MAX_SESSIONS_PER_HOUR", "20"))

#: O Google Forms da avaliação por estrelas (models/ratings.py) e os campos da nota e
#: do comentário. Com o endereço vazio, o serviço recusa as avaliações.
RATING_FORM_URL = os.environ.get("RATING_FORM_URL", "")
RATING_FORM_STARS = os.environ.get("RATING_FORM_STARS", "")
RATING_FORM_COMMENT = os.environ.get("RATING_FORM_COMMENT", "")

#: Avaliações que um mesmo endereço pode enviar por hora (models/ratelimit.py).
MAX_RATINGS_PER_HOUR = int(os.environ.get("MAX_RATINGS_PER_HOUR", "10"))

#: Identifica a versão no endereço à prova de cache de /novo. Definido na publicação;
#: sem ele, vale a hora de início, o que basta na execução local.
BUILD_ID = os.environ.get("BUILD_ID") or datetime.now().strftime("%Y%m%d%H%M%S")
