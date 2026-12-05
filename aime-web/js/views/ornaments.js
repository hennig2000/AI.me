/**
 * Os ornamentos do cartaz (papel, cantos, bandeirolas, enxaimel, bandeiras e
 * xilogravuras), desenhados em SVG por código, sem arquivo de imagem.
 */

import { css } from './theme.js';

const TAU = Math.PI * 2;

/** Arredonda para duas casas decimais, para que a marcação fique curta. */
const n = (value) => Math.round(value * 100) / 100;

function svg(viewBox, body, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${extra} aria-hidden="true" focusable="false">${body}</svg>`;
}

function points(list) {
  return list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
}

// --------------------------------------------------------------------------
// Fundo
// --------------------------------------------------------------------------

/**
 * O papel envelhecido do cartaz: um pontilhado leve, com semente fixa para sair sempre
 * igual. A vinheta das bordas é uma sombra interna de CSS.
 */
export function paperGrain() {
  const [r, g, b] = [214, 191, 152].map((c) => n(c / 255));
  return svg(
    '0 0 100 100',
    `<filter id="paper-grain" x="0" y="0" width="100%" height="100%">
       <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="7"/>
       <feColorMatrix values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  3.2 0 0 0 -1.9"/>
     </filter>
     <rect width="100%" height="100%" filter="url(#paper-grain)" opacity="0.55"/>`,
    'preserveAspectRatio="none" class="paper-grain"',
  );
}

// --------------------------------------------------------------------------
// Fios, molduras e ornamentos de canto
// --------------------------------------------------------------------------

/** Uma pequena flor tipográfica, usada onde dois fios se encontram. */
export function rosette(color = css('ink'), petals = 8) {
  const radius = 9;
  let body = '';
  for (let i = 0; i < petals; i++) {
    const angle = (TAU * i) / petals;
    body += `<circle cx="${n(Math.cos(angle) * radius * 0.62)}" cy="${n(Math.sin(angle) * radius * 0.62)}" r="2.25"/>`;
  }
  body += '<circle r="3"/>';
  return svg('-10 -10 20 20', `<g fill="${color}">${body}</g>`);
}

/** Um traço em L e um ponto, para o canto superior esquerdo; o CSS espelha os demais cantos. */
export function cornerFlourish(color = css('ink')) {
  return svg(
    '0 0 30 30',
    `<g stroke="${color}" stroke-width="3" fill="none">
       <path d="M6 6H26M6 6V26"/>
     </g>
     <circle cx="13" cy="13" r="3" fill="${color}"/>`,
  );
}

/** Um florão horizontal: dois fios que se afinam e se encontram em um losango. */
export function scrollDivider(width = 320, color = css('ink')) {
  const half = width / 2;
  let body = '';
  for (const direction of [-1, 1]) {
    const start = direction * 14;
    const end = direction * half;
    body += `<line x1="${start}" y1="0" x2="${end}" y2="0" stroke-width="2"/>`;
    body += `<circle cx="${end}" cy="0" r="3" stroke="none"/>`;
    body += `<line x1="${start + direction * 8}" y1="-4" x2="${start + direction * 22}" y2="-4" stroke-width="1"/>`;
    body += `<line x1="${start + direction * 8}" y1="4" x2="${start + direction * 22}" y2="4" stroke-width="1"/>`;
  }
  body += `<polygon points="0,-7 8,0 0,7 -8,0" stroke="none"/>`;
  return svg(`${-half - 4} -10 ${width + 8} 20`, `<g stroke="${color}" fill="${color}">${body}</g>`);
}

// --------------------------------------------------------------------------
// Elementos de festa
// --------------------------------------------------------------------------

/**
 * Uma guirlanda de bandeirolas num cordão frouxo, estática de propósito: na tela de
 * atração, só o botão se mexe.
 */
export function bunting(width, height = 26, count = 13) {
  // O azul e o branco da Baviera, com vermelho a cada quatro; quatro cores em rodízio
  // lembrariam festa junina.
  const colors = ['blue', 'white', 'blue', 'red'].map((name) => css(name));
  const sag = 16;
  const cordY = (t) => sag * 4 * t * (1 - t) + Math.sin(t * 3) * 2;

  const cord = [];
  for (let i = 0; i <= 24; i++) cord.push([(width * i) / 24, cordY(i / 24)]);

  let body = `<polyline points="${points(cord)}" fill="none" stroke="${css('ink')}" stroke-width="2"/>`;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = width * t;
    const y = cordY(t);
    const tilt = Math.sin(i * 0.7) * 3;
    const half = (width / count) * 0.36;
    body += `<polygon points="${points([[x - half, y], [x + half, y], [x + tilt, y + height * 0.86]])}"
      fill="${colors[i % colors.length]}" stroke="${css('ink')}" stroke-width="1"/>`;
  }
  return svg(`0 0 ${n(width)} ${height + sag}`, body, 'preserveAspectRatio="none" overflow="visible"');
}

/**
 * Uma faixa de enxaimel (Fachwerk), o motivo que caracteriza a festa teuto-brasileira.
 */
export function halfTimber(width, height = 48, module = 74, beam = 7) {
  const wood = css('beam');
  const bays = Math.max(1, Math.round(width / module));
  const step = width / bays;
  const brace = Math.max(3, beam - 3);
  const mid = height / 2;

  let body = `<rect width="${n(width)}" height="${height}" fill="${css('paperDeep')}"/>`;
  body += `<g stroke="${wood}" stroke-linecap="butt">`;
  for (let i = 0; i < bays; i++) {
    const x0 = i * step;
    const x1 = (i + 1) * step;
    const cx = (x0 + x1) / 2;
    for (const y of [0, height]) {
      body += `<line x1="${n(x0 + beam / 2)}" y1="${y}" x2="${n(cx)}" y2="${mid}" stroke-width="${brace}"/>`;
      body += `<line x1="${n(x1 - beam / 2)}" y1="${y}" x2="${n(cx)}" y2="${mid}" stroke-width="${brace}"/>`;
    }
  }
  body += `<line x1="0" y1="${mid}" x2="${n(width)}" y2="${mid}" stroke-width="${brace + 1}"/>`;
  for (let i = 0; i <= bays; i++) {
    const x = Math.min(width - beam / 2, Math.max(beam / 2, i * step));
    body += `<line x1="${n(x)}" y1="0" x2="${n(x)}" y2="${height}" stroke-width="${beam}"/>`;
  }
  body += `<rect x="${beam / 2}" y="${beam / 2}" width="${n(width - beam)}" height="${height - beam}" fill="none" stroke-width="${beam}"/>`;
  body += '</g>';
  return svg(`0 0 ${n(width)} ${height}`, body, 'preserveAspectRatio="none"');
}

/**
 * Uma fita com as pontas dobradas, de 620 x 46 unidades de desenho. A folha de
 * estilos põe o título sobre ela, na parte central lisa.
 */
export function ribbonBanner(color = css('red'), shadow = css('redDark')) {
  const width = 620;
  const height = 46;
  const tail = 26;
  const fold = Math.floor(height / 3);
  const body = { left: tail, right: width - tail, top: 0, bottom: height };
  let markup = '';
  for (const side of [-1, 1]) {
    const anchor = side < 0 ? body.left : body.right;
    const end = side < 0 ? 0 : width;
    markup += `<polygon fill="${shadow}" points="${points([
      [anchor, body.top],
      [anchor - side * 6, body.top - fold / 2],
      [end, body.top - fold / 2],
      [end + side * 12, height / 2],
      [end, body.bottom + fold / 2],
      [anchor - side * 6, body.bottom + fold / 2],
      [anchor, body.bottom],
    ])}"/>`;
  }
  markup += `<rect x="${body.left}" y="0" width="${body.right - body.left}" height="${height}" fill="${color}" stroke="${css('ink')}" stroke-width="2"/>`;
  markup += `<g stroke="${shadow}" stroke-width="2">
    <line x1="${body.left + 1}" y1="5" x2="${body.right - 1}" y2="5"/>
    <line x1="${body.left + 1}" y1="${height - 5}" x2="${body.right - 1}" y2="${height - 5}"/></g>`;
  return svg(`-14 ${-fold / 2 - 1} ${width + 28} ${height + fold + 2}`, markup, 'preserveAspectRatio="none"');
}

