/** Enquadramento, contagem regressiva e disparo (RF03, RF04). */

import {
  COUNTDOWN_SECONDS,
  FLASH_SECONDS,
  MAX_PHOTOS_PER_SESSION,
  SCREEN_LIGHT_SECONDS,
} from '../../settings.js';
import { css } from '../theme.js';
import { el, key } from '../widgets.js';
import { Screen } from './base.js';

const FRAMING = 'framing';
const COUNTING = 'counting';
const FLASHING = 'flashing';

/** A circunferência do anel da contagem regressiva, de raio 96 em uma caixa de 220 unidades. */
const RING = 2 * Math.PI * 96;

/**
 * A prévia ao vivo e os controles. O enquadramento, a contagem e o clarão ficam na
 * mesma tela para a prévia não pular entre eles.
 */
export class CaptureScreen extends Screen {
  constructor(app) {
    super(app, { name: 'capture' });
    this.phase = FRAMING;
    this.deadline = 0;
  }

  build() {
    this.video = el('video', { class: 'viewfinder__video', muted: true, playsinline: true, autoplay: true });
    this.video.muted = true; // o atributo sozinho não define a propriedade

    this.ring = el('div', {
      class: 'countdown__ring',
      html: `<svg viewBox="0 0 220 220" aria-hidden="true">
        <circle cx="110" cy="110" r="96" fill="none" stroke="${css('paper')}" stroke-width="6"/>
        <circle class="countdown__arc" cx="110" cy="110" r="96" fill="none" stroke="${css('gold')}"
          stroke-width="9" stroke-dasharray="${RING}" transform="rotate(-90 110 110)"/></svg>`,
    });
    this.digit = el('span', { class: 'countdown__digit' });
    this.countdown = el('div', { class: 'countdown', hidden: true, 'aria-live': 'assertive' }, this.ring, this.digit);

    this.viewfinder = el(
      'div',
      { class: 'viewfinder' },
      el('p', { class: 'viewfinder__empty', dataset: { i18n: 'error_camera' } }),
      this.video,
      el('span', { class: 'viewfinder__corners', 'aria-hidden': 'true' }),
      this.countdown,
    );

    this.counter = el('p', { class: 'capture__counter' });
    this.word = el('p', { class: 'capture__word', hidden: true });
    this.shootButton = key({ labelKey: 'btn_photo', accent: 'red', size: 'lg', onclick: () => this.startCountdown() });
    this.backButton = key({
      labelKey: 'btn_back', accent: 'gold', variant: 'outline', size: 'md', onclick: () => this.back(),
    });
    this.actions = el('div', { class: 'capture__actions' }, this.shootButton, this.backButton);

    this.element.append(
      el('div', { class: 'capture__stage' }, this.viewfinder),
      el(
        'aside',
        { class: 'capture__side' },
        el('p', { class: 'capture__hint', dataset: { i18n: 'countdown_frame_hint' } }),
        this.counter,
        this.word,
        this.actions,
      ),
    );
  }

  // -- ciclo de vida ---------------------------------------------------------

  async onEnter() {
    this.setPhase(FRAMING);
    this.updateCounter();
    this.viewfinder.classList.remove('has-frame');
    const camera = await this.app.wantCamera();
    if (!camera || this.app.screen !== this) return;
    await camera.attach(this.video);
    this.viewfinder.classList.add('has-frame');
  }

  onExit() {
    this.animated = false;
    this.app.light(false);
    this.app.releaseCamera();
  }

  localize() {
    this.updateCounter();
    this.updateWord();
  }

  sessionChanged() {
    this.updateCounter();
  }

  // -- ações -----------------------------------------------------------------

  startCountdown() {
    if (this.phase !== FRAMING || !this.app.camera) return;
    this.deadline = performance.now() + COUNTDOWN_SECONDS * 1000;
    this.lightChecked = false;
    this.setPhase(COUNTING);
    this.app.countdownStarted(COUNTDOWN_SECONDS);
  }

  back() {
    // Voltar antes da primeira foto significa que o visitante nem começou; depois
    // dela, que ele só quer revisar.
    const { count } = this.app.session.snapshot();
    this.app.go(count || this.app.pending ? 'review' : 'scenes');
  }

  /** O quadro entregue à aplicação, que o envia, e o clarão. */
  shoot() {
    this.setPhase(FLASHING);
    this.deadline = performance.now() + FLASH_SECONDS * 1000;
    // O quadro é lido antes de o clarão começar a apagar a luz de tela.
    this.app.takePhoto(this.video);
    this.app.flash();
  }

  // -- quadro ----------------------------------------------------------------

  setPhase(phase) {
    this.phase = phase;
    this.animated = phase !== FRAMING;
    this.countdown.hidden = phase !== COUNTING;
    this.actions.hidden = phase !== FRAMING;
    this.word.hidden = phase !== COUNTING;
    this.lastShown = null;
  }

  frame(now) {
    if (this.phase === COUNTING) {
      const remaining = (this.deadline - now) / 1000;
      if (remaining <= 0) {
        this.shoot();
        return;
      }
      // O brilho é medido uma vez, antes de a luz mudar a cena.
      if (!this.lightChecked && remaining <= SCREEN_LIGHT_SECONDS) {
        this.lightChecked = true;
        if (this.app.wantsLight(this.video)) this.app.light(true);
      }
      const whole = Math.ceil(remaining);
      // Um anel que se esvazia a cada segundo, para que o número não seja a
      // única coisa a marcar o tempo.
      const fraction = remaining - Math.floor(remaining);
      this.ring.querySelector('.countdown__arc').style.strokeDashoffset = String(RING * (1 - fraction));
      if (whole !== this.lastShown) {
        this.lastShown = whole;
        this.digit.textContent = String(whole);
        this.updateWord();
      }
    } else if (this.phase === FLASHING && now >= this.deadline) {
      this.animated = false;
      if (this.app.screen === this) this.app.go('review');
    }
  }

  updateWord() {
    const smile = (this.lastShown ?? COUNTDOWN_SECONDS) <= 1;
    this.word.textContent = this.tr.get(smile ? 'countdown_smile' : 'countdown_ready');
  }

  updateCounter() {
    // Com uma foto por visita, um contador "0/1" não diz nada ao visitante.
    this.counter.hidden = MAX_PHOTOS_PER_SESSION <= 1;
    const { count } = this.app.session.snapshot();
    this.counter.textContent = `${this.tr.get('photos_label')}  ${count}/${MAX_PHOTOS_PER_SESSION}`;
  }
}
