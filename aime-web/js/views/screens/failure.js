/**
 * A tela de falha: diz o que aconteceu, no idioma do visitante, e oferece a única ação
 * que pode ajudar.
 */

import { scrollDivider } from '../ornaments.js';
import { el, key } from '../widgets.js';
import { Screen } from './base.js';

export class FailureScreen extends Screen {
  constructor(app) {
    super(app, { name: 'failure' });
  }

  build() {
    this.reason = el('p', { class: 'failure__reason', dataset: { i18n: 'error_session' } });
    this.element.append(
      el(
        'div',
        { class: 'failure__body', role: 'alert' },
        this.heading('error_title', 'title failure__title'),
        el('span', { class: 'failure__divider', html: scrollDivider(320) }),
        this.reason,
        this.caption('error_advice'),
      ),
      el(
        'div',
        { class: 'screen__footer failure__actions' },
        key({
          labelKey: 'btn_try_again',
          accent: 'red',
          size: 'lg',
          onclick: () => {
            this.app.endVisit();
            this.app.go('scenes');
          },
        }),
        key({ labelKey: 'btn_back', accent: 'gold', variant: 'outline', size: 'lg', onclick: () => this.app.endVisit() }),
      ),
    );
  }

  onEnter({ reason = 'error_session' } = {}) {
    this.reason.dataset.i18n = reason;
    this.reason.textContent = this.tr.get(reason);
  }
}
