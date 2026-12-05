/**
 * A música da visita: uma polca original de bandinha, sintetizada com a Web Audio API,
 * sem arquivo de áudio, que também acompanha a contagem, um compasso por segundo.
 */

import { MUSIC_TEMPO, MUSIC_VOLUME } from '../settings.js';

/** Cada compasso tem quatro colcheias; cada nota é `[nota, colcheias]`. */
const A = [
  [['C5', 1], ['A4', 1], ['C5', 1], ['F5', 1]], [['A5', 2], ['G5', 1], ['F5', 1]],
  [['G5', 2], ['E5', 1], ['C5', 1]], [['E5', 1], ['F5', 1], ['G5', 1], ['Bb5', 1]],
  [['G5', 2], ['Bb5', 1], ['G5', 1]], [['E5', 1], ['C5', 1], ['D5', 1], ['E5', 1]],
  [['F5', 2], ['A5', 2]], [['F5', 2], [null, 2]],
];
const A2 = [
  [['C5', 1], ['A4', 1], ['C5', 1], ['F5', 1]], [['A5', 2], ['G5', 1], ['F5', 1]],
  [['D6', 2], ['Bb5', 1], ['F5', 1]], [['D5', 1], ['F5', 1], ['Bb5', 1], ['D6', 1]],
  [['C6', 2], ['Bb5', 1], ['G5', 1]], [['E5', 1], ['F5', 1], ['G5', 1], ['E5', 1]],
  [['F5', 1], ['A5', 1], ['C6', 1], ['A5', 1]], [['F5', 2], [null, 2]],
];
const B = [
  [['F5', 1], ['F5', 1], ['F5', 1], ['G5', 1]], [['F5', 2], ['D5', 2]],
  [['C5', 1], ['C5', 1], ['C5', 1], ['D5', 1]], [['A4', 2], ['C5', 2]],
  [['Bb4', 1], ['C5', 1], ['D5', 1], ['E5', 1]], [['G5', 2], ['E5', 2]],
  [['F5', 1], ['E5', 1], ['F5', 1], ['A5', 1]], [['C6', 2], ['C5', 2]],
];
const FORM = [
  { melody: A, chords: ['F', 'F', 'C7', 'C7', 'C7', 'C7', 'F', 'F'] },
  { melody: A2, chords: ['F', 'F', 'Bb', 'Bb', 'C7', 'C7', 'F', 'F'] },
  { melody: B, chords: ['Bb', 'Bb', 'F', 'F', 'C7', 'C7', 'F', 'C7'], clarinet: true },
  { melody: A2, chords: ['F', 'F', 'Bb', 'Bb', 'C7', 'C7', 'F', 'F'] },
];
const CHORDS = {
  F: { root: 'F2', fifth: 'C2', tones: ['A3', 'C4', 'F4'] },
  C7: { root: 'C2', fifth: 'G1', tones: ['Bb3', 'C4', 'E4'] },
  Bb: { root: 'Bb1', fifth: 'F2', tones: ['Bb3', 'D4', 'F4'] },
};
const STEPS = FORM.length * 8 * 4;

/**
 * A contagem: um compasso por segundo, subindo um degrau a cada número; o último corre
 * até o mi, que pede o fá da foto.
 */
const COUNT_BARS = [
  { melody: [['F5', 3], ['G5', 1]], chord: 'F' },
  { melody: [['A5', 3], ['A5', 1]], chord: 'F' },
  { melody: [['Bb5', 3], ['Bb5', 1]], chord: 'Bb' },
  { melody: [['C6', 3], ['C6', 1]], chord: 'C7' },
  { melody: [['G5', 1], ['Bb5', 1], ['C6', 1], ['E6', 1]], chord: 'C7' },
];

/** O "tchan!" da foto: a melodia chega ao fá, sobre o acorde de fá maior. */
const PHOTO_MELODY = 'F6';
const PHOTO_CHORD = ['F4', 'A4', 'C5', 'F5'];

