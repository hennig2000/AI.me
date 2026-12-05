/**
 * Configuração do totem: todo valor ajustável fica aqui, e as opções de execução vêm
 * da query string da página.
 */

// --------------------------------------------------------------------------
// Identidade
// --------------------------------------------------------------------------

/**
 * O nome que o visitante vê no totem, no celular e no souvenir, com o "AI" à vista.
 */
export const APP_NAME = 'AI.me';
export const SITE_NAME = 'Blumenau';
export const VERSION = '2.0.0';

// --------------------------------------------------------------------------
// Tempos, em segundos
// --------------------------------------------------------------------------

export const COUNTDOWN_SECONDS = 5;
export const FLASH_SECONDS = 0.45;

/** Volta à tela de repouso depois deste tempo sem interação */
export const IDLE_TIMEOUT = 60;

/**
 * A tela final volta sozinha ao repouso neste tempo. Toques não o prolongam, para o
 * QR Code de uma visita não ficar preso na tela para a pessoa seguinte.
 */
export const FINISH_TIMEOUT = 180;

/**
 * Depois que um celular entra na sessão, o relógio da tela final recomeça com
 * este tempo. Cada novo celular (foto em grupo) o recomeça de novo.
 */
export const FINISH_AFTER_PHONE = 60;

/** Intervalo com que o totem pergunta à API o estado das fotos da sessão. */
export const STATE_POLL_INTERVAL = 2;

/**
 * Fotos por sessão: uma só, a aceita na revisão. Igual a prototipo/api/models/sessions.py.
 */
export const MAX_PHOTOS_PER_SESSION = 1;

/**
 * O tempo de geração medido no Gemini, que guia o desenho de progresso; se a geração
 * demorar mais, o desenho para pouco antes do fim.
 */
export const EXPECTED_GENERATION = 13;

// --------------------------------------------------------------------------
// Música
// --------------------------------------------------------------------------

/** Andamento da polca da visita, em semínimas por minuto (views/music.js). */
export const MUSIC_TEMPO = 112;

/** Volume da música, de 0 a 1: fundo, e não atração; o visitante precisa ouvir quem o acompanha. */
export const MUSIC_VOLUME = 0.3;

// --------------------------------------------------------------------------
// Câmera
// --------------------------------------------------------------------------

/** O que se pede à câmera. O navegador responde com o modo mais próximo. */
export const CAMERA_REQUEST = Object.freeze({ width: 1280, height: 960, frameRate: 30 });

/** Proporção da pré-visualização e da fotografia; as duas têm o mesmo recorte. */
export const CAPTURE_ASPECT = 4 / 3;

/** Largura do JPEG enviado à API, quando a câmera entrega pelo menos isso. */
export const CAPTURE_MAX_WIDTH = 1280;

export const CAPTURE_JPEG_QUALITY = 0.88;

/** Espelha a pré-visualização da câmera frontal, para que o visitante se veja como em um espelho. */
export const MIRROR_PREVIEW = true;

/**
 * A luz de tela, no lugar do flash: o totem clareia no fim da contagem para iluminar
 * os rostos. No automático, acende com o brilho da prévia abaixo deste valor (0 a 255).
 */
export const SCREEN_LIGHT_BELOW = 80;
export const SCREEN_LIGHT_SECONDS = 2;

/**
 * O clareamento da foto escura antes do envio (models/camera.js): uma curva de gama
 * levanta os tons escuros sem estourar os claros nem virar granulado.
 */
export const CAPTURE_LIFT_BELOW = 90;
export const CAPTURE_LIFT_TARGET = 115;
export const CAPTURE_LIFT_MIN_GAMMA = 0.5;

/**
 * Quanto tempo a câmera fica aberta depois que uma tela deixa de pedi-la, para não
 * reabri-la a cada troca de tela.
 */
export const CAMERA_GRACE = 6;

// --------------------------------------------------------------------------
// API
// --------------------------------------------------------------------------

/** Segundos até uma chamada à API ser abandonada. */
export const API_TIMEOUT = 90;

