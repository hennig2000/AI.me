/**
 * A página do celular: digitar o código do totem, acompanhar a foto e baixá-la. Usa
 * os módulos do totem pela URL servida (/totem/js/), e não pelo caminho em disco.
 */

import { DEFAULT_LANGUAGE, LANGUAGES, Translator } from '../../totem/js/models/i18n.js';
import { STATE_POLL_INTERVAL } from '../../totem/js/settings.js';
import { applyTheme } from '../../totem/js/views/theme.js';
import { Gallery, READY } from './model.js';
import { offerRating } from './rating.js';
import * as view from './view.js';

applyTheme();
view.dressPoster();
// A guirlanda e a faixa de enxaimel são desenhadas na largura da tela, e por
// isso uma rotação precisa redesenhá-las; nada mais na página depende do tamanho.
window.addEventListener('resize', view.dressPoster);

/**
 * O idioma inicial: o da visita (`?lang=` no QR Code), o do celular ou o português.
 */
function initialLanguage() {
  const supported = (code) => LANGUAGES.some((language) => language.code === code);
  const asked = new URLSearchParams(location.search).get('lang');
  if (supported(asked)) return asked;
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = String(tag ?? '').slice(0, 2).toLowerCase();
    if (supported(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

const tr = new Translator(initialLanguage());
const gallery = new Gallery(location.pathname.split('/').filter(Boolean).pop());
const render = () => view.renderPhotos(gallery, tr, sharePhoto);

/**
 * Abre o menu de compartilhar com a foto (no iPhone, é por ele que ela vai ao app
 * Fotos). Desistir no menu não é erro.
 */
function sharePhoto(photo) {
  navigator.share({ files: [photo.file] }).catch(() => {});
}

// -- barra de idiomas -----------------------------------------------------------

view.buildLanguageBar(tr.code, (code) => {
  if (!tr.set(code)) return;
  tr.apply(document);
  view.markLanguage(code);
  render(); // o texto dinâmico (as plaquetas de estado) não é coberto por tr.apply()
});
tr.apply(document);

// -- entrada do código ----------------------------------------------------------------

view.onCodeSubmitted(async (code) => {
  try {
    await gallery.unlock(code);
    view.show('gallery');
    poll();
  } catch (error) {
    if (error.status === 410) {
      view.show('expired');
      return;
    }
    const message = { 409: 'phone_full', 429: 'phone_code_locked' }[error.status] ?? 'phone_code_wrong';
    view.showGateError(tr.get(message));
  }
});

// -- consulta periódica ------------------------------------------------------------------

let pollTimer = null;

async function poll() {
  pollTimer = null;
  try {
    await gallery.refresh();
  } catch {
    schedulePoll(); // uma falha passageira de rede não deve interromper a visita
    return;
  }
  render();

  for (const [photoId, photo] of gallery.photos) {
    if (photo.state === READY && !photo.objectUrl) {
      await gallery.fetchSouvenir(photoId);
      render();
    }
    if (photo.objectUrl) offerRating();
  }

  if (!gallery.allSettled()) schedulePoll();
}

function schedulePoll() {
  if (pollTimer === null) pollTimer = setTimeout(poll, STATE_POLL_INTERVAL * 1000);
}

// -- início --------------------------------------------------------------------

view.show(gallery.sessionId ? 'gate' : 'expired');
