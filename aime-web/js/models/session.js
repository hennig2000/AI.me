/**
 * A visita, do ponto de vista do totem: entrega a foto à API sem esperar a resposta,
 * e o visitante segue para o QR Code enquanto a geração acontece.
 */

import { FAILED, PROCESSING, READY, buildClient, randomId } from './api-client.js';
import { MAX_PHOTOS_PER_SESSION, STATE_POLL_INTERVAL, UPLOAD_RETRY_DELAYS } from '../settings.js';

/**
 * Uma foto enviada, mas ainda não confirmada pela API; para o visitante, aparece como
 * "criando", igual a `processing`.
 */
export const UPLOADING = 'uploading';

const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

export class Session extends EventTarget {
  #handle = null;
  #opening = null;
  #photos = [];
  /** Os envios desta visita, para que o fechamento da sessão espere por eles. */
  #uploads = [];
  #closed = false;
  #error = null;
  /** O código HTTP com que a API recusou a sessão; 0 quando ela nem foi alcançada. */
  #errorStatus = 0;
  #pollTimer = null;
  /** Se o celular do visitante já entrou na sessão, e quando (`performance.now()`). */
  #phoneConnected = false;
  #phoneConnectedAt = 0;
  #phones = 0;
  /** Um servidor sem a rota `/phone` (versão anterior): a tela final volta ao comportamento antigo. */
  #phoneUntracked = false;
  /** Incrementado a cada reinício, para que respostas sobre uma visita anterior sejam ignoradas. */
  #visit = 0;

  constructor(options, client = buildClient(options)) {
    super();
    this.client = client;
  }

