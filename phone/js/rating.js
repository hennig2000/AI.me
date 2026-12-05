/**
 * A avaliação por estrelas, enviada pelo serviço ao Google Forms (POST /v1/ratings);
 * o agradecimento só aparece quando o serviço confirma o registro.
 */

const form = document.getElementById('rating');
const starsEl = document.getElementById('rating-stars');
const comment = document.getElementById('rating-comment');
const send = document.getElementById('rating-send');
const error = document.getElementById('rating-error');
const done = document.getElementById('rating-done');

let stars = 0;
let sent = false;

function paintStars() {
  for (const button of starsEl.children) {
    const value = Number(button.dataset.value);
    button.classList.toggle('on', value <= stars);
    button.setAttribute('aria-checked', String(value === stars));
  }
  send.disabled = stars === 0;
}

for (let value = 1; value <= 5; value++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('role', 'radio');
  button.textContent = '★';
  button.dataset.value = String(value);
  button.setAttribute('aria-label', `${value} / 5`);
  button.addEventListener('click', () => {
    stars = value;
    paintStars();
  });
  starsEl.append(button);
}
paintStars();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (stars === 0 || sent) return;
  send.disabled = true;
  error.hidden = true;
  try {
    const response = await fetch('/v1/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stars, comment: comment.value.trim() }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    sent = true;
    form.hidden = true;
    done.hidden = false;
  } catch {
    error.hidden = false;
    send.disabled = false;
  }
});

/** Mostra a avaliação, uma vez por página, quando há uma foto pronta para baixar. */
export function offerRating() {
  if (sent) return;
  form.hidden = false;
}
