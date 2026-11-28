'use strict';
/* =========================================================
   Utilidades, fuente pixel, configuración y audio
   ========================================================= */

const cv = document.getElementById('game');
const cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;
// El arte se dibuja al doble de la resolución lógica: 640x360 "píxeles de arte" (la simulación sigue en 320x180).
// El canvas real tiene K píxeles por píxel de arte, apenas más que lo que ocupa en pantalla, y el navegador
// lo achica suave: así todos los píxeles quedan del mismo ancho en cualquier pantalla.
const AW = W * 2, AH = H * 2;
let K = 1;
function fitCanvas() {
  const want = cv.clientWidth * (window.devicePixelRatio || 1);
  const k = Math.min(6, Math.max(1, Math.ceil(want / AW)));
  if (k !== K || cv.width !== AW * k) { K = k; cv.width = AW * k; cv.height = AH * k; }
  cx.setTransform(K, 0, 0, K, 0, 0);
  cx.imageSmoothingEnabled = false;
  cv.style.imageRendering = AW * K >= want ? 'auto' : 'pixelated';
}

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
// Azar con semilla: el desafío del día es igual para todos los que juegan esa fecha
function seededRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const dateKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function wpickIdx(weights, rand = Math.random) {
  let t = weights.reduce((a, b) => a + b, 0) * rand();
  for (let i = 0; i < weights.length; i++) { t -= weights[i]; if (t <= 0) return i; }
  return weights.length - 1;
}
let RCTX = null;   // si no es null, r() dibuja ahí (sprites cacheados en canvas aparte)
function r(x, y, w, h, c) { const g = RCTX || cx; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }

// ---------- Fuente pixel 3x5 (texto dentro del canvas) ----------
const FONT = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111',
  '$': '011110010011110', '+': '000010111010000', '-': '000000111000000', '!': '010010010000010', '?': '111001011000010', ',': '000000000010100',
  '.': '000000000000010', ' ': '000000000000000', ':': '000010000010000', '/': '001001010100100', '%': '101001010100101',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111',
};
const ACCENTS = new RegExp('[\\u0300-\\u036f]', 'g');   // tildes: "Á" → "A"
// Texto en píxeles de arte: sc = tamaño de cada punto de la letra (2 = el tamaño normal del juego)
function ptext(str, x, y, col, shadow = '#000', sc = 2) {
  str = String(str).toUpperCase().normalize('NFD').replace(ACCENTS, '');
  if (!RCTX) {   // en el canvas principal se pega una copia ya dibujada (mucho más rápido)
    const so = Math.max(1, sc >> 1);
    paste(stamp(`t|${str}|${col}|${shadow}|${sc}`, textW(str, sc) + so, 5 * sc + so, () => ptext(str, 0, 0, col, shadow, sc)), x, y);
    return;
  }
  const draw = (ox, oy, c) => {
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT['?'];
      for (let k = 0; k < 15; k++) if (g[k] === '1') r(ox + (i * 4 + (k % 3)) * sc, oy + Math.floor(k / 3) * sc, sc, sc, c);
    }
  };
  const so = Math.max(1, sc >> 1);
  if (shadow) draw(x + so, y + so, shadow);
  draw(x, y, col);
}
const textW = (s, sc = 2) => (String(s).length * 4 - 1) * sc;

// ---------- Configuración (separada de la partida) ----------
const CFG = Object.assign(
  { music: 0.5, sfx: 0.8, muted: false, musicOn: true, tutorial: true },
  (() => { try { return JSON.parse(localStorage.getItem(CFG_KEY)) || {}; } catch (e) { return {}; } })()
);
function saveCfg() { try { localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); } catch (e) { /* almacenamiento bloqueado */ } }

