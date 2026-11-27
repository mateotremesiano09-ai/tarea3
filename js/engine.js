'use strict';
/* =========================================================
   Utilidades, fuente pixel, configuración y audio
   ========================================================= */

const cv = document.getElementById('game');
const cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// ---------- Idiomas: tr('texto en español', {params}) ----------
const LANGS = {};                       // LANGS.en = { 'texto en español': 'english text' } (js/lang-*.js)
const I18N_MISS = new Set();            // textos sin traducir (para revisar con ?debug)
let LANG = 'es';
function tr(s, p) {
  let out = s;
  if (LANG !== 'es') {
    const d = LANGS[LANG];
    if (d && d[s] != null) out = d[s]; else I18N_MISS.add(s);
  }
  return p ? out.replace(/\{(\w+)\}/g, (m, k) => (p[k] != null ? p[k] : m)) : out;
}
// Escapa texto que escribe el jugador (nombres de recetas) antes de meterlo en HTML
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const fmt = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString(LANG === 'es' ? 'es-UY' : 'en-US');
function wpickIdx(weights) {
  let t = weights.reduce((a, b) => a + b, 0) * Math.random();
  for (let i = 0; i < weights.length; i++) { t -= weights[i]; if (t <= 0) return i; }
  return weights.length - 1;
}
function r(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); }

// ---------- Fuente pixel 3x5 (texto dentro del canvas) ----------
const FONT = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111',
  '$': '011110010011110', '+': '000010111010000', '-': '000000111000000', '!': '010010010000010', '?': '111001011000010',
  '.': '000000000000010', ' ': '000000000000000', ':': '000010000010000', '/': '001001010100100', '%': '101001010100101',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111',
};
const ACCENTS = new RegExp('[\\u0300-\\u036f]', 'g');   // tildes: "Á" → "A"
function ptext(str, x, y, col, shadow = '#000', sc = 1) {
  str = String(str).toUpperCase().normalize('NFD').replace(ACCENTS, '');
  const draw = (ox, oy, c) => {
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT['?'];
      for (let k = 0; k < 15; k++) if (g[k] === '1') r(ox + (i * 4 + (k % 3)) * sc, oy + Math.floor(k / 3) * sc, sc, sc, c);
    }
  };
  if (shadow) draw(x + sc, y + sc, shadow);
  draw(x, y, col);
}
const textW = (s, sc = 1) => (String(s).length * 4 - 1) * sc;

// ---------- Configuración (separada de la partida) ----------
const CFG = Object.assign(
  { music: 0.5, sfx: 0.8, muted: false, musicOn: true, tutorial: true },
  (() => { try { return JSON.parse(localStorage.getItem(CFG_KEY)) || {}; } catch (e) { return {}; } })()
);
function saveCfg() { try { localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); } catch (e) { /* almacenamiento bloqueado */ } }

// ---------- Audio (WebAudio, sin archivos) ----------
let AC = null, busSfx = null, busMus = null;
function ac() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      busSfx = AC.createGain(); busMus = AC.createGain();
      busSfx.connect(AC.destination); busMus.connect(AC.destination);
      applyVolume();
    } catch (e) { AC = null; }
  }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function applyVolume() {
  if (!AC) return;
  busSfx.gain.value = CFG.muted ? 0 : CFG.sfx;
  busMus.gain.value = CFG.muted || !CFG.musicOn ? 0 : CFG.music * 0.6;
}
function tone(f, t, d, type = 'square', vol = 0.05, bus = busSfx) {
  if (!AC || !bus) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(bus);
  o.start(t); o.stop(t + d + 0.02);
}
function beep(f, d = 0.1, type = 'square', vol = 0.05, when = 0) {
  if (AC && !CFG.muted) tone(f, AC.currentTime + when, d, type, vol);
}
const SFX = {
  coin: () => { beep(988, 0.07); beep(1319, 0.14, 'square', 0.05, 0.07); },
  bell: () => beep(1568, 0.3, 'triangle', 0.035),
  angry: () => beep(160, 0.22, 'sawtooth', 0.04),
  buy: () => beep(660, 0.07, 'square', 0.04),
  ding: () => { beep(1047, 0.1, 'triangle', 0.05); beep(1568, 0.25, 'triangle', 0.05, 0.1); },
  bad: () => { beep(200, 0.15, 'square', 0.05); beep(120, 0.3, 'square', 0.05, 0.15); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.2, 'square', 0.05, i * 0.12)),
  phone: () => { for (let i = 0; i < 4; i++) beep(i % 2 ? 1320 : 1180, 0.06, 'square', 0.03, i * 0.07); },
  clean: () => { beep(2093, 0.05, 'triangle', 0.03); beep(2637, 0.08, 'triangle', 0.03, 0.05); },
  pop: () => { beep(523, 0.05, 'triangle', 0.05); beep(784, 0.1, 'triangle', 0.05, 0.05); },
  whoosh: () => { for (let i = 0; i < 6; i++) beep(200 + i * 120, 0.06, 'sawtooth', 0.03, i * 0.04); },
  moto: () => { beep(90, 0.25, 'sawtooth', 0.03); beep(120, 0.2, 'sawtooth', 0.03, 0.15); },
};

// ---------- Música chiptune con planificador (sin cortes) ----------
const TRACKS = {
  // Tarantela rápida para la jornada
  day: {
    step: 0.15,
    mel: [440, 523, 659, 523, 440, 523, 659, 880, 784, 659, 587, 659, 523, 494, 440, 0,
          392, 494, 587, 494, 392, 494, 587, 784, 698, 659, 587, 523, 494, 523, 440, 0],
    bass: [110, 110, 165, 165, 98, 98, 147, 110],
  },
  // Vals tranquilo para menús y mañana
  calm: {
    step: 0.24,
    mel: [523, 0, 659, 0, 784, 0, 659, 0, 587, 0, 698, 0, 880, 0, 698, 0,
          523, 0, 659, 0, 784, 0, 1047, 0, 988, 0, 784, 0, 659, 0, 587, 0],
    bass: [131, 175, 131, 196, 131, 175, 196, 131],
  },
};
let musStep = 0, musNext = 0, musTrack = 'calm';
setInterval(() => {
  if (!AC || AC.state !== 'running' || CFG.muted || !CFG.musicOn) return;
  const want = phase === 'day' ? 'day' : 'calm';
  if (want !== musTrack) { musTrack = want; musStep = 0; }
  const T = TRACKS[musTrack];
  if (musNext < AC.currentTime) musNext = AC.currentTime + 0.05;
  while (musNext < AC.currentTime + 0.3) {
    const n = T.mel[musStep % T.mel.length];
    if (n) tone(n, musNext, T.step * 0.9, 'triangle', 0.05, busMus);
    if (musStep % 4 === 0) {
      const b = T.bass[(musStep / 4) % T.bass.length];
      if (b) tone(b, musNext, T.step * 3, 'square', 0.025, busMus);
    }
    musStep++;
    musNext += T.step;
  }
}, 60);
