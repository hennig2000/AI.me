/**
 * A última tela: o QR Code e o código de acesso. O Encerrar só aparece depois que um
 * celular entra na sessão, para ninguém apagar o único caminho até o souvenir.
 */

import { qrPixelSize, qrSvg } from '../qr.js';
import { rosette } from '../ornaments.js';
import { css } from '../theme.js';
import { el, fitAll, key } from '../widgets.js';
import { Screen } from './base.js';

/** Circunferência do arco do relógio (raio 20 no quadro de 48). */
const RING = 2 * Math.PI * 20;
/** Nos últimos segundos, o relógio fica vermelho. */
const HURRY_SECONDS = 15;

/** 75 -> "1:15". */
function clock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * O endereço do QR Code com o idioma da visita, para que a página do celular
 * já abra no idioma que o visitante escolheu no totem.
 */
function withLanguage(url, code) {
  const address = new URL(url, location.href);
  address.searchParams.set('lang', code);
  return address.toString();
}

export class FinishScreen extends Screen {
  constructor(app) {
    super(app, { name: 'finish' });
    this.payload = null;
    this.shownSeconds = null;
  }

  build() {
    this.qr = el('div', { class: 'qr-plate__code' });
    // Enquanto a sessão abre (uma instância fria do Cloud Run leva alguns segundos),
    // uma roseta girando avisa isso, sem mostrar um erro.
    this.spinner = el('div', { class: 'qr-plate__spinner', 'aria-hidden': 'true' });
    for (let i = 0; i < 8; i++) this.spinner.append(el('span', { style: `--i: ${i}` }));
    this.plate = el('div', { class: 'qr-plate', role: 'img', 'data-i18n-label': 'finish_qr_label' }, this.qr, this.spinner);

    this.clockFace = el('span', {
      class: 'finish__clock',
      'aria-hidden': 'true',
      html: `<svg viewBox="0 0 48 48"><circle class="finish__clock-track" cx="24" cy="24" r="20"/>`
        + `<circle class="finish__clock-arc" cx="24" cy="24" r="20" stroke-dasharray="${RING}" transform="rotate(-90 24 24)"/></svg>`,
    });
    this.clockArc = this.clockFace.querySelector('.finish__clock-arc');
    this.clockText = el('span', { class: 'finish__timer-text' });
    this.timer = el('div', { class: 'finish__timer', role: 'timer' }, this.clockFace, this.clockText);

    this.code = el('span', { class: 'code-plate__code' });
    const flower = rosette(css('ink'));

    this.delivered = el('p', { class: 'finish__delivered', dataset: { i18n: 'finish_delivered' } });
    this.doneKey = key({ labelKey: 'btn_done', accent: 'red', size: 'lg', onclick: () => this.requestEnd() });
    this.confirm = el(
      'div',
      { class: 'finish__confirm' },
      this.caption('finish_confirm', 'caption'),
      el(
        'div',
        { class: 'finish__confirm-keys' },
        key({ labelKey: 'btn_back_to_qr', variant: 'outline', size: 'md', onclick: () => this.showConfirm(false) }),
        key({ labelKey: 'btn_end_anyway', accent: 'red', size: 'md', onclick: () => this.app.endVisit() }),
      ),
    );

    this.side = el(
      'div',
      { class: 'finish__side' },
      this.caption('finish_scan'),
      el('p', { class: 'code-label', dataset: { i18n: 'finish_code_label' } }),
      el(
        'div',
        { class: 'code-plate' },
        el('span', { class: 'code-plate__flower', html: flower }),
        this.code,
        el('span', { class: 'code-plate__flower', html: flower }),
      ),
      this.caption('finish_code_hint', 'caption caption--small'),
      this.caption('finish_valid', 'caption caption--small'),
      this.delivered,
      this.doneKey,
      this.confirm,
    );
    this.body = el('div', { class: 'finish__body' }, el('div', { class: 'finish__qr' }, this.plate, this.timer), this.side);

    this.element.append(el('header', { class: 'screen__header' }, this.heading('finish_title')), this.body);

    new ResizeObserver(() => this.sizeQr()).observe(this.plate);
    new ResizeObserver(() => this.fitSide()).observe(this.body);
    // As fontes podem chegar depois do primeiro desenho e mudar as quebras de linha.
    document.fonts?.ready.then(() => this.fitSide());
  }