/** Os vértices de uma estrela regular. */
function starPoints(cx, cy, outer, inner, count = 5, rotation = -Math.PI / 2) {
  const result = [];
  for (let i = 0; i < count * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = rotation + (Math.PI * i) / count;
    result.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  return result;
}

/**
 * Um Brezel (pretzel). As alças precisam se sobrepor; separadas, as formas parecem um rosto.
 */
export function pretzel(color = css('beam')) {
  const radius = 30;
  const stroke = 7.5;
  const rx = radius - stroke / 2;
  const ry = radius * 0.95 - stroke / 2;
  const at = (angle) => [Math.cos(angle) * rx, -Math.sin(angle) * ry];
  const [sx, sy] = at(Math.PI * 0.8);
  const [ex, ey] = at(Math.PI * 0.2);
  const loopRadius = radius * 0.42 - stroke / 2;
  const loopY = -radius * 0.28;
  const loopX = radius * 0.32;

  let body = `<path d="M${n(sx)} ${n(sy)} A${n(rx)} ${n(ry)} 0 1 0 ${n(ex)} ${n(ey)}"/>`;
  body += `<circle cx="${n(-loopX)}" cy="${n(loopY)}" r="${n(loopRadius)}"/>`;
  body += `<circle cx="${n(loopX)}" cy="${n(loopY)}" r="${n(loopRadius)}"/>`;
  for (const side of [-1, 1]) {
    body += `<line x1="${n(-side * loopX * 0.2)}" y1="${n(radius * 0.02)}" x2="${n(side * radius * 0.4)}" y2="${n(radius * 0.62)}"/>`;
  }
  return svg('-32 -32 64 64', `<g fill="none" stroke="${color}" stroke-width="${stroke}">${body}</g>`);
}

/** A silhueta de um Lebkuchenherz (coração de pão de mel). */
export function heart(color = css('red'), outline = css('ink')) {
  const curve = [];
  for (let i = 0; i < 48; i++) {
    const t = (TAU * i) / 48;
    curve.push([
      16 * Math.sin(t) ** 3,
      -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
    ]);
  }
  return svg(
    '-18 -18 36 36',
    `<polygon points="${points(curve)}" fill="${color}" stroke="${outline}" stroke-width="1.2"/>`,
  );
}

// --------------------------------------------------------------------------
// Bandeiras, 52 x 34
// --------------------------------------------------------------------------
// No tamanho da barra de idiomas, cada bandeira guarda só os traços pelos quais é reconhecida.

const W = 52;
const H = 34;

const FLAG_PAINTERS = {
  BR() {
    const ix = W * 0.09;
    const iy = H * 0.11;
    const radius = H * 0.27;
    let band = '';
    for (let dx = -radius; dx <= radius; dx += 1) {
      band += `${dx === -radius ? 'M' : 'L'}${n(W / 2 + dx)} ${n(H / 2 - 0.3 * radius + (dx * dx) / (radius * 3.4))}`;
    }
    return `<rect width="${W}" height="${H}" fill="#008142"/>
      <polygon points="${points([[W / 2, iy], [W - ix, H / 2], [W / 2, H - iy], [ix, H / 2]])}" fill="#fedd00"/>
      <clipPath id="flag-br-globe"><circle cx="${W / 2}" cy="${H / 2}" r="${n(radius)}"/></clipPath>
      <circle cx="${W / 2}" cy="${H / 2}" r="${n(radius)}" fill="#002776"/>
      <path d="${band}" stroke="#fff" stroke-width="2" fill="none" clip-path="url(#flag-br-globe)"/>`;
  },
  GB() {
    const diagonal = `M0 0L${W} ${H}M${W} 0L0 ${H}`;
    const cross = `M${W / 2} 0V${H}M0 ${H / 2}H${W}`;
    return `<rect width="${W}" height="${H}" fill="#012169"/>
      <path d="${diagonal}" stroke="#fff" stroke-width="${n(Math.max(5, H / 6))}"/>
      <path d="${diagonal}" stroke="#c8102e" stroke-width="${n(Math.max(2, H / 12))}"/>
      <path d="${cross}" stroke="#fff" stroke-width="${n(Math.max(9, H / 3))}"/>
      <path d="${cross}" stroke="#c8102e" stroke-width="${n(Math.max(5, H / 6))}"/>`;
  },
  DE() {
    const third = H / 3;
    return ['#000', '#dd0000', '#ffce00']
      .map((fill, i) => `<rect y="${n(i * third)}" width="${W}" height="${n(third + 0.5)}" fill="${fill}"/>`)
      .join('');
  },
  ES() {
    return `<rect width="${W}" height="${H}" fill="#c60b1e"/>
      <rect y="${H / 4}" width="${W}" height="${H / 2}" fill="#ffc400"/>`;
  },
  CN() {
    const big = H * 0.3;
    let stars = `<polygon points="${points(starPoints(W * 0.2, H * 0.3, big, big * 0.42))}"/>`;
    const small = Math.max(2.4, H * 0.1);
    for (const [fx, fy] of [[0.4, 0.12], [0.5, 0.26], [0.5, 0.44], [0.4, 0.58]]) {
      stars += `<polygon points="${points(starPoints(W * fx, H * fy, small, small * 0.42))}"/>`;
    }
    return `<rect width="${W}" height="${H}" fill="#de2910"/><g fill="#ffde00">${stars}</g>`;
  },
};

/** Uma bandeira nacional com um contorno fino em tinta. */
export function flag(code) {
  const painter = FLAG_PAINTERS[code];
  const body = painter ? painter() : `<rect width="${W}" height="${H}" fill="${css('paperShade')}"/>`;
  return svg(
    `0 0 ${W} ${H}`,
    `${body}<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="${css('ink')}" stroke-width="2"/>`,
  );
}

// --------------------------------------------------------------------------
// Pontos turísticos em xilogravura, para os cartões de cenário
// --------------------------------------------------------------------------

/** A xilogravura de cada ponto turístico oferecido, pela `illustration` do seu cenário. */
const LANDMARKS = {
  cityhall: cityhallBody,
};

/**
 * A silhueta do ponto em xilogravura, para o cartão de escolha: uma sugestão, e não um
 * retrato. Um ponto novo precisa ser desenhado aqui.
 */
export function landmark(kind) {
  const w = 296;
  const h = 116;
  const draw = LANDMARKS[kind];
  const body = draw ? draw(w, h, css('ink'), css('paper')) : '';
  return svg(`0 0 ${w} ${h}`, body, 'preserveAspectRatio="xMidYMax meet"');
}

/**
 * A Prefeitura como na ilustração de fundo: a fachada em perspectiva, com arcada,
 * janelas e enxaimel, e a empena sob o telhado escuro, à direita.
 */
function cityhallBody(w, h, ink, paper) {
  const base = h - 12;
  const far = w * 0.09;          // a ponta da fachada longa, ao fundo
  const near = w * 0.70;         // a quina, onde começa a empena
  const gableEnd = w * 0.885;    // o fim da empena
  const eavesNear = h * 0.43;    // o beiral na quina
  const eavesFar = h * 0.52;     // o beiral ao fundo, mais baixo pela perspectiva
  const apexX = (near + gableEnd) / 2;
  const apexY = h * 0.07;
  const ridgeFar = [far + (gableEnd - near) * 0.38, h * 0.23];

  // Um ponto da fachada longa: s vai do fundo (0) à quina (1); t, do beiral (0) ao chão (1).
  const at = (s, t) => {
    const top = eavesFar + s * (eavesNear - eavesFar);
    return [far + s * (near - far), top + t * (base - top)];
  };
  const quad = (s0, s1, t0, t1) => points([at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]);
  const line = ([x1, y1], [x2, y2], width, extra = '') =>
    `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${ink}" stroke-width="${width}"${extra}/>`;

  const floors = [0.06, 0.30, 0.54];   // o alto de cada andar
  const balcony = [0.25, 0.49, 0.73];  // a varanda que fecha cada andar
  const arcadeTop = 0.76;              // o alto dos arcos do térreo
  const bays = 9;
  let body = '';

  // O telhado: o plano escuro da fachada longa, do beiral à cumeeira, com as
  // fiadas de telhas paralelas ao beiral.
  const eaveFar = [far - 8, eavesFar + 1];
  const eaveNear = [near - 6, eavesNear + 1];
  body += `<polygon points="${points([eaveFar, ridgeFar, [apexX, apexY], eaveNear])}" fill="${ink}" fill-opacity="0.85" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const f of [0.3, 0.55, 0.8]) {
    const a = [eaveFar[0] + f * (ridgeFar[0] - eaveFar[0]), eaveFar[1] + f * (ridgeFar[1] - eaveFar[1])];
    const b = [eaveNear[0] + f * (apexX - eaveNear[0]), eaveNear[1] + f * (apexY - eaveNear[1])];
    body += line(a, b, 1, ` stroke-opacity="0.5" style="stroke:${paper}"`);
  }

  // A fachada longa: em cada andar, as janelas, a cruz do enxaimel entre elas
  // e a varanda corrida, com o corrimão e os balaústres.
  body += `<polygon points="${quad(0, 1, 0, 1)}" fill="${paper}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (let f = 0; f < floors.length; f++) {
    for (let k = 0; k < bays; k++) {
      body += `<polygon points="${quad((k + 0.22) / bays, (k + 0.78) / bays, floors[f] + 0.03, balcony[f] - 0.07)}" fill="${ink}" fill-opacity="0.35"/>`;
      if (k < bays - 1) {
        const s0 = (k + 0.82) / bays;
        const s1 = (k + 1.18) / bays;
        body += line(at(s0, floors[f]), at(s1, balcony[f] - 0.06), 1.2);
        body += line(at(s1, floors[f]), at(s0, balcony[f] - 0.06), 1.2);
      }
    }
    body += line(at(0, balcony[f] - 0.05), at(1, balcony[f] - 0.05), 1.5);
    body += line(at(0, balcony[f]), at(1, balcony[f]), 2);
    for (let i = 1; i < 36; i++) body += line(at(i / 36, balcony[f] - 0.05), at(i / 36, balcony[f]), 0.8);
  }

  // A arcada do térreo, um arco escuro por vão.
  for (let k = 0; k < bays; k++) {
    const s0 = (k + 0.18) / bays;
    const s1 = (k + 0.82) / bays;
    const [x0, ground0] = at(s0, 1);
    const [x1, ground1] = at(s1, 1);
    const [, spring0] = at(s0, 0.86);
    const [, spring1] = at(s1, 0.86);
    const [xm, crown] = at((s0 + s1) / 2, arcadeTop);
    const control = 2 * crown - (spring0 + spring1) / 2;
    body += `<path d="M${n(x0)} ${n(ground0)}L${n(x0)} ${n(spring0)}Q${n(xm)} ${n(control)} ${n(x1)} ${n(spring1)}L${n(x1)} ${n(ground1)}Z" fill="${ink}" fill-opacity="0.7"/>`;
  }

  // A empena: a parede, o triângulo com o seu enxaimel e as mesmas varandas.
  const gw = gableEnd - near;
  const gy = (t) => eavesNear + t * (base - eavesNear);
  body += `<rect x="${n(near)}" y="${n(eavesNear)}" width="${n(gw)}" height="${n(base - eavesNear)}" fill="${paper}" stroke="${ink}" stroke-width="2.5"/>`;
  body += `<polygon points="${points([[near, eavesNear], [apexX, apexY + 3], [gableEnd, eavesNear]])}" fill="${paper}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const collarY = apexY + (eavesNear - apexY) * 0.55;
  const collarHalf = (gw / 2) * 0.55;
  body += line([apexX - collarHalf, collarY], [apexX + collarHalf, collarY], 1.5);
  body += line([apexX, apexY + 4], [apexX, eavesNear], 1.5);
  body += line([apexX - collarHalf, eavesNear], [apexX, collarY], 1.2);
  body += line([apexX + collarHalf, eavesNear], [apexX, collarY], 1.2);
  for (let f = 0; f < floors.length; f++) {
    for (let k = 0; k < 3; k++) {
      const x0 = near + (gw * (k + 0.22)) / 3;
      const x1 = near + (gw * (k + 0.78)) / 3;
      const y0 = gy(floors[f] + 0.03);
      body += `<rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(gy(balcony[f] - 0.07) - y0)}" fill="${ink}" fill-opacity="0.35"/>`;
    }
    body += line([near - 3, gy(balcony[f] - 0.05)], [gableEnd + 3, gy(balcony[f] - 0.05)], 1.5);
    body += line([near - 3, gy(balcony[f])], [gableEnd + 3, gy(balcony[f])], 2);
    for (let i = 1; i < 12; i++) {
      const x = near + (gw * i) / 12;
      body += line([x, gy(balcony[f] - 0.05)], [x, gy(balcony[f])], 0.8);
    }
  }
  for (let k = 0; k < 2; k++) {
    const x0 = near + (gw * (k + 0.2)) / 2;
    const x1 = near + (gw * (k + 0.8)) / 2;
    const r = (x1 - x0) / 2;
    const spring = gy(arcadeTop) + r;
    body += `<path d="M${n(x0)} ${n(base)}L${n(x0)} ${n(spring)}A${n(r)} ${n(r)} 0 0 1 ${n(x1)} ${n(spring)}L${n(x1)} ${n(base)}Z" fill="${ink}" fill-opacity="0.7"/>`;
  }

  // As beiradas do telhado sobre a empena e a chaminé na cumeeira.
  body += `<path d="M${n(near - 8)} ${n(eavesNear + 3)}L${n(apexX)} ${n(apexY)}L${n(gableEnd + 8)} ${n(eavesNear + 3)}" fill="none" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
  const chimneyX = apexX - gw * 0.35;
  const ridgeY = apexY + ((apexX - chimneyX) * (ridgeFar[1] - apexY)) / (apexX - ridgeFar[0]);
  body += `<rect x="${n(chimneyX - 4)}" y="${n(ridgeY - 9)}" width="8" height="10" fill="${ink}"/>`;

  body += `<line x1="6" y1="${base}" x2="${w - 6}" y2="${base}" stroke="${ink}" stroke-width="4"/>`;
  return body;
}

// --------------------------------------------------------------------------
// Os três passos da tela de atração, 160 x 120
// --------------------------------------------------------------------------
// Para quem passa entender a visita sem ler. As peças que se mexem têm classes próprias,
// animadas pela folha de estilos.

const STEP_VIEW = '0 0 160 120';

/** Uma faísca de quatro pontas: o sinal da inteligência artificial. */
function sparkle(cx, cy, r) {
  return `<path class="step-art__sparkle" d="M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} `
    + `Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z" fill="${css('gold')}" stroke="${css('ink')}" stroke-width="1.5" stroke-linejoin="round"/>`;
}