// ---------- Audio (WebAudio, sin archivos) ----------
let AC = null, busSfx = null, busMus = null, busOut = null;
function ac() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      busSfx = AC.createGain(); busMus = AC.createGain();
      // Salida: los sonidos están escritos muy bajitos (medido: picos de -25 dBFS), así que +20 dB
      // y un compresor/limitador para que varios sonidos juntos no saturen
      const master = AC.createGain(), comp = AC.createDynamicsCompressor();
      master.gain.value = 10;
      comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
      busSfx.connect(master); busMus.connect(master); master.connect(comp); comp.connect(AC.destination);
      busOut = comp;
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
let NOISE = null;   // ruido blanco para la percusión y los efectos
function tone(f, t, d, type = 'square', vol = 0.05, bus = busSfx, slide = 0) {
  if (!AC || !bus) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(bus);
  o.start(t); o.stop(t + d + 0.02);
}
function noise(t, d, vol = 0.05, bus = busSfx, freq = 6000, type = 'highpass') {
  if (!AC || !bus) return;
  if (!NOISE) {
    NOISE = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.5), AC.sampleRate);
    const ch = NOISE.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NOISE; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(g).connect(bus);
  s.start(t); s.stop(t + d + 0.02);
}
let ATTRACT = false;   // vitrina del título: sin efectos de sonido
function beep(f, d = 0.1, type = 'square', vol = 0.05, when = 0, slide = 0) {
  if (AC && !CFG.muted && !ATTRACT) tone(f, AC.currentTime + when, d, type, vol, busSfx, slide);
}
function hiss(d, vol, when = 0, freq = 5000, type = 'highpass') {
  if (AC && !CFG.muted && !ATTRACT) noise(AC.currentTime + when, d, vol, busSfx, freq, type);
}
const SFX = {
  ui: () => beep(1180, 0.025, 'square', 0.012),
  type: () => beep(820 + Math.random() * 160, 0.018, 'square', 0.008),
  coin: () => { hiss(0.03, 0.04, 0, 8000); beep(1568, 0.06, 'square', 0.035); beep(2093, 0.16, 'square', 0.035, 0.06); },
  bell: () => { beep(1319, 0.35, 'triangle', 0.03); beep(1760, 0.45, 'triangle', 0.025, 0.12); },
  angry: () => beep(180, 0.25, 'sawtooth', 0.035, 0, 0.7),
  buy: () => { beep(660, 0.06, 'square', 0.035); beep(880, 0.06, 'square', 0.03, 0.05); },
  ding: () => { beep(1047, 0.08, 'triangle', 0.045); beep(1568, 0.3, 'triangle', 0.045, 0.08); },
  bad: () => { beep(220, 0.15, 'square', 0.045, 0, 0.8); beep(140, 0.3, 'square', 0.045, 0.15, 0.8); },
  fanfare: () => { [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.18, 'square', 0.04, i * 0.11)); beep(1319, 0.5, 'triangle', 0.04, 0.44); hiss(0.4, 0.02, 0.44, 7000); },
  phone: () => { for (let i = 0; i < 6; i++) beep(i % 2 ? 1320 : 1180, 0.05, 'square', 0.025, i * 0.06); },
  clean: () => { hiss(0.18, 0.05, 0, 3000, 'bandpass'); beep(2637, 0.08, 'triangle', 0.025, 0.12); },
  pop: () => { beep(523, 0.05, 'triangle', 0.05, 0, 1.5); beep(784, 0.09, 'triangle', 0.045, 0.05); },
  whoosh: () => { hiss(0.5, 0.06, 0, 900, 'bandpass'); for (let i = 0; i < 5; i++) beep(200 + i * 140, 0.06, 'sawtooth', 0.025, i * 0.05); },
  moto: () => { beep(80, 0.5, 'sawtooth', 0.03, 0, 1.8); hiss(0.4, 0.015, 0, 400, 'lowpass'); },
  place: () => { beep(140, 0.08, 'square', 0.05, 0, 0.6); hiss(0.05, 0.03, 0, 1200, 'lowpass'); },
};