  onEnter() {
    this.animated = true;
    this.shownSeconds = null;
    this.showConfirm(false);
  }

  onExit() {
    this.animated = false;
  }

  localize() {
    this.shownSeconds = null;
    this.render();
  }

  /** Pergunta antes de encerrar: depois disso, o código não aparece mais. */
  requestEnd() {
    this.showConfirm(true);
  }

  showConfirm(visible) {
    this.confirm.hidden = !visible;
    this.render();
    if (visible) fitAll(this.confirm);
    this.#fitSoon();
  }

  /** O Encerrar só existe depois que um celular entrou (ou se o servidor não informa isso). */
  #canEnd() {
    const { phoneConnected, phoneTracked } = this.app.session.snapshot();
    return phoneConnected || !phoneTracked;
  }

  sessionChanged() {
    this.render();
  }

  render() {
    const { handle, phoneConnected } = this.app.session.snapshot();
    const confirming = !this.confirm.hidden;
    // Com um celular conectado, ou com a pergunta aberta, as duas linhas pequenas
    // saem para dar lugar ao aviso e ao Encerrar.
    this.side.classList.toggle('is-delivered', phoneConnected);
    this.side.classList.toggle('is-confirming', confirming);
    this.delivered.hidden = !phoneConnected;
    this.doneKey.hidden = !this.#canEnd() || confirming;
    if (!this.doneKey.hidden) fitAll(this.doneKey);
    this.code.textContent = handle?.code ?? '····';
    this.plate.classList.toggle('is-waiting', !handle);
    this.renderQr(handle?.url ? withLanguage(handle.url, this.tr.code) : null);
    this.#fitSoon();
  }

  renderQr(url) {
    if (url === this.payload) return;
    this.payload = url;
    if (!url) {
      this.qr.replaceChildren();
      return;
    }
    const { markup, modules } = qrSvg(url, { dark: css('ink'), light: css('white') });
    this.qr.innerHTML = markup;
    this.qr.dataset.modules = String(modules);
    this.qr.dataset.url = url; // para o diagnóstico e os testes
    this.sizeQr();
  }

  /** O relógio: o arco diminui a cada quadro, e o texto muda a cada segundo. */
  frame() {
    const { deadline, seconds: total } = this.app.finishClock();
    const left = Math.max(0, deadline - performance.now()) / 1000;
    this.clockArc.style.strokeDashoffset = String(RING * (1 - Math.min(1, left / total)));
    const seconds = Math.ceil(left);
    if (seconds === this.shownSeconds) return;
    this.shownSeconds = seconds;
    this.clockText.textContent = this.tr.get('finish_timer', { t: clock(seconds) });
    this.timer.classList.toggle('is-hurry', seconds <= HURRY_SECONDS);
  }

  /** Ajusta no próximo quadro, depois do fitAll que a aplicação faz ao trocar de tela ou de idioma. */
  #fitSoon() {
    cancelAnimationFrame(this.fitFrame);
    this.fitFrame = requestAnimationFrame(() => this.fitSide());
  }

  /**
   * Encolhe a coluna da direita quando ela não cabe na altura da tela, que depende das
   * fontes do aparelho e do idioma.
   */
  fitSide() {
    this.side.style.transform = '';
    const available = this.body.clientHeight;
    const needed = this.side.offsetHeight;
    if (available > 0 && needed > available) this.side.style.transform = `scale(${(available / needed) * 0.97})`;
  }

  /** Um número inteiro de pixels do aparelho por módulo, para que as bordas fiquem nítidas. */
  sizeQr() {
    const svg = this.qr.firstElementChild;
    if (!svg) return;
    const available = this.plate.clientWidth * 0.9;
    const side = qrPixelSize(Number(this.qr.dataset.modules), available, window.devicePixelRatio || 1);
    svg.style.width = `${side}px`;
    svg.style.height = `${side}px`;
  }
}
