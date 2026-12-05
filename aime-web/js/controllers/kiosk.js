/**
 * O que a página faz para agir como quiosque (sem toque longo, seleção, zoom nem tela
 * apagando); o bloqueio de verdade fica com o Android.
 */

/** Gestos que o visitante nunca deve disparar sobre o cartaz. */
export function hardenPage({ dev }) {
  document.documentElement.classList.toggle('is-dev', dev);
  const block = (event) => event.preventDefault();
  for (const type of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart']) {
    document.addEventListener(type, block, { passive: false });
  }
  // Zoom com dois dedos, para os navegadores que ignoram o pedido da meta viewport.
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1) event.preventDefault();
    },
    { passive: false },
  );
}

/** Indica se a página já roda em tela cheia (aplicativo de quiosque ou aplicativo instalado). */
export function inFullscreenShell() {
  return ['fullscreen', 'standalone'].some((mode) => matchMedia(`(display-mode: ${mode})`).matches);
}

/**
 * Pede tela cheia no primeiro toque (quando o dedo sobe), porque o navegador só a
 * concede dentro de um gesto do usuário.
 */
export function fullscreenOnFirstTouch({ dev }) {
  if (dev || inFullscreenShell()) return;
  const request = () => {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    }
  };
  for (const type of ['pointerdown', 'pointerup']) document.addEventListener(type, request, { capture: true });
}

/** Impede que a tela escureça enquanto a página está visível. */
export class ScreenWakeLock {
  #sentinel = null;

  constructor() {
    this.state = 'wakeLock' in navigator ? 'released' : 'unsupported';
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.acquire();
    });
  }

  async acquire() {
    if (this.state === 'unsupported' || this.#sentinel) return;
    try {
      this.#sentinel = await navigator.wakeLock.request('screen');
      this.state = 'held';
      this.#sentinel.addEventListener('release', () => {
        this.#sentinel = null;
        this.state = 'released';
      });
    } catch (error) {
      this.state = `refused (${error.name})`;
    }
  }
}
