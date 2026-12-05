/**
 * Classe base das telas: uma `<section>` construída uma vez e mostrada ou escondida. Só
 * a tela com algo em movimento define `animated` e recebe chamadas de frame().
 */

import { el } from '../widgets.js';

export class Screen {
  constructor(app, { name, ground = 'plain' }) {
    this.app = app;
    this.tr = app.tr;
    this.name = name;
    /** `festival` para a tela de atração, `plain` para as telas de trabalho. */
    this.ground = ground;
    /** Verdadeiro enquanto :meth:`frame` deve ser chamado a cada quadro de animação. */
    this.animated = false;
    this.element = el('section', { class: `screen screen--${name}`, hidden: true, 'data-screen': name });
  }

  /** Cria o DOM da tela. Chamado uma vez pela aplicação. */
  build() {}

  /** Chamado toda vez que a tela fica visível. */
  onEnter() {}

  /** Chamado quando se sai da tela, inclusive no retorno ao repouso. */
  onExit() {}

  /** Chamado depois da troca de idioma, para o texto que o data-i18n não cobre. */
  localize() {}

  /** Chamado quando a sessão muda, enquanto esta tela está visível. */
  sessionChanged() {}

  /** Chamado a cada quadro de animação enquanto `animated` for verdadeiro. */
  frame() {}

  // -- auxiliares compartilhados por várias telas ----------------------------

  heading(key, className = 'title') {
    return el('h2', { class: className, dataset: { i18n: key } });
  }

  caption(key, className = 'caption') {
    return el('p', { class: className, dataset: { i18n: key } });
  }
}