/** Passo 1: a tela do totem com dois cartões, e um dedo que toca o da direita. */
export function stepChoose() {
  const ink = css('ink');
  const skin = css('goldPale');
  let body = `<rect x="12" y="8" width="136" height="88" rx="10" fill="${css('paperDeep')}" stroke="${ink}" stroke-width="3"/>`;
  // O cartão da esquerda: a Prefeitura, uma casa de telhado vermelho.
  body += `<rect x="24" y="20" width="52" height="62" rx="4" fill="${css('white')}" stroke="${ink}" stroke-width="2.5"/>`;
  body += `<rect x="35" y="50" width="30" height="22" fill="${skin}" stroke="${ink}" stroke-width="2"/>`;
  body += `<polygon points="31,51 50,35 69,51" fill="${css('red')}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`;
  body += `<rect x="46" y="60" width="8" height="12" fill="${ink}"/>`;
  // O da direita, escolhido: o Castelinho, com as três torres.
  body += `<rect x="84" y="20" width="52" height="62" rx="4" fill="${css('white')}" stroke="${css('gold')}" stroke-width="4"/>`;
  body += `<rect x="97" y="52" width="26" height="20" fill="${css('white')}" stroke="${ink}" stroke-width="2"/>`;
  body += `<g fill="${css('beam')}" stroke="${ink}" stroke-width="2" stroke-linejoin="round">`
    + '<polygon points="90,58 95,40 100,58"/><polygon points="120,58 125,40 130,58"/>'
    + '<polygon points="95,53 110,30 125,53"/></g>';
  body += `<circle cx="110" cy="61" r="3.2" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
  // A mão aponta para cima, com a ponta do dedo na origem, e é inclinada até o cartão.
  body += `<g transform="translate(121 72) rotate(-18) scale(1.25)"><g class="step-art__hand">`
    + `<g class="step-art__ripple" fill="none" stroke="${css('goldDeep')}" stroke-width="2.5" stroke-linecap="round">`
    + '<path d="M-9 -6 A11 11 0 0 1 9 -6"/><path d="M-15 -11 A18 18 0 0 1 15 -11"/></g>'
    + `<g fill="${skin}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round">`
    + `<rect x="-5" y="44" width="30" height="16" fill="${css('red')}"/>`
    + '<rect x="-8" y="20" width="32" height="28" rx="9"/>'
    + '<rect x="-6" y="0" width="12" height="32" rx="6"/>'
    + '<rect x="-13" y="28" width="15" height="9" rx="4.5"/></g>'
    + `<g stroke="${ink}" stroke-width="2" stroke-linecap="round"><line x1="10" y1="30" x2="20" y2="30"/>`
    + '<line x1="10" y1="38" x2="20" y2="38"/></g></g></g>';
  return svg(STEP_VIEW, body);
}

/** Passo 2: alguém sorrindo dentro do visor, com a contagem ao lado. */
export function stepPose() {
  const ink = css('ink');
  const skin = css('goldPale');
  let body = `<path d="M14 30 V12 H32 M128 12 H146 V30 M146 90 V108 H128 M32 108 H14 V90" fill="none" stroke="${ink}" `
    + 'stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
  body += `<path d="M38 108 C38 86 54 79 80 79 C106 79 122 86 122 108 Z" fill="${css('blue')}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  body += `<rect x="73" y="66" width="14" height="15" fill="${skin}" stroke="${ink}" stroke-width="2.5"/>`;
  body += `<polygon points="70,80 80,90 90,80" fill="${skin}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`;
  body += `<circle cx="80" cy="50" r="20" fill="${skin}" stroke="${ink}" stroke-width="3"/>`;
  body += `<path d="M60 49 C58 33 69 28 80 28 C93 28 102 34 100 49 C95 40 87 38 80 38 C72 38 65 42 60 49 Z" `
    + `fill="${css('beam')}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  body += `<g fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round">`
    + '<path d="M69 51 Q72.5 47.5 76 51"/><path d="M84 51 Q87.5 47.5 91 51"/></g>';
  body += `<path d="M71 58 Q80 68 89 58 Z" fill="${css('red')}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`;
  body += `<g fill="${css('redLight')}" opacity="0.45"><circle cx="66" cy="58" r="3.5"/><circle cx="94" cy="58" r="3.5"/></g>`;
  body += `<g class="step-art__count"><circle cx="130" cy="36" r="13" fill="${css('red')}" stroke="${ink}" stroke-width="2.5"/>`
    + `<text x="130" y="42" text-anchor="middle" font-family="DejaVu Serif, Noto Serif, Georgia, serif" font-weight="700" `
    + `font-size="17" fill="${css('paper')}">3</text></g>`;
  return svg(STEP_VIEW, body);
}

