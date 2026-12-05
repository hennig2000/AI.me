/**
 * A escolha do ponto e o aviso de privacidade, em duas camadas, antes da câmera e da
 * sessão. "Concordo" e "Não concordo" têm o mesmo tamanho, para recusar ser tão fácil.
 */

import { PRIVACY_CONTROLLER, RETENTION_HOURS, SCENES } from '../../settings.js';
import { noticeKeep, noticeNoData, noticeSend } from '../ornaments.js';
import { el, fitAll, key, sceneCard } from '../widgets.js';
import { Screen } from './base.js';

/** A primeira camada: o desenho e a frase de cada ponto. */
const NOTICE_POINTS = [
  ['short_where', noticeSend],
  ['short_time', noticeKeep],
  ['short_data', noticeNoData],
];

/** A segunda camada: o rótulo em negrito e o texto de cada item, nesta ordem. */
const NOTICE_DETAILS = ['purpose', 'basis', 'where', 'time', 'data', 'who'];

/** Os textos com valores de settings.js, que data-i18n não preenche: localize() os escreve. */
const PARAM_TEXTS = ['short_time', 'time', 'who'];

export class SceneScreen extends Screen {
  constructor(app) {
    super(app, { name: 'scenes' });
    /** O cenário tocado, à espera da resposta ao aviso. */
    this.chosen = null;
  }

  /**
   * Um cartão por ponto de `SCENES`, numa fileira flexbox.
   */
  build() {
    const cards = el('div', { class: 'scenes__cards', style: `--count: ${SCENES.length}` });
    for (const scene of SCENES) {
      cards.append(sceneCard(scene, () => this.showNotice(scene)));
    }

    this.element.append(
      el('header', { class: 'screen__header' }, this.heading('scene_title'), this.caption('scene_hint')),
      cards,
      el(
        'div',
        { class: 'screen__footer screen__footer--start' },
        key({ labelKey: 'btn_back', accent: 'gold', variant: 'outline', size: 'sm', onclick: () => this.app.go('idle') }),
      ),
      this.#buildNotice(),
    );
    // O painel também é observado: as fontes chegam depois da primeira medida e
    // mudam a altura do texto sem mudar o tamanho da tela.
    const resize = new ResizeObserver(() => this.fitNotice());
    resize.observe(this.element);
    resize.observe(this.panel);
  }

  #buildNotice() {
    this.paramTexts = {};
    const text = (name) => {
      const span = el('span', { dataset: PARAM_TEXTS.includes(name) ? {} : { i18n: `consent_${name}` } });
      this.paramTexts[name] = span;
      return span;
    };

    this.summary = el(
      'div',
      { class: 'notice__layer' },
      el('h2', { class: 'title', id: 'notice-title', dataset: { i18n: 'consent_title' } }),
      el(
        'ul',
        { class: 'notice__points' },
        ...NOTICE_POINTS.map(([name, art]) => el('li', {}, el('span', { class: 'notice__icon', html: art() }), text(name))),
      ),
      this.caption('consent_confirm', 'notice__confirm'),
      el(
        'div',
        { class: 'notice__keys' },
        key({ labelKey: 'btn_consent_no', accent: 'gold', variant: 'outline', size: 'md', onclick: () => this.decline() }),
        key({ labelKey: 'btn_consent_yes', accent: 'red', size: 'md', onclick: () => this.accept() }),
      ),
      el('button', { type: 'button', class: 'notice__more', dataset: { i18n: 'consent_more' }, onclick: () => this.showLayer('details') }),
    );

    this.details = el(
      'div',
      { class: 'notice__layer', hidden: true },
      el('h2', { class: 'title', dataset: { i18n: 'consent_details_title' } }),
      this.caption('consent_lead', 'caption notice__lead'),
      el(
        'ul',
        { class: 'notice__list' },
        ...NOTICE_DETAILS.map((name) => el('li', {}, el('strong', { dataset: { i18n: `consent_${name}_label` } }), ' ', text(name))),
      ),
      el(
        'div',
        { class: 'notice__keys' },
        key({ labelKey: 'btn_back', accent: 'gold', variant: 'outline', size: 'sm', onclick: () => this.showLayer('summary') }),
      ),
    );

    this.panel = el('div', { class: 'notice__panel' }, this.summary, this.details);
    this.notice = el(
      'div',
      { class: 'notice', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'notice-title', hidden: true },
      this.panel,
    );
    return this.notice;
  }

  onEnter() {
    this.hideNotice();
  }

  onExit() {
    this.hideNotice();
  }

  localize() {
    this.paramTexts.short_time.textContent = this.tr.get('consent_short_time', { hours: RETENTION_HOURS });
    this.paramTexts.time.textContent = this.tr.get('consent_time', { hours: RETENTION_HOURS });
    this.paramTexts.who.textContent = this.tr.get('consent_who', { who: PRIVACY_CONTROLLER });
    this.fitNotice();
  }

  showNotice(scene) {
    this.chosen = scene;
    this.notice.hidden = false;
    this.showLayer('summary');
  }

  /** Mostra a primeira camada (`summary`) ou a segunda (`details`). */
  showLayer(name) {
    this.summary.hidden = name !== 'summary';
    this.details.hidden = name !== 'details';
    this.panel.classList.toggle('notice__panel--details', name === 'details');
    fitAll(this.notice);
    this.fitNotice();
  }

  hideNotice() {
    this.chosen = null;
    if (this.notice) this.notice.hidden = true;
  }

  /** O visitante concordou: só agora a sessão abre e a câmera liga. */
  accept() {
    const scene = this.chosen;
    this.hideNotice();
    if (scene) this.app.chooseScene(scene);
  }

  /** O visitante não concordou: nada foi tirado nem enviado, e o totem volta ao início. */
  decline() {
    this.hideNotice();
    this.app.go('idle');
  }

  /**
   * Encolhe o aviso quando ele não cabe na altura da tela, que depende do idioma e das fontes.
   */
  fitNotice() {
    if (!this.panel || this.notice.hidden) return;
    this.panel.style.transform = '';
    const style = getComputedStyle(this.notice);
    const available = this.notice.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const needed = this.panel.offsetHeight;
    if (available > 0 && needed > available) this.panel.style.transform = `scale(${(available / needed) * 0.97})`;
  }
}
