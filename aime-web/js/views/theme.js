/**
 * As cores do cartaz, publicadas como variáveis CSS por applyTheme para a folha de
 * estilos e os desenhos usarem as mesmas; o souvenir (souvenir.py) repete os valores.
 */

// --------------------------------------------------------------------------
// Paleta
// --------------------------------------------------------------------------
// Papel envelhecido, tinta de impressão, vermelho, dourado e o marrom das vigas do enxaimel.

export const PALETTE = Object.freeze({
  paper: [244, 231, 206],
  paperDeep: [233, 214, 179],
  paperShade: [214, 191, 152],

  ink: [38, 24, 18],
  inkSoft: [86, 60, 44],

  red: [166, 30, 34],
  redDark: [120, 20, 24],
  redLight: [198, 62, 58],

  gold: [226, 168, 46],
  goldDeep: [176, 122, 24],
  goldPale: [243, 213, 140],

  green: [47, 93, 58],
  greenDark: [30, 62, 38],
  greenLight: [86, 133, 88],

  blue: [36, 84, 116],
  blueDark: [24, 58, 82],
  blueLight: [74, 130, 160],

  beam: [95, 58, 34],
  beamDark: [66, 38, 22],

  white: [252, 248, 240],
  black: [22, 14, 10],

  // A marca "AI.me", à parte do cartaz: um preto neutro e um azul-claro.
  brandInk: [24, 24, 27],
  brandBlue: [58, 143, 204],
});

/** `[r, g, b]` -> `"rgb(r g b)"`, com transparência opcional de 0 a 1. */
export function css(name, alpha = 1) {
  const [r, g, b] = PALETTE[name];
  return alpha === 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${alpha})`;
}

/** Transforma `paperDeep` em `--paper-deep`. */
function propertyName(name) {
  return `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

/**
 * Publica a paleta como variáveis CSS em `root`, com um trio `-rgb` por cor para
 * variantes translúcidas (`rgb(var(--red-rgb) / 0.3)`).
 */
export function applyTheme(root = document.documentElement) {
  for (const [name, [r, g, b]] of Object.entries(PALETTE)) {
    root.style.setProperty(propertyName(name), `rgb(${r} ${g} ${b})`);
    root.style.setProperty(`${propertyName(name)}-rgb`, `${r} ${g} ${b}`);
  }
}