  #changed() {
    this.dispatchEvent(new Event('change'));
  }

  // -- leitura ---------------------------------------------------------------

  /** Uma visão imutável da sessão. */
  snapshot() {
    const photos = Object.freeze(this.#photos.map((photo) => Object.freeze({
      ...photo,
      displayState: photo.state === UPLOADING ? PROCESSING : photo.state,
      settled: photo.state === READY || photo.state === FAILED,
    })));
    return Object.freeze({
      handle: this.#handle,
      photos,
      opening: this.#opening !== null,
      error: this.#error,
      errorStatus: this.#errorStatus,
      closed: this.#closed,
      phoneConnected: this.#phoneConnected,
      phoneConnectedAt: this.#phoneConnectedAt,
      phones: this.#phones,
      phoneTracked: !this.#phoneUntracked,
      count: photos.length,
      full: photos.length >= MAX_PHOTOS_PER_SESSION,
      allSettled: photos.length > 0 && photos.every((photo) => photo.settled),
    });
  }

  // -- ciclo de vida ---------------------------------------------------------

  /**
   * Pede uma sessão à API, sem esperar, assim que o visitante escolhe o ponto.
   * `consent` é o aviso aceito: `{ version, language }`.
   */
  open(point, consent) {
    if (this.#handle || this.#opening) return;
    const visit = this.#visit;
    this.#error = null;
    this.#errorStatus = 0;
    this.#opening = this.client.openSession(point, consent).then(
      (handle) => {
        if (visit !== this.#visit) return null;
        this.#handle = handle;
        this.#opening = null;
        this.#changed();
        return handle;
      },
      (error) => {
        if (visit !== this.#visit) return null;
        this.#opening = null;
        this.#error = String(error.message ?? error);
        this.#errorStatus = error.status ?? 0;
        this.#changed();
        return null;
      },
    );
    this.#changed();
  }

  /**
   * Registra uma captura e começa a enviá-la, sem esperar; se a sessão ainda estiver
   * abrindo, a foto espera por ela. Devolve o registro da foto, ou `null` sem sessão.
   */
  addPhoto(jpeg, thumbnailUrl = null, language = null) {
    if (this.#closed || this.#photos.length >= MAX_PHOTOS_PER_SESSION) return null;
    if (!this.#handle && !this.#opening) return null;

    const photo = {
      index: this.#photos.length + 1,
      thumbnailUrl,
      language,
      photoId: null,
      state: UPLOADING,
      takenAt: performance.now(),
      key: randomId(12),
    };
    this.#photos.push(photo);
    this.#uploads.push(this.#upload(photo, jpeg)); // de propósito, sem await
    this.#changed();
    return photo;
  }

  async #upload(photo, jpeg) {
    const visit = this.#visit;
    const handle = this.#handle ?? (await this.#opening);
    if (visit !== this.#visit) return;
    if (!handle) {
      photo.state = FAILED;
      this.#changed();
      return;
    }

    // Uma conexão perdida não marca a foto como falha de vez; a chave de idempotência
    // impede que o servidor gere a imagem duas vezes.
    for (let attempt = 0; ; attempt++) {
      try {
        const photoId = await this.client.submitPhoto(handle.id, jpeg, photo.key, photo.language);
        if (visit !== this.#visit) return;
        photo.photoId = photoId;
        if (photo.state === UPLOADING) photo.state = PROCESSING;
        this.#changed();
        this.#schedulePoll();
        return;
      } catch (error) {
        if (visit !== this.#visit) return;
        const delay = UPLOAD_RETRY_DELAYS[attempt];
        if (error.retryable && delay !== undefined) {
          await sleep(delay);
          if (visit !== this.#visit) return;
          continue;
        }
        photo.state = FAILED;
        this.#error = String(error.message ?? error);
        this.#changed();
        return;
      }
    }
  }

  /**
   * Fecha a sessão para novas fotos, depois de esperar os envios em andamento.
   */
  close() {
    if (!this.#handle || this.#closed) return;
    this.#closed = true;
    const sessionId = this.#handle.id;
    const visit = this.#visit;
    Promise.allSettled(this.#uploads)
      .then(() => this.client.closeSession(sessionId))
      .catch((error) => {
        if (visit === this.#visit) this.#error = String(error.message ?? error);
      });
    this.#changed();
  }

  /**
   * Esquece tudo para o próximo visitante; as fotos já enviadas continuam sendo geradas.
   */
  reset() {
    this.#visit++;
    for (const photo of this.#photos) {
      if (photo.thumbnailUrl) URL.revokeObjectURL(photo.thumbnailUrl);
    }
    clearTimeout(this.#pollTimer);
    this.#pollTimer = null;
    this.#handle = null;
    this.#opening = null;
    this.#photos = [];
    this.#uploads = [];
    this.#closed = false;
    this.#phoneConnected = false;
    this.#phoneConnectedAt = 0;
    this.#phones = 0;
    this.#phoneUntracked = false;
    this.#error = null;
    this.#errorStatus = 0;
    this.#changed();
  }

  // -- consulta periódica ----------------------------------------------------

  /**
   * Consulta o estado das fotos e os celulares conectados só durante a visita, para o
   * Cloud Run poder ficar sem instâncias com o totem ocioso.
   */
  #schedulePoll() {
    if (this.#pollTimer !== null) return;
    this.#pollTimer = setTimeout(() => this.#poll(), STATE_POLL_INTERVAL * 1000);
  }

  async #poll() {
    this.#pollTimer = null;
    const visit = this.#visit;
    const handle = this.#handle;
    const known = new Map(this.#photos.filter((photo) => photo.photoId).map((photo) => [photo.photoId, photo]));
    const pending = this.#photos.some((photo) => photo.state === UPLOADING || photo.state === PROCESSING);
    // Continua perguntando depois do primeiro celular: numa foto em grupo,
    // cada novo celular que entra mantém a tela de entrega por mais um tempo.
    const awaitingPhone = known.size > 0 && !this.#phoneUntracked;
    if (!handle || (!pending && !awaitingPhone)) return;

    if (pending && known.size > 0) {
      try {
        const entries = await this.client.sessionState(handle.id);
        if (visit !== this.#visit) return;
        let changed = false;
        for (const entry of entries) {
          const photo = known.get(entry.photo_id);
          if (photo && [PROCESSING, READY, FAILED].includes(entry.state) && photo.state !== entry.state) {
            photo.state = entry.state;
            changed = true;
          }
        }
        if (changed) this.#changed();
      } catch (error) {
        if (visit !== this.#visit) return;
        this.#error = String(error.message ?? error);
      }
    }
    if (awaitingPhone) {
      try {
        const phones = await this.client.phoneCount(handle.id);
        if (visit !== this.#visit) return;
        if (phones > this.#phones) {
          this.#phones = phones;
          this.#phoneConnected = true;
          this.#phoneConnectedAt = performance.now();
          this.#changed();
        }
      } catch (error) {
        if (visit !== this.#visit) return;
        if (error.status === 404) {
          this.#phoneUntracked = true;
          this.#changed();
        }
      }
    }
    this.#schedulePoll();
  }
}