/** Passo 3: o celular com o cartão-postal pronto, entre as faíscas da IA. */
export function stepSouvenir() {
  const ink = css('ink');
  let body = `<rect x="52" y="4" width="56" height="112" rx="10" fill="${ink}"/>`;
  body += `<rect x="57" y="14" width="46" height="92" rx="3" fill="${css('paper')}"/>`;
  body += `<rect x="73" y="8" width="14" height="2.5" rx="1.25" fill="${css('inkSoft')}"/>`;
  // O cartão-postal: a ilustração, com a pessoa e o Castelinho, e as linhas da moldura.
  body += `<rect x="61" y="22" width="38" height="56" fill="${css('white')}" stroke="${css('goldDeep')}" stroke-width="2.5"/>`;
  body += `<rect x="64" y="25" width="32" height="32" fill="${css('blueLight')}"/>`;
  body += `<polygon points="76,57 85,33 94,57" fill="${css('beam')}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
  body += `<path d="M64 57 C64 51 67 49 72 49 C77 49 80 51 80 57 Z" fill="${css('red')}" stroke="${ink}" stroke-width="1.5"/>`;
  body += `<circle cx="72" cy="44" r="5.5" fill="${css('goldPale')}" stroke="${ink}" stroke-width="1.5"/>`;
  body += `<line x1="70" y1="65" x2="90" y2="65" stroke="${css('red')}" stroke-width="2.5" stroke-linecap="round"/>`;
  body += `<line x1="67" y1="71" x2="93" y2="71" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
  // O botão de salvar, embaixo do cartão.
  body += `<rect x="66" y="86" width="28" height="11" rx="5.5" fill="${css('red')}" stroke="${ink}" stroke-width="1.5"/>`;
  body += sparkle(32, 30, 12) + sparkle(130, 48, 10) + sparkle(36, 86, 8) + sparkle(127, 96, 6) + sparkle(122, 16, 5);
  return svg(STEP_VIEW, body);
}

