'use strict';
/* =========================================================
   Arte: sprites con contorno (cacheados), retratos y efectos
   ========================================================= */

const OUTLINE = '#2a1b22';
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function withCtx(g, fn) { const prev = RCTX; RCTX = g; try { fn(); } finally { RCTX = prev; } }
// Dibuja con paint() en un canvas aparte y le agrega un contorno oscuro de 1 px
function outlined(w, h, paint) {
  const a = makeCanvas(w, h);
  withCtx(a.getContext('2d'), paint);
  const b = makeCanvas(w, h), g = b.getContext('2d');
  for (const [dx, dy] of DIRS) g.drawImage(a, dx, dy);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = OUTLINE;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(a, 0, 0);
  return b;
}
const shadeCache = {};
function shade(hex, k = 0.75) {
  const key = hex + k;
  if (shadeCache[key]) return shadeCache[key];
  const n = parseInt(hex.slice(1), 16);
  const ch = s => clamp(Math.round(((n >> s) & 255) * k), 0, 255);
  return (shadeCache[key] = '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1));
}

// ---------- Clientes ----------
// frame: 0 parado · 1 y 2 caminando · 3 sentado. Origen (pies) en (12, 26) del canvas de 28x28.
function paintCustomer(c, frame) {
  const L = c.look, x = 12, y = 26, sitting = frame === 3;
  const step = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  if (!sitting) {
    r(x - 3, y - 4 + Math.max(0, step), 2, 4 - Math.max(0, step), L.pants);
    r(x + 1, y - 4 + Math.max(0, -step), 2, 4 - Math.max(0, -step), L.pants);
    r(x - 3, y - 1, 2, 1, '#2d3436'); r(x + 1, y - 1, 2, 1, '#2d3436');
  } else { r(x - 3, y - 4, 7, 2, L.pants); r(x + 3, y - 4, 1, 3, L.pants); }
  r(x - 4, y - 10, 8, 6, L.shirt);
  r(x - 4, y - 5, 8, 1, shade(L.shirt));
  r(x + 3, y - 10, 1, 5, shade(L.shirt, 0.88));
  r(x - 5, y - 9 + step, 1, 3, L.shirt); r(x - 5, y - 6 + step, 1, 1, L.skin);
  r(x + 4, y - 9 - step, 1, 3, shade(L.shirt, 0.88)); r(x + 4, y - 6 - step, 1, 1, L.skin);
  r(x - 3, y - 15, 6, 5, L.skin);
  r(x - 3, y - 11, 6, 1, shade(L.skin, 0.88));
  r(x - 3, y - 16, 6, 2, L.hair); r(x - 2, y - 17, 4, 1, L.hair);
  r(x - 1, y - 17, 2, 1, shade(L.hair, 1.3));
  if (L.long) { r(x - 4, y - 15, 1, 5, L.hair); r(x + 3, y - 15, 1, 5, L.hair); }
  if (c.kind === 'vip') { r(x - 3, y - 13, 6, 1, '#111'); r(x - 3, y - 12, 2, 1, '#111'); r(x + 1, y - 12, 2, 1, '#111'); }
  else { r(x - 2, y - 13, 1, 1, '#1a1a1a'); r(x + 1, y - 13, 1, 1, '#1a1a1a'); r(x - 1, y - 11, 2, 1, shade(L.skin, 0.7)); }
  const ct = c.ctype;
  if (ct === 'estudiante') { r(x - 6, y - 10, 2, 5, '#e17055'); r(x - 5, y - 11, 1, 1, '#e17055'); r(x - 6, y - 6, 2, 1, shade('#e17055')); }
  else if (ct === 'oficinista') { r(x - 1, y - 10, 2, 4, '#2d3436'); r(x - 1, y - 10, 2, 1, '#636e72'); }
  else if (ct === 'jubilado') { r(x - 3, y - 13, 2, 1, '#636e72'); r(x + 1, y - 13, 2, 1, '#636e72'); r(x - 1, y - 13, 2, 1, '#636e72'); if (!sitting) r(x + 5, y - 8, 1, 8, '#6d4c41'); }
  else if (ct === 'turista') { r(x - 5, y - 17, 10, 1, '#f5f6fa'); r(x - 3, y - 19, 6, 2, '#f5f6fa'); r(x - 3, y - 18, 6, 1, '#e17055'); r(x + 1, y - 9, 3, 2, '#2d3436'); }
  else if (ct === 'hincha') { r(x - 4, y - 11, 8, 2, '#f5f6fa'); r(x + 2, y - 11, 2, 4, '#f5f6fa'); r(x - 2, y - 11, 1, 2, '#74b9ff'); r(x + 1, y - 11, 1, 2, '#74b9ff'); }
  else if (ct === 'familia' && c.id % 3 === 0 && !sitting) {   // a veces viene con un nene
    r(x + 6, y - 7, 4, 4, '#e84393'); r(x + 6, y - 10, 4, 3, L.skin); r(x + 6, y - 11, 4, 1, L.hair);
    r(x + 7, y - 9, 1, 1, '#1a1a1a'); r(x + 6, y - 3 + Math.max(0, step), 1, 3, L.pants); r(x + 9, y - 3, 1, 3, L.pants);
  }
  if (c.kind === 'critic') { r(x - 4, y - 18, 8, 2, '#111'); r(x - 2, y - 19, 4, 1, '#111'); r(x - 2, y - 9, 4, 1, '#f7c548'); }
  if (L.umbrella && !sitting) {   // paraguas cerrado en la mano (días de lluvia)
    r(x + 6, y - 9, 1, 2, '#6d4c41'); r(x + 5, y - 7, 2, 6, L.umbrella); r(x + 5, y - 7, 1, 6, shade(L.umbrella)); r(x + 6, y - 1, 1, 1, '#2d3436');
  }
}
function customerSprite(c, frame) {
  c._spr = c._spr || [];
  return c._spr[frame] || (c._spr[frame] = outlined(28, 28, () => paintCustomer(c, frame)));
}

// ---------- Cocineros ----------
// frame: 0 parado · 1 y 2 caminando · 3 descansando. Origen (pies) en (10, 26) del canvas de 20x28.
function paintCook(k, frame) {
  const x = 10, y = 26, skin = k.c.owner ? '#e0ac69' : '#f5cba7';
  const step = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  r(x - 3, y - 4 + Math.max(0, step), 2, 4 - Math.max(0, step), '#2d3436');
  r(x + 1, y - 4 + Math.max(0, -step), 2, 4 - Math.max(0, -step), '#2d3436');
  r(x - 4, y - 11, 8, 7, '#ffffff'); r(x + 3, y - 11, 1, 7, '#dfe6e9');
  r(x - 4, y - 6, 8, 2, k.c.owner ? '#e74c3c' : '#b2bec3');
  r(x - 1, y - 10, 2, 1, '#e74c3c');
  r(x - 5, y - 10, 1, 4, '#ffffff'); r(x + 4, y - 10, 1, 4, '#dfe6e9');
  r(x - 3, y - 16, 6, 5, skin); r(x - 3, y - 12, 6, 1, shade(skin, 0.88));
  if (frame === 3) { r(x - 2, y - 14, 2, 1, '#2d3436'); r(x + 1, y - 14, 2, 1, '#2d3436'); }
  else { r(x - 2, y - 14, 1, 1, '#1a1a1a'); r(x + 1, y - 14, 1, 1, '#1a1a1a'); }
  r(x - 2, y - 12, 4, 1, '#6b3e1e');
  r(x - 3, y - 18, 6, 2, '#fff'); r(x - 4, y - 21, 8, 3, '#fff'); r(x - 3, y - 22, 6, 1, '#fff'); r(x + 2, y - 21, 2, 3, '#dfe6e9');
}
function cookSprite(k, frame) {
  k._spr = k._spr || [];
  return k._spr[frame] || (k._spr[frame] = outlined(20, 28, () => paintCook(k, frame)));
}

// ---------- Mozos ----------
function paintWaiter(frame) {
  const x = 10, y = 26, step = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  r(x - 3, y - 4 + Math.max(0, step), 2, 4 - Math.max(0, step), '#111');
  r(x + 1, y - 4 + Math.max(0, -step), 2, 4 - Math.max(0, -step), '#111');
  r(x - 4, y - 10, 8, 6, '#fff'); r(x - 4, y - 10, 2, 6, '#2d3436'); r(x + 2, y - 10, 2, 6, '#2d3436');
  r(x - 1, y - 10, 2, 1, '#c0392b');
  r(x - 3, y - 15, 6, 5, '#e0ac69'); r(x - 3, y - 16, 6, 2, '#2c1b0e');
  r(x - 2, y - 13, 1, 1, '#1a1a1a'); r(x + 1, y - 13, 1, 1, '#1a1a1a');
}
const WAITER_SPR = [];
const waiterSprite = frame => WAITER_SPR[frame] || (WAITER_SPR[frame] = outlined(20, 28, () => paintWaiter(frame)));

// ---------- Retratos para los diálogos (16x16 escalado x4) ----------
const PORTRAITS = {
  pepino:  { skin: '#e0ac69', hair: '#1a1a1a', style: 'cap', cap: '#c0392b', mustache: '#1a1a1a', shirt: '#c0392b', bg: '#5b2c2c' },
  rosa:    { skin: '#f5cba7', hair: '#dfe6e9', style: 'bun', glasses: true, shirt: '#8e44ad', bg: '#3c2a4d' },
  tano:    { skin: '#e0ac69', hair: '#6b3e1e', style: 'bald', mustache: '#6b3e1e', shirt: '#2c3e50', bg: '#2d3e4e' },
  profe:   { skin: '#c68642', hair: '#2c1b0e', style: 'long', glasses: true, shirt: '#16a085', bg: '#1f4a43' },
  hincha:  { skin: '#f5cba7', hair: '#6b3e1e', style: 'cap', cap: '#74b9ff', shirt: '#74b9ff', bg: '#1e3a5f' },
  turista: { skin: '#ffdbac', hair: '#d4a017', style: 'hat', shirt: '#e67e22', bg: '#5c4020' },
  vos:     { skin: '#e0ac69', hair: '#2c1b0e', style: 'chef', shirt: '#ffffff', bg: '#4a2c2a' },
};
const portraitCache = {};
function portraitURL(key) {
  if (portraitCache[key]) return portraitCache[key];
  const P = PORTRAITS[key] || PORTRAITS.vos;
  const small = makeCanvas(16, 16);
  withCtx(small.getContext('2d'), () => {
    r(0, 0, 16, 16, P.bg);
    r(2, 12, 12, 4, P.shirt); r(3, 11, 10, 1, P.shirt); r(6, 10, 4, 2, shade(P.skin, 0.85));
    r(4, 3, 8, 8, P.skin); r(4, 10, 8, 1, shade(P.skin, 0.85)); r(3, 6, 1, 2, P.skin); r(12, 6, 1, 2, P.skin);
    r(6, 6, 1, 1, '#1a1a1a'); r(9, 6, 1, 1, '#1a1a1a'); r(7, 9, 2, 1, shade(P.skin, 0.6));
    if (P.style === 'bun') { r(4, 2, 8, 2, P.hair); r(6, 0, 4, 2, P.hair); r(3, 3, 1, 3, P.hair); r(12, 3, 1, 3, P.hair); }
    else if (P.style === 'long') { r(4, 2, 8, 2, P.hair); r(3, 3, 1, 8, P.hair); r(12, 3, 1, 8, P.hair); }
    else if (P.style === 'bald') { r(3, 4, 1, 2, P.hair); r(12, 4, 1, 2, P.hair); r(6, 3, 3, 1, shade(P.skin, 1.15)); }
    else if (P.style === 'cap') { r(4, 2, 8, 2, P.cap); r(3, 3, 10, 1, P.cap); r(10, 4, 4, 1, shade(P.cap)); r(4, 4, 1, 2, P.hair); }
    else if (P.style === 'hat') { r(2, 3, 12, 1, '#f5f6fa'); r(4, 1, 8, 2, '#f5f6fa'); r(4, 2, 8, 1, '#e17055'); }
    else if (P.style === 'chef') { r(4, 0, 8, 3, '#ffffff'); r(3, 1, 10, 2, '#ffffff'); r(4, 3, 8, 1, '#dfe6e9'); }
    else { r(4, 2, 8, 2, P.hair); r(3, 3, 1, 3, P.hair); }
    if (P.mustache) r(6, 8, 4, 1, P.mustache);
    if (P.glasses) { r(5, 6, 2, 1, '#636e72'); r(9, 6, 2, 1, '#636e72'); r(7, 6, 2, 1, '#636e72'); }
  });
  const big = makeCanvas(64, 64), g = big.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(small, 0, 0, 64, 64);
  return (portraitCache[key] = big.toDataURL());
}

// ---------- Logo del título (pixel art, escalado x3) ----------
let logoCache = null;
function logoURL() {
  if (logoCache) return logoCache;
  const w = 136, h = 46, small = makeCanvas(w, h);
  withCtx(small.getContext('2d'), () => {
    const l1 = 'PIZZERIA', l2 = 'PIXEL';
    const x1 = Math.round((w - textW(l1, 3)) / 2), x2 = Math.round((w - textW(l2, 5)) / 2);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
      ptext(l1, x1 + dx, 3 + dy, OUTLINE, null, 3); ptext(l2, x2 + dx, 21 + dy, OUTLINE, null, 5);
    }
    ptext(l1, x1 + 1, 4, '#b03a2e', null, 3); ptext(l2, x2 + 1, 22, '#b03a2e', null, 5);   // sombra fina
    ptext(l1, x1, 3, '#f7c548', null, 3);
    ptext(l2, x2, 21, '#fbefd5', null, 5);
    drawPizza(4, 25, 'pepe'); drawPizza(w - 11, 25, 'jym');
  });
  const big = makeCanvas(w * 3, h * 3), g = big.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(small, 0, 0, w * 3, h * 3);
  return (logoCache = big.toDataURL());
}

