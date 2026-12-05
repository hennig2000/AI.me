/**
 * Ponto de entrada do totem, em MVC. As opções da URL (`?dev`, `?camera=synthetic`,
 * `?api=`...) estão em settings.resolveOptions.
 */

import { TotemApp } from './controllers/app.js';
import { resolveOptions } from './settings.js';

const options = resolveOptions(location.search);
const app = new TotemApp(options, document.body);

console.info(
  `aime: api=${app.session.client.describe()} camera=${options.camera} ` +
  `language=${options.language} ${options.dev ? 'dev' : 'kiosk'}`,
);

if (options.offline) {
  // Chamativo de propósito: neste modo, o QR Code aponta para aime.example, um
  // domínio que não existe, e o celular do visitante não chegaria a lugar nenhum.
  console.warn('aime: MODO OFFLINE (?offline) — o QR Code não leva a lugar nenhum. Tire ?offline da URL para usar a API de verdade.');
}
