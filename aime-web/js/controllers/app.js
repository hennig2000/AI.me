/**
 * A aplicação: recebe os toques do visitante, altera a sessão e passa de uma tela a
 * outra, cuidando também dos idiomas, da inatividade e da câmera.
 */

import { FAILED } from '../models/api-client.js';
import { openCamera } from '../models/camera.js';
import { Translator } from '../models/i18n.js';
import { ScreenWakeLock, fullscreenOnFirstTouch, hardenPage } from './kiosk.js';
import { bunting, cornerFlourish, halfTimber, paperGrain, rosette } from '../views/ornaments.js';
import { Session } from '../models/session.js';
import {
  APP_NAME,
  CAMERA_GRACE,
  CONSENT_VERSION,
  FINISH_AFTER_PHONE,
  FINISH_TIMEOUT,
  IDLE_TIMEOUT,
  SCREEN_LIGHT_BELOW,
  SITE_NAME,
} from '../settings.js';
import { applyTheme } from '../views/theme.js';
import { PolkaPlayer } from '../views/music.js';
import { LanguageBar, el, fitAll, liveSvg } from '../views/widgets.js';
import {
  CaptureScreen,
  FailureScreen,
  FinishScreen,
  IdleScreen,
  ReviewScreen,
  SceneScreen,
} from '../views/screens/index.js';

/** A mensagem de erro para a fotografia que não virou souvenir. */
function failureReason(photo) {
  return photo.photoId ? 'error_generation' : 'error_network';
}

export class TotemApp {
  constructor(options, root = document.body) {
    this.options = options;
    this.tr = new Translator(options.language);
    this.session = new Session(options);
    this.wakeLock = new ScreenWakeLock();
    this.music = new PolkaPlayer();
    /** A foto capturada que o visitante ainda não aceitou: `{ jpeg, thumbnailUrl }`. */
    this.pending = null;

    this.camera = null;
    this.cameraWanted = false;
    this.cameraOpening = null;
    this.cameraRelease = null;

    applyTheme();
    hardenPage(options);
    fullscreenOnFirstTouch(options);
    document.title = `${APP_NAME} · ${SITE_NAME}`;

    this.#buildFrame(root);

    this.screens = new Map();
    for (const ScreenClass of [IdleScreen, SceneScreen, CaptureScreen, ReviewScreen, FinishScreen, FailureScreen]) {
      const screen = new ScreenClass(this);
      screen.build();
      this.screens.set(screen.name, screen);
      this.stage.append(screen.element);
    }

    this.tr.addEventListener('change', () => this.localize());
    this.session.addEventListener('change', () => this.#sessionChanged());

    let pendingFit = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(pendingFit);
      pendingFit = requestAnimationFrame(() => fitAll(this.totem));
    });

