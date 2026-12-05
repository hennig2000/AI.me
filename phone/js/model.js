/**
 * A visita do ponto de vista do celular: troca o código por um token de leitura e
 * acompanha o estado de cada foto na API, sem identidade de quiosque.
 */

export const PROCESSING = 'processing';
export const READY = 'ready';
export const FAILED = 'failed';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function call(method, path, { json, token } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, {
    method,
    headers,
    body: json !== undefined ? JSON.stringify(json) : undefined,
  });
  if (!response.ok) throw new ApiError(`${method} ${path} -> HTTP ${response.status}`, response.status);
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export class Gallery {
  constructor(sessionId) {
    this.sessionId = sessionId;
    this.token = null;
    /** photo_id -> { state, objectUrl, file } */
    this.photos = new Map();
  }

  /** Troca o código de acesso pelo token de leitura. Lança ApiError (410, 429, 403). */
  async unlock(code) {
    const data = await call('POST', `/v1/sessions/${this.sessionId}/access`, { json: { code: code.toUpperCase() } });
    this.token = data.token;
  }

  /** Verdadeiro quando há ao menos uma fotografia e nenhuma ainda está sendo feita. */
  allSettled() {
    return this.photos.size > 0 && [...this.photos.values()].every((photo) => photo.state !== PROCESSING);
  }

  /** Lê o estado de todas as fotografias da sessão. Lança exceção em qualquer falha. */
  async refresh() {
    const entries = await call('GET', `/v1/sessions/${this.sessionId}/state`);
    for (const entry of entries) {
      const photo = this.photos.get(entry.photo_id) ?? { state: PROCESSING, objectUrl: null, file: null };
      photo.state = entry.state;
      this.photos.set(entry.photo_id, photo);
    }
  }

  /** Traz um souvenir pronto para o celular; se o download falhar, a foto é marcada como falha. */
  async fetchSouvenir(photoId) {
    const photo = this.photos.get(photoId);
    try {
      const response = await fetch(`/v1/sessions/${this.sessionId}/photos/${photoId}`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      if (!response.ok) throw new ApiError('download failed', response.status);
      const blob = await response.blob();
      photo.objectUrl = URL.createObjectURL(blob);
      // O mesmo arquivo, com nome, para o menu de compartilhar (view.js). Sem ele,
      // a foto continua valendo; só o botão de compartilhar não aparece.
      try {
        photo.file = new File([blob], 'aime-blumenau.png', { type: blob.type || 'image/png' });
      } catch {
        photo.file = null;
      }
    } catch {
      photo.state = FAILED;
    }
  }
}
