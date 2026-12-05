/**
 * O cliente da API do totem (rotas em prototipo/api/controllers/totem.py): HttpClient
 * fala com o serviço, e OfflineClient imita as rotas na página, só com `?offline`.
 */

import { API_TIMEOUT } from '../settings.js';

/** O mesmo alfabeto da API: sem 0, O, 1, I e L. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export const PROCESSING = 'processing';
export const READY = 'ready';
export const FAILED = 'failed';

/** Qualquer falha em alcançar a API, ou em ser entendido por ela. */
export class ApiError extends Error {
  constructor(message, { status = 0, retryable = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryable = retryable;
  }
}

/** Um identificador aleatório curto, gerado com `crypto` e seguro para URL. */
export function randomId(bytes = 12) {
  const raw = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...raw)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// --------------------------------------------------------------------------
// Serviço real
// --------------------------------------------------------------------------

export class HttpClient {
  constructor(baseUrl, { kioskId, token = '', timeout = API_TIMEOUT } = {}) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.kioskId = kioskId;
    this.token = token;
    this.timeout = timeout;
  }

  describe() {
    return `HttpClient(${this.baseUrl})`;
  }

  async #request(method, path, { body = null, json = undefined, headers = {} } = {}) {
    const init = { method, headers: { 'X-Kiosk-Id': this.kioskId, ...headers } };
    if (this.token) init.headers.Authorization = `Bearer ${this.token}`;
    if (json !== undefined) {
      init.body = JSON.stringify(json);
      init.headers['Content-Type'] = 'application/json';
    } else if (body !== null) {
      init.body = body; // o FormData define o próprio Content-Type multipart
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout * 1000);
    init.signal = controller.signal;

    let response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, init);
    } catch (error) {
      // Falha de rede ou tempo esgotado: vale tentar de novo.
      throw new ApiError(`${method} ${path} -> ${error.name}: ${error.message}`, { retryable: true });
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      throw new ApiError(`${method} ${path} -> HTTP ${response.status}`, {
        status: response.status,
        retryable: response.status >= 500 || response.status === 429,
      });
    }

    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      throw new ApiError(`${path} returned something that is not JSON`);
    }
  }

  /**
   * Abre uma visita com o ponto escolhido e o aviso aceito (versão e idioma).
   */
  async openSession(point, consent) {
    const json = { point, consent: consent?.version, consent_language: consent?.language };
    const data = await this.#request('POST', '/v1/sessions', { json });
    for (const field of ['id', 'code', 'url']) {
      if (!data?.[field]) throw new ApiError(`session response is missing "${field}"`);
    }
    return { id: data.id, code: data.code, url: data.url, point };
  }

  /**
   * Envia o JPEG com o idioma da legenda. O identificador devolvido confirma o
   * recebimento, não a geração; a chave de idempotência evita gerar duas vezes.
   */
  async submitPhoto(sessionId, jpeg, idempotencyKey, language = null) {
    const form = new FormData();
    form.append('file', jpeg, 'capture.jpg');
    if (language) form.append('language', language);
    const data = await this.#request('POST', `/v1/sessions/${encodeURIComponent(sessionId)}/photos`, {
      body: form,
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    if (!data?.photo_id) throw new ApiError('photo response carries no photo_id');
    return data.photo_id;
  }

  async closeSession(sessionId) {
    // Fecha a sessão para novas fotos; as já aceitas continuam em processamento.
    // Sem corpo e, portanto, sem Content-Type: a rota não pode exigir um.
    await this.#request('POST', `/v1/sessions/${encodeURIComponent(sessionId)}/close`);
  }

  /** Lê, no servidor, o estado das fotos enviadas; o totem nunca consulta o Gemini diretamente. */
  async sessionState(sessionId) {
    const data = await this.#request('GET', `/v1/sessions/${encodeURIComponent(sessionId)}/state`);
    return Array.isArray(data) ? data : [];
  }

  /** Se o celular do visitante já entrou na sessão com o código de acesso. */
  /** Quantos celulares já entraram na sessão com o código certo. */
  async phoneCount(sessionId) {
    const data = await this.#request('GET', `/v1/sessions/${encodeURIComponent(sessionId)}/phone`);
    return Number(data?.phones ?? (data?.connected ? 1 : 0));
  }
}

// --------------------------------------------------------------------------
// Substituto offline
// --------------------------------------------------------------------------

/**
 * Uma imitação da API na página: as fotos ficam prontas no tempo medido do Gemini, e
 * uma em cada doze falha de propósito, para exercitar o caminho de falha.
 */
export class OfflineClient {
  #sessions = new Map();

  constructor({ delay = 13, failureRate = 1 / 12, latency = 0.15 } = {}) {
    this.delay = delay;
    this.failureRate = failureRate;
    this.latency = latency;
  }

  describe() {
    return `OfflineClient(delay=${this.delay}s)`;
  }

  #wait() {
    return new Promise((resolve) => setTimeout(resolve, this.latency * 1000));
  }

  async openSession(point) {
    await this.#wait();
    const id = randomId(12);
    const random = crypto.getRandomValues(new Uint8Array(4));
    const code = Array.from(random, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('');
    this.#sessions.set(id, { photos: new Map(), closed: false });
    return { id, code, url: `https://aime.example/s/${id}`, point };
  }

  async submitPhoto(sessionId, jpeg, idempotencyKey) {
    await this.#wait();
    const session = this.#sessions.get(sessionId);
    if (!session || session.closed) throw new ApiError('session unknown or already closed', { status: 409 });
    const existing = [...session.photos.entries()].find(([, entry]) => entry.key === idempotencyKey);
    if (existing) return existing[0];
    const photoId = randomId(8);
    session.photos.set(photoId, {
      key: idempotencyKey,
      doneAt: Date.now() + this.delay * 1000,
      outcome: Math.random() < this.failureRate ? FAILED : READY,
      bytes: jpeg.size,
    });
    return photoId;
  }

  async closeSession(sessionId) {
    await this.#wait();
    const session = this.#sessions.get(sessionId);
    if (session) session.closed = true;
  }

  async sessionState(sessionId) {
    await this.#wait();
    const session = this.#sessions.get(sessionId);
    if (!session) return [];
    const now = Date.now();
    return [...session.photos.entries()].map(([photoId, entry]) => ({
      photo_id: photoId,
      state: now >= entry.doneAt ? entry.outcome : PROCESSING,
    }));
  }

  /** Imita o visitante que digita o código alguns segundos depois de a foto ficar pronta. */
  async phoneCount(sessionId) {
    await this.#wait();
    const session = this.#sessions.get(sessionId);
    const entries = session ? [...session.photos.values()] : [];
    return entries.length > 0 && entries.every((entry) => Date.now() >= entry.doneAt + 4000) ? 1 : 0;
  }
}

/** O cliente real quando há um endereço base da API configurado; senão, o substituto. */
export function buildClient(options) {
  return options.api
    ? new HttpClient(options.api, { kioskId: options.kioskId, token: options.token })
    : new OfflineClient({ delay: options.offlineDelay });
}
