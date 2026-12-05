# Construa a partir da raiz do projeto (tcc final/), e não de prototipo/:
#
#   docker build -t aime -f Dockerfile .
#   gcloud run deploy aime --source . --region=southamerica-east1 ...
#
# A imagem copia as três pastas irmãs (prototipo/, aime-web/ e phone/), e o Docker
# não alcança nada fora do contexto; por isso o contexto é a raiz.
FROM python:3.13-slim

WORKDIR /app

# A imagem slim não traz fontes, e sem elas o Pillow escreve o souvenir ilegível.
# DejaVu para o texto (com o itálico da saudação) e WenQuanYi para a legenda em chinês.
RUN apt-get update \
 && apt-get install -y --no-install-recommends fonts-dejavu-core fonts-dejavu-extra fonts-wqy-microhei \
 && rm -rf /var/lib/apt/lists/*

COPY prototipo/requirements.txt prototipo/requirements.txt
RUN pip install --no-cache-dir -r prototipo/requirements.txt

COPY prototipo prototipo
COPY aime-web aime-web
COPY phone phone

WORKDIR /app/prototipo
ENV AIME_WEB_DIR=/app/aime-web
ENV PHONE_DIR=/app/phone

# Forma de shell para expandir ${PORT}, definida pelo Cloud Run. Os --proxy-headers
# dão ao ratelimit.py o endereço do visitante, e não o do proxy do Cloud Run.
CMD exec uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-8080} --proxy-headers --forwarded-allow-ips="*"