/** A seta tracejada que leva de um passo ao seguinte. */
export function stepArrow() {
  const ink = css('inkSoft');
  return svg(
    '0 0 48 28',
    `<path d="M4 20 Q22 4 38 14" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 7"/>`
    + `<polygon points="44,18 34,20 38,10" fill="${ink}"/>`,
  );
}

// --------------------------------------------------------------------------
// Os três pontos do aviso de privacidade, 48 x 48
// --------------------------------------------------------------------------
// Um selo redondo por ponto, no traço dos passos da tela de atração, para que
// cada frase do aviso seja reconhecida antes de ser lida.

const NOTICE_VIEW = '0 0 48 48';

function noticeSeal(fill, body) {
  return svg(NOTICE_VIEW, `<circle cx="24" cy="24" r="21" fill="${fill}" stroke="${css('ink')}" stroke-width="2.5"/>${body}`);
}

/** A foto vai à IA: um retrato com uma faísca no canto. */
export function noticeSend() {
  const ink = css('ink');
  let body = `<rect x="11" y="14" width="22" height="20" rx="2" fill="${css('white')}" stroke="${ink}" stroke-width="2"/>`;
  body += `<circle cx="22" cy="21" r="3.6" fill="${css('goldPale')}" stroke="${ink}" stroke-width="1.5"/>`;
  body += `<path d="M15 34 C15 28 18 26.5 22 26.5 C26 26.5 29 28 29 34 Z" fill="${css('red')}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
  body += `<path d="M34 9 Q34 15 40 15 Q34 15 34 21 Q34 15 28 15 Q34 15 34 9 Z" fill="${css('gold')}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>`;
  return noticeSeal(css('blueLight'), body);
}

