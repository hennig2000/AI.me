/**
 * O que a página do celular mostra: o código, a galeria, a sessão expirada e os idiomas.
 */

import { LANGUAGES } from '../../totem/js/models/i18n.js';
import { bunting, halfTimber, heart, paperGrain, pretzel } from '../../totem/js/views/ornaments.js';
import { FAILED, PROCESSING, READY } from './model.js';

// -- a decoração de cartaz, desenhada com os próprios ornamentos do totem --------------

function paint(id, markup) {
  const host = document.getElementById(id);
  if (host) host.innerHTML = markup;
}

export function dressPoster() {
  const width = Math.max(320, Math.min(window.innerWidth, 900));
  paint('grain', paperGrain());
  paint('bunting', bunting(width, 34, Math.max(7, Math.round(width / 52))));
  paint('timber', halfTimber(width, 44, 74, 7));
  paint('pretzel', pretzel());
  paint('heart', heart());
}

// -- seções -------------------------------------------------------------------

const screens = {
  gate: document.getElementById('gate'),
  gallery: document.getElementById('gallery'),
  expired: document.getElementById('expired'),
};

export function show(name) {
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
}

// -- barra de idiomas -----------------------------------------------------------

const langsEl = document.getElementById('langs');

/** Um botão por idioma; `onChoose` recebe o código do idioma tocado. */
export function buildLanguageBar(current, onChoose) {
  for (const language of LANGUAGES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = language.short;
    button.dataset.code = language.code;
    button.addEventListener('click', () => onChoose(language.code));
    langsEl.append(button);
  }
  markLanguage(current);
}

export function markLanguage(code) {
  for (const button of langsEl.children) button.setAttribute('aria-pressed', String(button.dataset.code === code));
}

// -- entrada do código ----------------------------------------------------------------

const gateError = document.getElementById('gate-error');

/** `onCode` recebe o que o visitante digitou, a cada envio do formulário. */
export function onCodeSubmitted(onCode) {
  document.getElementById('gate-form').addEventListener('submit', (event) => {
    event.preventDefault();
    gateError.hidden = true;
    onCode(document.getElementById('code-input').value);
  });
}

export function showGateError(text) {
  gateError.textContent = text;
  gateError.hidden = false;
}

// -- a galeria ------------------------------------------------------------------

/** Se o celular sabe compartilhar este arquivo (Web Share com arquivos). */
function canShare(file) {
  try {
    return Boolean(file && navigator.canShare?.({ files: [file] }));
  } catch {
    return false;
  }
}

/** `onShare` recebe a foto cujo botão Salvar ou compartilhar foi tocado. */
export function renderPhotos(gallery, tr, onShare) {
  const title = document.getElementById('gallery-title');
  title.textContent = gallery.allSettled() ? tr.get('phone_title') : tr.get('phone_waiting_title');
  title.dataset.i18n = gallery.allSettled() ? 'phone_title' : 'phone_waiting_title';

  const container = document.getElementById('photos');
  container.textContent = '';
  for (const photo of gallery.photos.values()) {
    const card = document.createElement('div');
    card.className = 'photo-card';

    if (photo.state === READY && photo.objectUrl) {
      const img = document.createElement('img');
      img.src = photo.objectUrl;
      img.alt = tr.get('status_ready');
      card.append(img);
      const link = document.createElement('a');
      link.className = 'download';
      link.href = photo.objectUrl;
      link.download = 'aime-blumenau.png';
      link.textContent = tr.get('phone_download');
      card.append(link);
      if (canShare(photo.file)) {
        const share = document.createElement('button');
        share.type = 'button';
        share.className = 'share';
        share.textContent = tr.get('phone_share');
        share.addEventListener('click', () => onShare(photo));
        card.append(share);
      }
    } else if (photo.state === PROCESSING) {
      const pill = document.createElement('div');
      pill.className = 'pill processing';
      const spark = document.createElement('span');
      spark.className = 'spark';
      pill.append(spark, document.createTextNode(tr.get('status_processing')));
      card.append(pill);
    } else {
      const pill = document.createElement('div');
      pill.className = `pill ${photo.state}`;
      // A mesma mensagem de erro da tela de falha do totem.
      pill.textContent = tr.get(photo.state === FAILED ? 'error_generation' : 'status_processing');
      card.append(pill);
    }
    container.append(card);
  }
}