// ---------- Música chiptune con planificador (sin cortes) ----------
// Pasos de 32: mel/bass en Hz (0 = silencio). perc: k = bombo, h = güira/charleston, s = redoblante.
// Forma A-A-B-A: la vuelta dura 4 veces más y no cansa tanto
const aaba = (a, b) => [...a, ...a, ...b, ...a];
const TRACKS = {
  // Cumbia para la jornada (se acelera cuando la fila se llena). A: Am-Dm-C-E · B: F-C-Dm-E
  day: {
    step: 0.14,
    mel: aaba(
      [659, 0, 784, 659, 0, 587, 523, 0, 587, 0, 659, 587, 0, 523, 440, 0,
       523, 0, 587, 659, 0, 784, 880, 0, 784, 0, 659, 587, 0, 523, 587, 0],
      [880, 0, 880, 784, 0, 659, 784, 0, 880, 0, 1047, 880, 0, 784, 659, 0,
       698, 0, 659, 587, 0, 523, 587, 0, 659, 0, 0, 494, 0, 415, 494, 0]),
    bass: aaba(
      [110, 0, 0, 165, 0, 0, 110, 0, 147, 0, 0, 196, 0, 0, 147, 0,
       131, 0, 0, 196, 0, 0, 131, 0, 165, 0, 0, 247, 0, 0, 165, 0],
      [87, 0, 0, 131, 0, 0, 87, 0, 131, 0, 0, 196, 0, 0, 131, 0,
       147, 0, 0, 220, 0, 0, 147, 0, 165, 0, 0, 247, 0, 0, 165, 0]),
    perc: 'k.hhs.hhk.hhs.hh',
  },
  // Habanera tranquila (aire de tango) para menús y mañana. A: Am-E-G-Am · B: Dm-Am-E7-Am
  calm: {
    step: 0.2,
    mel: aaba(
      [440, 0, 0, 523, 659, 0, 587, 523, 494, 0, 0, 523, 587, 0, 0, 0,
       392, 0, 0, 494, 587, 0, 523, 494, 440, 0, 0, 494, 523, 0, 0, 0],
      [587, 0, 0, 698, 880, 0, 784, 698, 659, 0, 0, 587, 523, 0, 0, 0,
       494, 0, 0, 415, 587, 0, 523, 494, 523, 0, 494, 0, 440, 0, 0, 0]),
    bass: aaba(
      [110, 0, 0, 110, 165, 0, 0, 0, 82, 0, 0, 82, 123, 0, 0, 0,
       98, 0, 0, 98, 147, 0, 0, 0, 110, 0, 0, 110, 165, 0, 0, 0],
      [73, 0, 0, 73, 110, 0, 0, 0, 110, 0, 0, 110, 165, 0, 0, 0,
       82, 0, 0, 82, 123, 0, 0, 0, 110, 0, 0, 110, 165, 0, 0, 0]),
    perc: 'k..hk...k..hk...',
  },
};
let musStep = 0, musNext = 0, musTrack = 'calm';
setInterval(() => {
  if (!AC || AC.state !== 'running' || CFG.muted || !CFG.musicOn) return;
  const want = phase === 'day' ? 'day' : 'calm';
  if (want !== musTrack) { musTrack = want; musStep = 0; }
  const T = TRACKS[musTrack];
  const rush = musTrack === 'day' && R && R.queue && R.queue.length >= 5;
  const step = T.step * (rush ? 0.85 : 1);
  if (musNext < AC.currentTime) musNext = AC.currentTime + 0.05;
  while (musNext < AC.currentTime + 0.3) {
    const i = musStep % T.mel.length, n = T.mel[i], b = T.bass[i], p = T.perc[musStep % T.perc.length];
    if (n) { tone(n, musNext, step * 0.8, 'square', 0.022, busMus); tone(n * 2, musNext, step * 0.5, 'triangle', 0.012, busMus); }
    if (b) tone(b, musNext, step * 1.6, 'triangle', 0.06, busMus);
    if (p === 'k') tone(110, musNext, 0.12, 'sine', 0.09, busMus, 0.4);
    else if (p === 'h') noise(musNext, 0.04, 0.025, busMus, 7000);
    else if (p === 's') noise(musNext, 0.1, 0.04, busMus, 1800, 'bandpass');
    musStep++;
    musNext += step;
  }
}, 60);
