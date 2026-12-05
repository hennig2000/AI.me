/**
 * Depois do disparo: a foto, com a escolha entre usá-la e tirá-la de novo, para cada
 * visita gerar uma única imagem. Com mais de uma foto por visita, mostra também a geração.
 */

import { PortalArt } from '../art.js';
import { EXPECTED_GENERATION, MAX_PHOTOS_PER_SESSION } from '../../settings.js';
import { el, key, statusPill } from '../widgets.js';
import { Screen } from './base.js';

/** Quantas plaquetas de estado cabem na coluna antes de serem resumidas. */
const MAX_PILLS = 4;

export class ReviewScreen extends Screen {
  constructor(app) {
    super(app, { name: 'review' });
  }

  build() {
    this.title = this.heading('review_title');
    this.hint = this.caption('review_hint');
    this.photo = el('img', { class: 'photo-frame__image', alt: '' });
    this.photoCaption = el('figcaption', { class: 'photo-frame__caption' });
    this.artHost = el('div', { class: 'review__art' });
    this.progressFill = el('span', { class: 'progress__fill' });
    this.work = el(
      'div',
      { class: 'review__work' },
      this.artHost,
      el('div', { class: 'progress', 'aria-hidden': 'true' }, this.progressFill),
    );
    this.pills = el('ul', { class: 'pills', 'aria-live': 'polite' });
    this.limit = el('p', { class: 'review__limit', hidden: true, dataset: { i18n: 'limit_reached' } });

    // Primeiro momento: voltar ao início, repetir a foto ou usá-la. O Início
    // descarta a foto, que ainda não saiu do totem, e encerra a visita.
    this.confirmActions = el(
      'div',
      { class: 'screen__footer review__actions review__actions--confirm' },
      key({ labelKey: 'btn_home', accent: 'gold', variant: 'outline', size: 'sm', onclick: () => this.app.endVisit() }),
      key({ labelKey: 'btn_again', accent: 'green', size: 'lg', onclick: () => this.app.retakePhoto() }),
      key({ labelKey: 'btn_use', accent: 'red', size: 'lg', onclick: () => this.app.usePhoto() }),
    );

    // "Tirar outra" só existe se a visita puder ter mais de uma foto; senão, seria um
    // botão sempre desativado.
    this.retakeButton = MAX_PHOTOS_PER_SESSION > 1
      ? key({ labelKey: 'btn_retake', accent: 'green', size: 'lg', onclick: () => this.app.go('capture') })
      : null;
    this.finishButton = key({ labelKey: 'btn_finish', accent: 'red', size: 'lg', onclick: () => this.app.finishPhotos() });
    this.actions = el(
      'div',
      { class: 'screen__footer review__actions' },
      ...(this.retakeButton ? [this.retakeButton] : []),
      this.finishButton,
    );

    this.body = el(
      'div',
      { class: 'review__body' },
      el('figure', { class: 'photo-frame' }, el('div', { class: 'photo-frame__window' }, this.photo), this.photoCaption),
      this.work,
      this.pills,
    );
    this.element.append(
      el('header', { class: 'screen__header' }, this.title, this.hint),
      this.body,
      this.limit,
      this.confirmActions,
      this.actions,
    );
    this.art = new PortalArt(this.artHost);
  }

  onEnter() {
    this.animated = true;
    this.render();
  }

  onExit() {
    this.animated = false;
  }

  localize() {
    this.render();
  }

  sessionChanged() {
    this.render();
  }

  render() {
    const pending = this.app.pending;
    const snapshot = this.app.session.snapshot();
    // Sem foto aceita, a tela é a da confirmação, mesmo no instante em que o
    // clarão terminou e a câmera ainda não entregou o quadro.
    const confirming = Boolean(pending) || snapshot.count === 0;
    const latest = snapshot.photos.at(-1);
    const thumbnail = pending?.thumbnailUrl ?? latest?.thumbnailUrl;

    // O título, a dica e os botões acompanham o momento: confirmar a foto ou
    // acompanhar a geração.
    this.setText(this.title, confirming ? 'confirm_title' : 'review_title');
    this.setText(this.hint, confirming ? 'confirm_hint' : 'review_hint');
    this.body.classList.toggle('review__body--confirm', confirming);
    this.work.hidden = confirming;
    this.pills.hidden = confirming;
    this.confirmActions.hidden = !confirming;
    this.actions.hidden = confirming;

    if (thumbnail && this.photo.getAttribute('src') !== thumbnail) {
      this.photo.src = thumbnail;
    }
    this.photo.hidden = !thumbnail;
    // Com uma foto por visita, a legenda "Fotos 1/1" não diz nada.
    this.photoCaption.hidden = MAX_PHOTOS_PER_SESSION <= 1;
    this.photoCaption.textContent = `${this.tr.get('photos_label')} ${snapshot.count}/${MAX_PHOTOS_PER_SESSION}`;

    const shown = snapshot.photos.slice(-MAX_PILLS);
    const hidden = snapshot.count - shown.length;
    this.pills.replaceChildren(
      ...(hidden > 0 ? [el('li', { class: 'pills__more', text: `+${hidden}` })] : []),
      ...shown.map((photo) => statusPill(photo, this.tr)),
    );

    if (this.retakeButton) this.retakeButton.disabled = snapshot.full;
    // O aviso de limite de fotos só diz algo quando mais de uma foto foi
    // oferecida; com uma por visita, é apenas o curso normal das coisas.
    this.limit.hidden = confirming || !snapshot.full || MAX_PHOTOS_PER_SESSION <= 1;
  }

  /** Troca a chave de tradução de um elemento e o seu texto, no idioma atual. */
  setText(element, textKey) {
    if (element.dataset.i18n === textKey) return;
    element.dataset.i18n = textKey;
    element.textContent = this.tr.get(textKey);
  }

  /**
   * O avanço do desenho: uma foto pronta o completa, e uma pendente para em 0,92,
   * porque o último traço pertence à resposta real.
   */
  progress(now) {
    const latest = this.app.session.snapshot().photos.at(-1);
    if (!latest) return 0;
    if (latest.settled) return 1;
    return Math.min(0.92, (now - latest.takenAt) / 1000 / EXPECTED_GENERATION);
  }

  frame(now) {
    const progress = this.progress(now);
    this.art.draw(progress, now / 1000);
    this.progressFill.style.width = `${Math.max(4, progress * 100)}%`;
  }
}