// ---------- Reloj de pared (muestra la hora del juego) ----------
function pline(x0, y0, x1, y1, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let i = 0; i < 40; i++) {
    r(x0, y0, 1, 1, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
function drawClock(h) {
  const x = 166, y = 9;
  r(x - 3, y - 5, 7, 11, '#4e342e'); r(x - 5, y - 3, 11, 7, '#4e342e'); r(x - 4, y - 4, 9, 9, '#4e342e');
  r(x - 3, y - 4, 7, 9, '#fbefd5'); r(x - 4, y - 3, 9, 7, '#fbefd5');
  r(x, y - 4, 1, 1, '#b03a2e'); r(x + 4, y, 1, 1, '#636e72'); r(x, y + 4, 1, 1, '#636e72'); r(x - 4, y, 1, 1, '#636e72');
  const a = ((h % 12) / 12) * Math.PI * 2, m = ((h % 1) * Math.PI * 2);
  pline(x, y, x + Math.sin(m) * 3.6, y - Math.cos(m) * 3.6, '#2d3436');
  pline(x, y, x + Math.sin(a) * 2.2, y - Math.cos(a) * 2.2, '#b03a2e');
}

// ---------- Efectos de ambiente ----------
// Gente que pasa por la vereda (se ve por la ventana)
function drawPassersby(h) {
  if (h >= 22) return;
  const t = performance.now() / 1000;
  for (let i = 0; i < 2; i++) {
    const p = ((t * (6 + i * 3) + i * 41) % 70) - 6;
    if (p < 0 || p > 36) continue;
    const x = 15 + (i ? 36 - p : p), col = ['#2d3436', '#6c5ce7'][i];
    r(x, 29, 3, 6, col); r(x, 27, 3, 2, '#e0ac69'); r(x + (Math.floor(t * 6) % 2), 35, 1, 2, '#2d3436');
  }
}
// Vapor sobre los hornos que están cocinando
function drawSteam(x, y, i) {
  const t = performance.now() / 700 + i;
  for (let j = 0; j < 3; j++) {
    const k = (t + j / 3) % 1;
    cx.fillStyle = `rgba(255,255,255,${(0.55 * (1 - k)).toFixed(2)})`;
    cx.fillRect(Math.round(x + 8 + j * 6 + Math.sin((t + j) * 3) * 2), Math.round(y - 2 - k * 12), 2, 2);
  }
}
// Confeti cuando se gana un logro
let confettiT0 = -1e9;
function drawConfetti() {
  const e = (performance.now() - confettiT0) / 1600;
  if (e < 0 || e > 1) return;
  const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'];
  for (let i = 0; i < 36; i++) {
    const x = (i * 53) % W + Math.sin(e * 6 + i) * 6, y = -6 + e * (H + 20) * (0.6 + (i % 5) * 0.12);
    r(x, y, 2, 2, cols[i % 5]);
  }
}
