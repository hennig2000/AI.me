/** A tela de atração: o cartaz que um passante vê do outro lado da praça. */

import { ribbonBanner, stepArrow, stepChoose, stepPose, stepSouvenir } from '../ornaments.js';
import { el, key } from '../widgets.js';
import { Screen } from './base.js';

/** Os três passos da visita, na ordem: o desenho e o texto de cada um. */
const STEPS = [
  { art: stepChoose, textKey: 'idle_step_choose' },
  { art: stepPose, textKey: 'idle_step_pose' },
  { art: stepSouvenir, textKey: 'idle_step_souvenir' },
];

export class IdleScreen extends Screen {
  constructor(app) {
    super(app, { name: 'idle', ground: 'festival' });
  }

  /**
   * O cartaz de repouso: um toque em qualquer lugar inicia a visita, e três desenhos
   * animados em CSS mostram a visita inteira para quem passa.
   */
  build() {
    this.element.addEventListener('click', () => this.app.go('scenes'));

    const steps = STEPS.map(({ art, textKey }, i) => el(
      'li',
      { class: `step step--${i + 1}` },
      el('span', { class: 'step__plate', html: art() }),
      el('span', { class: 'step__number', 'aria-hidden': 'true', text: String(i + 1) }),
      el('p', { class: 'step__text', dataset: { i18n: textKey } }),
      i < STEPS.length - 1 ? el('span', { class: 'step__arrow', html: stepArrow(), 'aria-hidden': 'true' }) : null,
    ));

    this.element.append(
      el('div', { class: 'idle__burst', 'aria-hidden': 'true' }),
      el(
        'div',
        { class: 'ribbon' },
        el('span', { class: 'ribbon__art', html: ribbonBanner() }),
        el('span', { class: 'ribbon__text', 'data-fit': true, dataset: { i18n: 'idle_headline' } }),
      ),
      el('ol', { class: 'steps' }, ...steps),
      el(
        'div',
        { class: 'idle__cta' },
        el('span', { class: 'idle__pointer', 'aria-hidden': 'true' }),
        key({ labelKey: 'idle_cta', accent: 'red', size: 'lg' }),
      ),
    );
  }
}
