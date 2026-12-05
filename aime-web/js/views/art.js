/**
 * A animação de espera: um pórtico desenhado traço a traço, esquemático de propósito
 * para não parecer uma prévia do resultado.
 */

import { css } from './theme.js';

/** Quatro etapas: o chão, um pilar, o outro pilar, a verga e o telhado. */
export const STAGES = 4;

/** O sol não é uma etapa: ele nasce continuamente a partir deste ponto. */
export const SUN_START = 0.3;

const WIDTH = 200;
const HEIGHT = 156;

const n = (value) => Math.round(value * 100) / 100;

function stageAlpha(progress, stage) {
  return Math.max(0, Math.min(1, (progress - stage / STAGES) * STAGES));
}

/** Controla um `<svg>` e redesenha o pórtico dentro dele. */
export class PortalArt {
  constructor(host) {
    host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true" focusable="false"></svg>`;
    this.svg = host.firstElementChild;
    this.ink = css('ink');
    this.paper = css('paper');
    this.accent = css('red');
  }

  /**
   * `progress` vai de 0 a 1; `phase` é um relógio livre que anima o sol, para o desenho
   * não parecer congelado quando a API demora.
   */
  draw(progress, phase = 0) {
    const p = Math.max(0, Math.min(1, progress));
    const { ink, paper, accent } = this;
    const base = HEIGHT - HEIGHT * 0.12;
    const left = WIDTH * 0.2;
    const right = WIDTH - WIDTH * 0.2;
    const top = HEIGHT * 0.42;
    const post = Math.max(6, Math.floor(WIDTH * 0.045));
    let markup = '';

    // O sol primeiro, porque ele fica atrás da construção.
    const sun = Math.max(0, (p - SUN_START) / (1 - SUN_START));
    if (sun > 0) {
      const radius = WIDTH * 0.11 * sun;
      const cx = WIDTH / 2;
      const cy = top + HEIGHT * 0.14;
      markup += `<circle cx="${cx}" cy="${n(cy)}" r="${n(radius + 9)}" fill="${accent}" opacity="0.1"/>`;
      markup += `<circle cx="${cx}" cy="${n(cy)}" r="${n(Math.max(2, radius))}" fill="${accent}"/>`;
      let rays = '';
      for (let i = 0; i < 10; i++) {
        const angle = phase * 0.4 + (Math.PI * 2 * i) / 10;
        const inner = radius + 8;
        const outer = inner + 9 + Math.sin(phase * 2 + i) * 3;
        rays += `M${n(cx + Math.cos(angle) * inner)} ${n(cy + Math.sin(angle) * inner)}`
          + `L${n(cx + Math.cos(angle) * outer)} ${n(cy + Math.sin(angle) * outer)}`;
      }
      markup += `<path d="${rays}" stroke="${accent}" stroke-width="2"/>`;
    }

    // 1: o chão sobre o qual o pórtico se apoia.
    const ground = stageAlpha(p, 0);
    if (ground > 0) {
      const span = WIDTH * 0.86 * ground;
      markup += `<line x1="${n(WIDTH / 2 - span / 2)}" y1="${n(base)}" x2="${n(WIDTH / 2 + span / 2)}" y2="${n(base)}" stroke="${ink}" stroke-width="5"/>`;
    }

    // 2 e 3: os dois pilares, cada um crescendo a partir do chão.
    [left, right].forEach((x, index) => {
      const grown = stageAlpha(p, 1 + index);
      if (grown <= 0) return;
      const height = (base - top) * grown;
      const bodyTop = base - height;
      markup += `<rect x="${n(x - post)}" y="${n(bodyTop)}" width="${post * 2}" height="${n(height)}" fill="${paper}" stroke="${ink}" stroke-width="3"/>`;
      // As escoras de um pilar de enxaimel, acrescentadas quando ele fica alto o bastante.
      const step = post * 2;
      let braces = '';
      for (let y = base - step; y > bodyTop + 4; y -= step) {
        braces += `M${n(x - post)} ${n(y)}L${n(x + post)} ${n(y - step)}`;
      }
      if (braces) markup += `<path d="${braces}" stroke="${ink}" stroke-width="2"/>`;
    });

    // 4: a verga e o telhado de duas águas fecham o pórtico.
    const roof = stageAlpha(p, 3);
    if (roof > 0) {
      const lintelLeft = left - post;
      const lintelWidth = right - left + post * 2;
      const lintelTop = top - 10;
      markup += `<rect x="${n(lintelLeft)}" y="${n(lintelTop)}" width="${n(lintelWidth)}" height="12" fill="${paper}" stroke="${ink}" stroke-width="3"/>`;
      const apexY = top - 12 - HEIGHT * 0.16 * roof;
      markup += `<polygon points="${n(lintelLeft - 10)},${n(lintelTop)} ${WIDTH / 2},${n(apexY)} ${n(lintelLeft + lintelWidth + 10)},${n(lintelTop)}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
    }

    this.svg.innerHTML = markup;
  }
}
