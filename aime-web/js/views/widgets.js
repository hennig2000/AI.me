/**
 * Controles de toque e peças pequenas no estilo do cartaz. Os controles são `<button>`
 * de verdade, com foco pelo teclado e um papel que o leitor de tela entende.
 */

import { LANGUAGES } from '../models/i18n.js';
import { flag, landmark } from './ornaments.js';

/** Um construtor de elementos mínimo: `el('div', { class: 'x' }, filho, ...)`. */
export function el(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === false || value === null || value === undefined) continue;
    if (name === 'html') element.innerHTML = value;
    else if (name === 'text') element.textContent = value;
    else if (name === 'dataset') Object.assign(element.dataset, value);
    else if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  element.append(...children.filter((child) => child !== null && child !== undefined));
  return element;
}

// --------------------------------------------------------------------------
// Botão
// --------------------------------------------------------------------------

/**
 * Uma tecla com cara de tipografia impressa, cuja sombra se recolhe ao pressionar.
 * `variant` é `solid` ou `outline`.
 */
export function key({ labelKey = null, label = null, accent = 'red', variant = 'solid', size = 'md', onclick }) {
  return el(
    'button',
    { type: 'button', class: `key key--${accent} key--${variant} key--${size}`, onclick },
    el('span', { class: 'key__label', 'data-fit': true, dataset: labelKey ? { i18n: labelKey } : {}, text: label ?? '' }),
  );
}

/**
 * Reduz o texto de `element` até caber em uma linha, primeiro o espaçamento e depois o
 * tamanho (até 55 %), porque o mesmo botão leva textos de tamanhos diferentes.
 */
export function fitText(element) {
  element.style.letterSpacing = '';
  element.style.fontSize = '';
  const fits = () => element.scrollWidth <= element.clientWidth + 1;
  if (!element.clientWidth || fits()) return;
  element.style.letterSpacing = '0';
  const base = Number.parseFloat(getComputedStyle(element).fontSize);
  for (let size = base; !fits() && size > base * 0.55; size *= 0.93) {
    element.style.fontSize = `${size}px`;
  }
}

export function fitAll(root = document) {
  for (const element of root.querySelectorAll('[data-fit]')) fitText(element);
}

// --------------------------------------------------------------------------
// Barra de idiomas
// --------------------------------------------------------------------------

/**
 * A fileira de bandeiras, em todas as telas para o idioma poder ser trocado a qualquer
 * momento; o código de duas letras ajuda quem não reconhece a bandeira.
 */
export class LanguageBar {
  constructor(tr, onChoose) {
    this.tr = tr;
    this.element = el('nav', { class: 'language-bar', 'data-i18n-label': 'lang_hint' });
    this.buttons = LANGUAGES.map((language) => {
      const button = el(
        'button',
        {
          type: 'button',
          class: 'language',
          lang: language.code === 'zh' ? 'zh-Hans' : language.code,
          'aria-label': language.endonym,
          onclick: () => onChoose(language.code),
        },
        el('span', { class: 'language__flag', html: flag(language.flag) }),
        el('span', { class: 'language__code', text: language.short }),
      );
      button.dataset.code = language.code;
      this.element.append(button);
      return button;
    });
    this.update();
  }

  update() {
    for (const button of this.buttons) {
      const selected = button.dataset.code === this.tr.code;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
  }
}

// --------------------------------------------------------------------------
// Cartão de cenário
// --------------------------------------------------------------------------

/** Um ponto turístico na tela de escolha: uma gravura emoldurada com legenda. */
export function sceneCard(scene, onclick) {
  // Com `preview`, o cartão mostra o fundo da foto, sem texto alternativo, porque o
  // nome logo abaixo já diz o que é.
  const plate = scene.preview
    ? el('span', { class: 'card__plate card__plate--photo' },
      el('img', { class: 'card__photo', src: scene.preview, alt: '', draggable: 'false' }))
    : el('span', { class: 'card__plate', html: landmark(scene.illustration) });
  return el(
    'button',
    { type: 'button', class: `card card--${scene.palette}`, onclick },
    plate,
    el('span', { class: 'card__name', 'data-fit': true, dataset: { i18n: scene.nameKey } }),
  );
}

// --------------------------------------------------------------------------
// Peças pequenas
// --------------------------------------------------------------------------

/** Uma plaqueta arredondada com a etapa de uma fotografia. */
export function statusPill(photo, tr) {
  return el(
    'li',
    { class: `pill pill--${photo.displayState}` },
    el('span', { class: 'pill__index', text: String(photo.index) }),
    el('span', { class: 'pill__state', text: tr.get(`status_${photo.displayState}`) }),
  );
}

/**
 * Mantém um SVG nas proporções da sua caixa, redesenhando-o quando ela muda de tamanho,
 * para os ornamentos cuja quantidade depende da largura.
 */
export function liveSvg(element, height, draw) {
  let lastWidth = -1;
  const redraw = () => {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const width = Math.round((height * box.width) / box.height);
    if (width === lastWidth) return;
    lastWidth = width;
    element.innerHTML = draw(width, height);
  };
  new ResizeObserver(redraw).observe(element);
  redraw();
}