/** O souvenir fica com o visitante: o celular com o cartão-postal e um coração. */
export function noticeKeep() {
  const ink = css('ink');
  let body = `<rect x="15" y="8" width="18" height="32" rx="3.5" fill="${ink}"/>`;
  body += `<rect x="17.5" y="12" width="13" height="23" rx="1" fill="${css('paper')}"/>`;
  body += `<rect x="19" y="14" width="10" height="13" fill="${css('white')}" stroke="${css('goldDeep')}" stroke-width="1.2"/>`;
  body += `<rect x="20.2" y="15.2" width="7.6" height="7" fill="${css('blueLight')}"/>`;
  body += `<line x1="20.5" y1="31" x2="27.5" y2="31" stroke="${css('red')}" stroke-width="1.6" stroke-linecap="round"/>`;
  body += `<path d="M36 16.5 C36 14 39.5 13.5 40 16 C40.5 13.5 44 14 44 16.5 C44 19 40 21.5 40 22.5 C40 21.5 36 19 36 16.5 Z" `
    + `fill="${css('red')}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>`;
  return noticeSeal(css('goldPale'), body);
}

/** Sem cadastro: uma ficha riscada. */
export function noticeNoData() {
  const ink = css('ink');
  let body = `<rect x="12" y="15" width="24" height="18" rx="2" fill="${css('white')}" stroke="${ink}" stroke-width="2"/>`;
  body += `<circle cx="18.5" cy="22" r="2.6" fill="${css('inkSoft')}"/>`;
  body += `<g stroke="${css('inkSoft')}" stroke-width="2" stroke-linecap="round"><line x1="24" y1="21" x2="32" y2="21"/>`
    + '<line x1="24" y1="26" x2="30" y2="26"/><line x1="15" y1="29" x2="21" y2="29"/></g>';
  body += `<line x1="11" y1="37" x2="37" y2="11" stroke="${css('red')}" stroke-width="3.2" stroke-linecap="round"/>`;
  return noticeSeal(css('paperDeep'), body);
}