/** Segundos de espera antes de cada nova tentativa de um envio que falhou. */
export const UPLOAD_RETRY_DELAYS = Object.freeze([1, 3]);

// --------------------------------------------------------------------------
// Cenários oferecidos na tela de escolha
// --------------------------------------------------------------------------

/**
 * Os pontos da tela de escolha. `key` vai à API como `point` e precisa existir em
 * prototipo/api/models/points.py; `preview` é a prévia do fundo, em img/.
 */
export const SCENES = Object.freeze([
  Object.freeze({
    key: 'prefeitura', nameKey: 'scene_prefeitura_name',
    illustration: 'cityhall', preview: 'img/prefeitura.jpg', palette: 'red',
  }),
  Object.freeze({
    key: 'rua_xv', nameKey: 'scene_rua_xv_name',
    preview: 'img/rua_xv.jpg', palette: 'red',
  }),
]);

// --------------------------------------------------------------------------
// Aviso de privacidade (LGPD)
// --------------------------------------------------------------------------

/**
 * A versão do aviso aceito, guardada com a visita como prova do consentimento (LGPD,
 * art. 8º, § 2º). Mudou o texto do aviso em models/i18n.js, mude a versão.
 */
export const CONSENT_VERSION = 'v5';

/** Quem responde pelas fotos, como o aviso o apresenta (LGPD, art. 9º, III). */
export const PRIVACY_CONTROLLER = 'Pedro Hennig, AI.me';

/**
 * Horas até o servidor apagar o souvenir, como o aviso as anuncia. É o mesmo
 * valor de RETENTION_HOURS em prototipo/api/settings.py.
 */
export const RETENTION_HOURS = 24;

// --------------------------------------------------------------------------
// Opções de execução
// --------------------------------------------------------------------------

/**
 * Define as opções desta execução a partir da query string.
 *
 * | parâmetro        | significado                                             |
 * |------------------|---------------------------------------------------------|
 * | `dev`            | desenvolvimento: ponteiro visível, sem pedir tela cheia |
 * | `offline`        | força o substituto embutido na página, sem API real     |
 * | `api`            | endereço base da API; o padrão é esta mesma origem      |
 * | `kiosk`          | identificador deste quiosque, enviado como `X-Kiosk-Id` |
 * | `token`          | token do aparelho, enviado como `Authorization: Bearer` |
 * | `camera`         | `auto`, `user`, `environment` ou `synthetic`            |
 * | `lang`           | idioma em que o totem fica entre um visitante e outro   |
 * | `offline_delay`  | segundos que o substituto offline leva por foto         |
 * | `music`          | `0` desliga a música, a contagem e o clique             |
 * | `light`          | luz de tela: `1` sempre, `0` nunca; sem ele, automática |
 */
export function resolveOptions(search = globalThis.location?.search ?? '') {
  const params = new URLSearchParams(search);
  const flag = (name) => params.has(name) && params.get(name) !== '0';
  const dev = flag('dev');
  const delay = Number.parseFloat(params.get('offline_delay') ?? '');

  // O substituto offline só é usado quando pedido, porque os QR Codes dele apontam
  // para um domínio que não existe (aime.example).
  const offline = flag('offline');
  const explicitApi = params.get('api');
  const sameOriginApi = typeof location !== 'undefined' && location.protocol?.startsWith('http') ? location.origin : '';

  return Object.freeze({
    dev,
    offline,
    api: offline ? '' : (explicitApi ?? sameOriginApi).replace(/\/+$/, ''),
    kioskId: params.get('kiosk') || 'blumenau-01',
    token: params.get('token') ?? '',
    camera: params.get('camera') || 'auto',
    language: params.get('lang') || 'pt',
    offlineDelay: Number.isFinite(delay) && delay >= 0 ? delay : 13,
    music: params.get('music') !== '0',
    light: params.get('light') === '1' ? 'on' : params.get('light') === '0' ? 'off' : 'auto',
  });
}