/** Quanto à frente as notas são agendadas, e de quanto em quanto tempo. */
const LOOKAHEAD = 0.12;
const TICK_MS = 25;
const FADE = 0.6;

/** A polca sai depressa quando a contagem começa, para a banda entrar junto com o primeiro número. */
const COUNT_FADE = 0.25;

/** Depois do clique, a polca espera o "tchan!" soar antes de voltar. */
const RESUME_AFTER_SHUTTER = 1.2;

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function frequency(note) {
  const [, letter, accidental, octave] = /^([A-G])(b|#)?(\d)$/.exec(note);
  const shift = accidental === 'b' ? -1 : accidental === '#' ? 1 : 0;
  const midi = (Number(octave) + 1) * 12 + SEMITONES[letter] + shift;
  return 440 * 2 ** ((midi - 69) / 12);
}

export class PolkaPlayer {
  #ctx = null;
  #out = null;
  /** Saída dos efeitos (o clique e o "tchan!"), que não seguem o volume da polca. */
  #fx = null;
  #limiter = null;
  /** Para onde os instrumentos tocam agora: a polca, os efeitos ou a contagem. */
  #bus = null;
  /** A contagem em curso, que pode ser calada se a visita mudar de tela antes da foto. */
  #count = null;
  #counting = false;
  /** Quando a polca pode voltar depois da foto, no relógio do áudio. */
  #resumeAt = 0;
  #noise = null;
  #timer = null;
  #step = 0;
  #next = 0;

  get playing() {
    return this.#timer !== null;
  }

  /** Começa do primeiro compasso, crescendo do silêncio. Chamar dentro de um toque. */
  start() {
    if (this.playing) return;
    if (!this.#setup()) return;
    this.#ctx.resume().catch(() => {});
    const now = this.#ctx.currentTime;
    this.#calm(now);
    const begin = Math.max(now + 0.08, this.#resumeAt);
    this.#out.gain.cancelScheduledValues(now);
    this.#out.gain.setValueAtTime(0.0001, now);
    this.#out.gain.setValueAtTime(0.0001, begin);
    this.#out.gain.linearRampToValueAtTime(MUSIC_VOLUME, begin + FADE);
    this.#step = 0;
    this.#next = begin;
    this.#timer = setInterval(() => this.#tick(), TICK_MS);
    this.#tick();
  }

  /**
   * Retoma o som suspenso pelo navegador e recomeça a polca se ela parou, exceto durante
   * a contagem. O totem chama isto a cada toque e quando a página reaparece.
   */
  wake() {
    if (!this.#setup()) return;
    if (this.#ctx.state !== 'running') this.#ctx.resume().catch(() => {});
    if (!this.playing && !this.#counting) this.start();
  }

  /** Some aos poucos; as notas já agendadas terminam em silêncio. */
  stop(fade = FADE) {
    if (!this.playing) return;
    clearInterval(this.#timer);
    this.#timer = null;
    const now = this.#ctx.currentTime;
    this.#out.gain.cancelScheduledValues(now);
    this.#out.gain.setValueAtTime(this.#out.gain.value, now);
    this.#out.gain.linearRampToValueAtTime(0.0001, now + fade);
  }

  /**
   * A contagem: a polca dá lugar a um compasso por segundo, junto com cada número da tela.
   */
  countdown(seconds) {
    if (!this.#setup()) return;
    this.#ctx.resume().catch(() => {});
    this.stop(COUNT_FADE);
    this.#counting = true;
    const now = this.#ctx.currentTime + 0.02;
    const end = now + seconds;
    this.#count = this.#ctx.createGain();
    this.#count.gain.value = MUSIC_VOLUME;
    this.#count.connect(this.#limiter);
    this.#bus = this.#count;
    const bars = COUNT_BARS.slice(-Math.max(1, Math.round(seconds)));
    bars.forEach(({ melody, chord }, i) => {
      const t = end - (bars.length - i);
      const eighth = 0.25; // um compasso de 2/4 por segundo
      const lift = i / Math.max(1, bars.length - 1);
      const { root, fifth, tones } = CHORDS[chord];
      let at = 0;
      for (const [note, length] of melody) {
        this.#accordion(frequency(note), t + at * eighth, length * eighth * 0.9, 0.1 + 0.02 * lift);
        at += length;
      }
      this.#tuba(frequency(root), t, eighth * 1.6);
      this.#kick(t);
      this.#tuba(frequency(fifth), t + 2 * eighth, eighth * 1.6);
      for (const k of [1, 3]) {
        for (const tone of tones) this.#accordion(frequency(tone), t + k * eighth, eighth * 0.6, 0.045 + 0.01 * lift);
        this.#snare(t + k * eighth);
      }
    });
    this.#bus = this.#out;
  }

  /** O clique do obturador (a cortina abrindo e fechando) e o "tchan!" da banda. */
  shutter() {
    if (!this.#setup()) return;
    const t = this.#ctx.currentTime + 0.005;
    this.#counting = false;
    this.#bus = this.#fx;
    this.#click(t, 3200, 0.025, 3.6);
    this.#click(t + 0.07, 1400, 0.04, 2.6);
    const hit = t + 0.13;
    this.#accordion(frequency(PHOTO_MELODY), hit, 1.1, 0.06, 0.5);
    for (const note of PHOTO_CHORD) this.#accordion(frequency(note), hit, 1.1, 0.045, 0.5);
    this.#tuba(frequency('F2'), hit, 1.0, 0.4);
    this.#kick(hit);
    this.#cymbal(hit, 0.05);
    this.#bus = this.#out;
    this.#resumeAt = t + RESUME_AFTER_SHUTTER;
  }

  /** Cala uma contagem que ficou para trás (a visita saiu da tela antes da foto). */
  #calm(at) {
    this.#counting = false;
    if (this.#count) {
      this.#count.gain.cancelScheduledValues(at);
      this.#count.gain.setValueAtTime(this.#count.gain.value, at);
      this.#count.gain.linearRampToValueAtTime(0.0001, at + 0.1);
      this.#count = null;
    }
  }

  #setup() {
    if (this.#ctx) return true;
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Context) return false;
    const ctx = new Context();
    // O Android suspende o som da página quando outro app toma o áudio; com a
    // página visível, ela já teve um toque e pode retomá-lo sozinha.
    ctx.addEventListener('statechange', () => {
      if (ctx.state !== 'running' && ctx.state !== 'closed' && document.visibilityState === 'visible') {
        ctx.resume().catch(() => {});
      }
    });
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -16;
    limiter.ratio.value = 4;
    limiter.connect(ctx.destination);
    this.#limiter = limiter;
    this.#out = ctx.createGain();
    this.#out.gain.value = 0.0001;
    this.#out.connect(limiter);
    this.#fx = ctx.createGain();
    this.#fx.gain.value = Math.min(1, MUSIC_VOLUME * 1.5);
    this.#fx.connect(limiter);
    this.#bus = this.#out;
    this.#noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.25), ctx.sampleRate);
    const samples = this.#noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    this.#ctx = ctx;
    return true;
  }

  #tick() {
    // Na volta do segundo plano, ou depois de o som ficar suspenso, #next fica
    // para trás, e todas as notas atrasadas sairiam de uma vez.
    if (this.#next < this.#ctx.currentTime) this.#next = this.#ctx.currentTime + 0.05;
    const eighth = 60 / MUSIC_TEMPO / 2;
    while (this.#next < this.#ctx.currentTime + LOOKAHEAD) {
      this.#schedule(this.#step, this.#next, eighth);
      this.#next += eighth;
      this.#step = (this.#step + 1) % STEPS;
    }
  }

  #schedule(step, t, eighth) {
    const bar = Math.floor(step / 4);
    const pos = step % 4;
    const section = FORM[Math.floor(bar / 8)];
    const chord = CHORDS[section.chords[bar % 8]];

    let at = 0;
    for (const [note, length] of section.melody[bar % 8]) {
      if (at === pos && note) {
        const duration = length * eighth * 0.9;
        if (section.clarinet) this.#clarinet(frequency(note), t, duration);
        else this.#accordion(frequency(note), t, duration);
      }
      at += length;
    }

    if (pos === 0) {
      this.#tuba(frequency(chord.root), t, eighth * 1.6);
      this.#kick(t);
    } else if (pos === 2) {
      this.#tuba(frequency(chord.fifth), t, eighth * 1.6);
    } else {
      for (const tone of chord.tones) this.#accordion(frequency(tone), t, eighth * 0.6, 0.045);
      this.#snare(t);
    }
  }

  // -- instrumentos ------------------------------------------------------------

  #envelope(t, peak, attack, duration, release) {
    const gain = this.#ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + attack);
    gain.gain.setValueAtTime(peak, t + Math.max(attack, duration - release));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    gain.connect(this.#bus);
    return gain;
  }

  #oscillator(type, freq, t, duration, destination, detune = 0) {
    const osc = this.#ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    osc.connect(destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
    return osc;
  }

  #filter(type, freq, destination, q = 0.7) {
    const filter = this.#ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    filter.connect(destination);
    return filter;
  }

  #tuba(freq, t, duration, release = 0.08) {
    const gain = this.#envelope(t, 0.42, 0.018, duration, release);
    this.#oscillator('sawtooth', freq, t, duration, this.#filter('lowpass', 520, gain, 1.2));
    this.#oscillator('sine', freq, t, duration, gain);
  }

  /** Dois osciladores levemente desafinados: o batimento das palhetas do acordeão. */
  #accordion(freq, t, duration, peak = 0.11, release = 0.05) {
    const lowpass = this.#filter('lowpass', 2600, this.#envelope(t, peak, 0.02, duration, release));
    this.#oscillator('sawtooth', freq, t, duration, lowpass, -7);
    this.#oscillator('sawtooth', freq, t, duration, lowpass, 7);
    this.#oscillator('triangle', freq / 2, t, duration, lowpass);
  }

  #clarinet(freq, t, duration) {
    const lowpass = this.#filter('lowpass', 1700, this.#envelope(t, 0.12, 0.03, duration, 0.06));
    const osc = this.#oscillator('square', freq, t, duration, lowpass);
    const vibrato = this.#ctx.createOscillator();
    const depth = this.#ctx.createGain();
    vibrato.frequency.value = 5.2;
    depth.gain.value = 5;
    vibrato.connect(depth);
    depth.connect(osc.detune);
    vibrato.start(t);
    vibrato.stop(t + duration + 0.05);
  }

  #snare(t, peak = 0.09) {
    const source = this.#ctx.createBufferSource();
    source.buffer = this.#noise;
    const gain = this.#ctx.createGain();
    gain.gain.setValueAtTime(peak, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    gain.connect(this.#bus);
    source.connect(this.#filter('highpass', 1800, gain));
    source.start(t);
    source.stop(t + 0.1);
  }

  /** O prato da bandinha: ruído agudo que se apaga devagar. */
  #cymbal(t, peak) {
    const source = this.#ctx.createBufferSource();
    source.buffer = this.#noise;
    source.loop = true;
    const gain = this.#ctx.createGain();
    gain.gain.setValueAtTime(peak, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    gain.connect(this.#bus);
    source.connect(this.#filter('highpass', 5500, gain));
    source.start(t);
    source.stop(t + 1.25);
  }

  #click(t, freq, length, peak) {
    const source = this.#ctx.createBufferSource();
    source.buffer = this.#noise;
    const gain = this.#ctx.createGain();
    gain.gain.setValueAtTime(peak, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    gain.connect(this.#bus);
    source.connect(this.#filter('bandpass', freq, gain, 1.2));
    source.start(t);
    source.stop(t + length + 0.02);
  }

  #kick(t) {
    const osc = this.#ctx.createOscillator();
    const gain = this.#ctx.createGain();
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.09);
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(gain);
    gain.connect(this.#bus);
    osc.start(t);
    osc.stop(t + 0.16);
  }
}