    this.screen = null;
    this.localize();
    this.go('idle');
  }

  /** As partes da página que todas as telas compartilham. */
  #buildFrame(root) {
    this.languageBar = new LanguageBar(this.tr, (code) => this.tr.set(code));
    this.stage = el('div', { class: 'poster__stage' });

    const corners = ['tl', 'tr', 'bl', 'br'].map((corner) => el('span', {
      class: `poster__corner poster__corner--${corner}`, html: cornerFlourish(), 'aria-hidden': 'true',
    }));
    const garland = el('div', { class: 'poster__bunting', 'aria-hidden': 'true' });
    const timber = el('div', { class: 'poster__timber', 'aria-hidden': 'true' });

    this.poster = el(
      'main',
      { class: 'poster' },
      el('span', { class: 'poster__rosette poster__rosette--top', html: rosette(), 'aria-hidden': 'true' }),
      el('span', { class: 'poster__rosette poster__rosette--bottom', html: rosette(), 'aria-hidden': 'true' }),
      ...corners,
      el('div', { class: 'poster__inner' }, garland, timber, this.stage),
    );

    this.flashLayer = el('div', { class: 'flash', 'aria-hidden': 'true' });

    // A marca, pequena, no canto de cima, ao lado das bandeiras: o "AI" em
    // preto e o ".me" em azul-claro.
    const [lead, ...rest] = APP_NAME.split(/(?=\.)/);
    const brand = el(
      'p',
      { class: 'totem__brand' },
      el('span', { class: 'totem__brand-lead', text: lead }),
      el('span', { text: rest.join('') }),
    );

    this.totem = el(
      'div',
      { class: 'totem' },
      el('div', { class: 'totem__grain', html: paperGrain(), 'aria-hidden': 'true' }),
      brand,
      this.languageBar.element,
      this.poster,
      this.flashLayer,
    );
    root.append(this.totem);

    liveSvg(garland, 42, (width) => bunting(width, 26, 13));
    liveSvg(timber, 48, (width, height) => halfTimber(width, height));

    // Qualquer toque conta como atividade, onde quer que ele caia.
    this.lastTouch = performance.now();
    document.addEventListener('pointerdown', () => this.touched(), { capture: true });
    // O navegador só libera o som depois de um gesto (no toque, quando o dedo sobe):
    // a polca começa no primeiro toque e volta se o celular suspender o som.
    this.soundUnlocked = false;
    for (const type of ['pointerdown', 'pointerup']) {
      document.addEventListener(type, () => {
        this.soundUnlocked = true;
        if (this.options.music) this.music.wake();
      }, { capture: true });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.options.music && this.soundUnlocked) this.music.wake();
    });
    setInterval(() => this.#checkInactivity(), 1000);

    requestAnimationFrame((now) => this.#loop(now));
  }

  // -- fluxo -----------------------------------------------------------------

  go(name, params = {}) {
    const target = this.screens.get(name);
    if (!target) return;
    const previous = this.screen;
    if (previous && previous !== target) {
      previous.onExit();
      previous.element.hidden = true;
    }
    if (name === 'finish' && previous !== target) this.finishSince = performance.now();
    this.screen = target;
    this.poster.classList.toggle('poster--festival', target.ground === 'festival');
    this.totem.dataset.screen = name;
    target.element.hidden = false;
    target.onEnter(params);
    fitAll(target.element);
    this.touched();
    this.wakeLock.acquire();
    // A polca toca sem parar, também no repouso; só a contagem da foto a cala,
    // e ela recomeça na tela seguinte.
    if (this.options.music && this.soundUnlocked) this.music.start();
  }

  /** Abandona a visita e explica o motivo, no idioma do visitante. */
  fail(reasonKey) {
    this.discardPending();
    this.go('failure', { reason: reasonKey });
  }

  // -- o que o visitante faz ---------------------------------------------------

  /**
   * O visitante escolheu o ponto e aceitou o aviso de privacidade. A sessão abre já
   * aqui, para o QR Code existir antes da tela que o mostra.
   */
  chooseScene(scene) {
    this.session.open(scene.key, { version: CONSENT_VERSION, language: this.tr.code });
    this.go('capture', { scene });
  }

  /**
   * Captura o quadro como foto a confirmar; só a foto aceita na revisão vai à API,
   * e por isso cada visita gera uma única imagem.
   */
  async takePhoto(video) {
    const camera = this.camera;
    let jpeg;
    try {
      if (!camera) throw new Error('camera closed');
      jpeg = await camera.capture(video);
    } catch {
      this.fail('error_camera');
      return;
    }

    this.discardPending();
    this.pending = { jpeg, thumbnailUrl: URL.createObjectURL(jpeg) };
    this.screen?.sessionChanged();
  }

  /** O visitante não gostou da foto: volta ao enquadramento para repeti-la. */
  retakePhoto() {
    this.go('capture');
  }

  /**
   * O visitante aceitou a foto: ela vai à API, e a tela passa direto ao QR Code.
   */
  usePhoto() {
    const pending = this.pending;
    if (!pending) return;
    this.pending = null;
    const photo = this.session.addPhoto(pending.jpeg, pending.thumbnailUrl, this.tr.code);
    if (!photo) {
      URL.revokeObjectURL(pending.thumbnailUrl);
      this.fail('error_session');
      return;
    }
    if (this.session.snapshot().full) {
      this.finishPhotos();
      return;
    }
    this.screen?.sessionChanged();
  }

  /** Descarta a foto ainda não confirmada, se houver. */
  discardPending() {
    if (this.pending) URL.revokeObjectURL(this.pending.thumbnailUrl);
    this.pending = null;
  }

  /** Não há mais fotografias: encerra a sessão e mostra o QR Code (RF06). */
  finishPhotos() {
    this.session.close();
    this.go('finish');
  }

  #sessionChanged() {
    // Sem sessão aberta, avisa enquanto o visitante se enquadra, em vez de deixá-lo
    // posar para uma foto que não tem para onde ir.
    const snapshot = this.session.snapshot();
    if (this.screen?.name === 'capture' && snapshot.error && !snapshot.handle && !snapshot.opening
        && snapshot.count === 0) {
      this.fail(snapshot.errorStatus ? 'error_session' : 'error_network');
      return;
    }
    // A visita não tem mais o que gerar: diz o motivo, em vez de deixar só a
    // plaqueta "Falhou" na revisão, ou um QR Code que leva a uma falha.
    if (['review', 'finish'].includes(this.screen?.name) && snapshot.full
        && snapshot.photos.every((photo) => photo.state === FAILED)) {
      this.fail(failureReason(snapshot.photos.at(-1)));
      return;
    }
    this.screen?.sessionChanged();
  }

  /**
   * Encerra a sessão e volta o totem ao repouso, no idioma padrão. As fotos já
   * enviadas continuam sendo geradas no servidor.
   */
  endVisit() {
    this.discardPending();
    this.session.close();
    this.session.reset();
    this.tr.set(this.options.language);
    this.go('idle');
  }

  touched() {
    this.lastTouch = performance.now();
  }

  /** A contagem da foto ganha a sua própria trilha, no lugar da polca. */
  countdownStarted(seconds) {
    if (this.options.music) this.music.countdown(seconds);
  }

  /** Clarão branco sobre todo o painel, com o clique do obturador; apaga a luz de tela, se acesa. */
  flash() {
    if (this.options.music) this.music.shutter();
    this.light(false);
    this.flashLayer.classList.remove('is-firing');
    void this.flashLayer.offsetWidth; // reinicia a animação CSS
    this.flashLayer.classList.add('is-firing');
  }

  /**
   * Se a luz de tela acende nesta foto: pela URL (`?light=1` ou `?light=0`) ou, no
   * automático, com a prévia escura. Com a câmera traseira, nunca.
   */
  wantsLight(video) {
    const camera = this.camera;
    if (!camera?.facesUser) return false;
    const brightness = camera.brightness(video);
    const { light } = this.options;
    return light === 'on' || (light === 'auto' && brightness !== null && brightness < SCREEN_LIGHT_BELOW);
  }

  /** Acende ou apaga a luz de tela: o totem inteiro clareia aos poucos e, ao apagar, volta de uma vez. */
  light(on) {
    this.totem.classList.toggle('is-lit', on);
  }

  localize() {
    this.tr.apply(document);
    this.languageBar.update();
    for (const screen of this.screens?.values() ?? []) screen.localize();
    fitAll(this.totem);
  }

  // -- câmera ------------------------------------------------------------------

  /** Abre a câmera, ou reaproveita a que já está aberta. Se for impossível, a visita falha. */
  async wantCamera() {
    this.cameraWanted = true;
    clearTimeout(this.cameraRelease);
    if (this.camera) return this.camera;
    this.cameraOpening ??= openCamera(this.options.camera).then(
      (camera) => {
        this.camera = camera;
        if (!this.cameraWanted) this.releaseCamera();
        return camera;
      },
      () => {
        if (this.cameraWanted) this.fail('error_camera');
        return null;
      },
    ).finally(() => {
      this.cameraOpening = null;
    });
    return this.cameraOpening;
  }

  /**
   * Libera a câmera depois de uma tolerância, para não reabri-la a cada troca de tela.
   */
  releaseCamera() {
    this.cameraWanted = false;
    clearTimeout(this.cameraRelease);
    this.cameraRelease = setTimeout(() => {
      if (this.cameraWanted || !this.camera) return;
      this.camera.stop();
      this.camera = null;
    }, CAMERA_GRACE * 1000);
  }

  // -- temporizadores ------------------------------------------------------------

  /**
   * O relógio da tela final: começa com FINISH_TIMEOUT e recomeça com
   * FINISH_AFTER_PHONE a cada celular que entra na sessão.
   */
  finishClock() {
    const { phoneConnected, phoneConnectedAt } = this.session.snapshot();
    const since = this.finishSince ?? performance.now();
    if (phoneConnected) {
      return { deadline: Math.max(since, phoneConnectedAt) + FINISH_AFTER_PHONE * 1000, seconds: FINISH_AFTER_PHONE };
    }
    return { deadline: since + FINISH_TIMEOUT * 1000, seconds: FINISH_TIMEOUT };
  }

  #checkInactivity() {
    if (!this.screen || this.screen.name === 'idle') return;
    // A tela final segue o próprio relógio, visível na tela; toques não o
    // prolongam, para que ninguém prenda ali o QR Code da visita de outra pessoa.
    if (this.screen.name === 'finish') {
      if (performance.now() >= this.finishClock().deadline) this.endVisit();
      return;
    }
    if (performance.now() - this.lastTouch > IDLE_TIMEOUT * 1000) this.endVisit();
  }

  #loop(now) {
    if (this.screen?.animated) this.screen.frame(now);
    requestAnimationFrame((next) => this.#loop(next));
  }
}
