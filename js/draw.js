'use strict';
/* =========================================================
   Dibujo del local: paredes, piso, muebles, mesas.
   Todo en píxeles de arte (640x360); las posiciones de la simulación (320x180) se pasan con X2().
   ========================================================= */

const X2 = v => Math.round(v * 2);

function skyColor(h) {
  if (h < 17) return ['#7ec8e3', '#b3e5fc'];
  if (h < 19) return ['#f39c6b', '#f8c291'];
  if (h < 20.5) return ['#8e5a9b', '#e17055'];
  return ['#141a33', '#1e2a4a'];
}
// Cielo de dos tonos con cuatro filas de transición en trama (como pixel art, sin degradé)
function sky(x, y, w, h, hour) {
  const [s1, s2] = skyColor(hour), m = y + Math.round(h / 2);
  r(x, y, w, m - y, s1); r(x, m, w, y + h - m, s2);
  for (let i = x; i < x + w; i += 4) {
    r(i, m - 2, 1, 1, s2); r(i + 1, m - 1, 1, 1, s2); r(i + 3, m - 1, 1, 1, s2);
    r(i, m, 1, 1, s1); r(i + 2, m, 1, 1, s1); r(i + 3, m + 1, 1, 1, s1);
  }
}
// Nube esponjosa de ancho w
function cloud(x, y, w, c, cs) {
  ell(x, y + 5, w, 10, c); ell(x + w * 0.18, y, w * 0.5, 13, c); ell(x + w * 0.48, y + 2, w * 0.42, 11, c);
  r(Math.round(x + 3), y + 13, Math.round(w - 6), 2, cs);
}

// ---------- Fondo cacheado ----------
// Lo que no cambia durante el día se pinta una vez en un canvas aparte (paredes, piso, muebles fijos).
// Los vidrios de la ventana y el cielo del terreno quedan transparentes: se dibujan antes, por debajo.
let BG = null, bgKey = '';
function bgLayer(h) {
  const key = S.built.local
    ? ['local', S.built.mostrador, S.area, S.ovens, S.fridge, S.delivery, S.decor, LANG, (curSeason() || {}).id].join('|')
    : 'lote|' + (h >= 20.5) + '|' + LANG;
  if (BG && key === bgKey) return BG;
  BG = BG || makeCanvas(AW, AH);
  bgKey = key;
  const g = BG.getContext('2d');
  g.clearRect(0, 0, AW, AH);
  withCtx(g, () => (S.built.local ? paintRoom() : paintLot(h >= 20.5)));
  return BG;
}

function paintRoom() {
  // pared del salón: ladrillos con variación de color
  r(0, 0, 300, 116, '#5e2c22');
  for (let row = 0; row < 12; row++) {
    const y = row * 10, off = row % 2 ? 12 : 0;
    for (let x = -off; x < 300; x += 24) {
      const hv = hash(x + 40, row), base = ['#8e4a36', '#97523b', '#864330', '#9c5a40', '#8a4733'][hv % 5];
      const bx = Math.max(0, x), bw = Math.min(x + 23, 300) - bx, bh = Math.min(9, 116 - y);
      if (bw <= 0 || bh <= 0) continue;
      r(bx, y, bw, bh, base); r(bx, y, bw, 1, shade(base, 1.16));
      if (bh === 9) r(bx, y + 8, bw, 1, shade(base, 0.84));
      if (hv % 4 === 0) r(bx + 3 + (hv >> 3) % 14, y + 3 + (hv >> 7) % 3, 3, 2, shade(base, 0.9));
      if (hv % 7 === 1) r(bx + 2 + (hv >> 5) % 16, y + 2 + (hv >> 9) % 4, 2, 1, shade(base, 1.1));
    }
  }
  // pared de la cocina: azulejos blancos con una guarda a cuadros
  r(304, 0, 336, 116, '#b8c5cb');
  for (let y = 0; y < 116; y += 16) for (let x = 304; x < 640; x += 16) {
    if (y === 96) { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) r(x + i * 8, y + j * 8, 7, 7, (i + j) % 2 ? '#c0392b' : '#f4f1ea'); continue; }
    const w = Math.min(15, 640 - x), hh = Math.min(15, 116 - y);
    r(x, y, w, hh, '#eef3f4'); r(x, y, w, 1, '#ffffff'); r(x, y, 1, hh, '#ffffff');
    r(x, y + hh - 1, w, 1, '#d3dde1'); r(x + w - 1, y, 1, hh, '#d3dde1');
    if (hash(x, y) % 9 === 0) r(x + 3, y + 3, 3, 1, '#ffffff');
  }
  r(300, 0, 4, 116, '#6d4c41'); r(300, 0, 1, 116, '#8d6e63'); r(303, 0, 1, 116, '#4e342e');
  r(0, 0, 640, 2, 'rgba(20,8,8,.28)'); r(0, 2, 640, 2, 'rgba(20,8,8,.16)'); r(0, 4, 640, 2, 'rgba(20,8,8,.07)');
  // zócalo
  r(0, 116, 640, 8, '#4e342e'); r(0, 116, 640, 1, '#795548'); r(0, 117, 640, 1, '#5d4037'); r(0, 123, 640, 1, '#3e2723');
  paintWindowFrame();
  paintSign();
  paintBoard();
  for (const x of LAMPS) paintLamp(X2(x));
  paintClock();
  r(372, 6, 264, 2, '#95a5a6'); r(372, 6, 264, 1, '#cfd8dc'); r(372, 3, 2, 7, '#7f8c8d'); r(634, 3, 2, 7, '#7f8c8d');   // riel de comandas
  paintShelves();
  if (S.decor >= 1) { paintWallPlant(208, 64); paintWallPlant(276, 64); }
  if (S.decor >= 2) for (let x = 0; x < 300; x++) r(x, garlandY(x), 1, 1, '#3a3a3a');
  if (S.decor >= 3) paintPictures();
  paintFloor();
  const lc = AREA[S.area].cols;
  if (lc < GC) paintForRent(lc);
  if (!S.built.mostrador) drawSlot(300, 172, 340, 28, tr('MOSTRADOR'));
  if (S.ovens < 1) drawSlot(X2(ovenX(0)), 56, 60, 60, tr('HORNO'));
  if (S.fridge < 0) drawSlot(310, 68, 34, 50, '');
  paintFridge();
  if (S.built.mostrador) paintCounter();
  paintDoor();
  if (S.delivery) paintParking();
}

function paintFloor() {
  // salón: baldosas en damero con un poco de desgaste
  for (let ty = 124, row = 0; ty < AH; ty += 18, row++)
    for (let tx = 0, col = 0; tx < AW; tx += 18, col++) {
      const base = (col + row) % 2 === 0 ? '#f3e5c8' : '#e2c6a2';
      r(tx, ty, 18, 18, base);
      r(tx, ty, 17, 1, shade(base, 1.04)); r(tx, ty, 1, 17, shade(base, 1.03));
      r(tx, ty + 17, 18, 1, shade(base, 0.9)); r(tx + 17, ty, 1, 18, shade(base, 0.92));
      const n = hash(col, row);
      if (n % 11 === 0) r(tx + 3 + n % 9, ty + 4 + (n >> 4) % 9, 4, 1, 'rgba(110,70,40,.13)');
      if (n % 13 === 5) r(tx + 6 + (n >> 3) % 6, ty + 10 + (n >> 6) % 5, 2, 1, 'rgba(110,70,40,.1)');
      if (n % 17 === 3) r(tx + 2 + (n >> 2) % 12, ty + 2 + (n >> 5) % 12, 1, 1, 'rgba(255,255,255,.55)');
    }
  r(0, 124, 640, 2, 'rgba(60,30,20,.2)'); r(0, 126, 640, 2, 'rgba(60,30,20,.12)'); r(0, 128, 640, 2, 'rgba(60,30,20,.06)');
  // cocina: baldosas grises más grandes
  r(304, 124, 336, 48, '#7f8c8d');
  for (let ty = 124; ty < 172; ty += 24) for (let tx = 304; tx < 640; tx += 24) {
    const w = Math.min(23, 640 - tx), base = ((tx - 304) / 24 + (ty - 124) / 24) % 2 ? '#9aa8ab' : '#a5b2b5';
    r(tx, ty, w, 23, base); r(tx, ty, w, 1, shade(base, 1.1)); r(tx, ty, 1, 23, shade(base, 1.06)); r(tx, ty + 22, w, 1, shade(base, 0.9));
  }
  r(304, 124, 336, 2, 'rgba(30,20,20,.18)');
}

// ---------- Ventana ----------
function paintWindowFrame() {   // el marco va en el fondo cacheado; los vidrios quedan transparentes
  const f = '#6b4423', fl = '#8a5a30', fd = '#4a2e17';
  RCTX.clearRect(28, 24, 80, 52);
  r(24, 20, 88, 4, f); r(24, 76, 88, 4, f); r(24, 20, 4, 60, f); r(108, 20, 4, 60, f);
  r(66, 24, 4, 52, f); r(28, 48, 80, 4, f);
  r(24, 20, 88, 1, fl); r(24, 20, 1, 60, fl); r(66, 24, 1, 52, fl); r(28, 48, 80, 1, fl);
  r(111, 20, 1, 60, fd); r(24, 79, 88, 1, fd); r(69, 24, 1, 52, fd); r(28, 51, 80, 1, fd);
  for (const [px, py, pw, ph] of [[28, 24, 38, 24], [70, 24, 38, 24], [28, 52, 38, 24], [70, 52, 38, 24]]) {
    r(px, py, pw, 1, 'rgba(0,0,0,.25)'); r(px, py + 1, 1, ph - 1, 'rgba(0,0,0,.2)');
    for (let i = 0; i < 7; i++) r(px + pw - 14 + i, py + ph - 4 - i * 2, 2, 2, 'rgba(255,255,255,.16)');
  }
  r(20, 78, 96, 6, '#5d4037'); r(20, 78, 96, 1, '#8d6e63'); r(20, 83, 96, 1, '#3e2723');
  r(22, 84, 92, 2, 'rgba(0,0,0,.22)');
  const se = curSeason();
  if (se && se.id === 'invierno') {   // escarcha en las esquinas de los vidrios
    for (const [px, py] of [[28, 24], [70, 24], [28, 52], [70, 52]]) for (let i = 0; i < 6; i++) { r(px, py + 23 - i, 6 - i, 1, 'rgba(255,255,255,.35)'); r(px + 32 + i, py, 6 - i, 1, 'rgba(255,255,255,.3)'); }
  } else if (se && (se.id === 'primavera' || se.id === 'verano')) {   // macetas con flores en el alféizar
    for (const [fx, fc] of [[30, se.id === 'verano' ? '#ff9f43' : '#ff6fb5'], [96, '#f7c548']]) {
      r(fx, 72, 10, 6, '#b5653a'); r(fx, 72, 10, 1, '#d4814f');
      r(fx + 4, 66, 2, 6, '#2e7d32'); r(fx + 1, 68, 3, 2, '#43a047'); r(fx + 6, 67, 3, 2, '#43a047');
      r(fx + 1, 64, 3, 3, fc); r(fx + 6, 63, 3, 3, fc); r(fx + 4, 61, 2, 2, '#ffffff');
    }
  }
  // bandó rojo con volados
  r(22, 15, 92, 1, '#4e342e');
  r(22, 16, 92, 7, '#c0392b'); r(22, 16, 92, 1, '#e74c3c');
  for (let x = 22; x < 114; x += 8) { ell(x, 19, 8, 8, '#c0392b'); r(x + 2, 25, 4, 1, '#f4f1ea'); r(x + 7, 17, 1, 8, '#a93226'); }
}
// Lo que se ve por la ventana: cielo, ciudad, vereda, gente y clima
function drawWindowView(h) {
  const night = h >= 20.5, wid = S.weather, t = performance.now();
  sky(28, 24, 80, 52, h);
  if (night) {
    for (const [sx, sy] of [[36, 30], [52, 34], [92, 40], [76, 28], [100, 31], [44, 42]]) r(sx, sy, 1, 1, '#ffffff');
    ell(86, 27, 10, 10, '#f5f6fa'); ell(89, 26, 9, 9, skyColor(h)[0]);
  } else if (wid === 'sol' || wid === 'calor') {
    ell(80, 27, 18, 18, 'rgba(255,255,200,.25)'); ell(84, 31, 10, 10, wid === 'calor' ? '#ff9f43' : '#fff176'); r(86, 32, 3, 2, '#ffffff');
  }
  if (wid === 'nube' || wid === 'lluvia') {
    const o = (t / 120) % 120, c = wid === 'lluvia' ? '#8e9aa6' : '#eef2f4', cs = wid === 'lluvia' ? '#6f7b87' : '#c9d3da';
    cloud(16 + o * 0.5 % 100, 27, 30, c, cs); cloud(60 + (o * 0.35) % 60, 33, 26, c, cs);
  }
  // ciudad al fondo
  const bc = night ? '#262c48' : h >= 19 ? '#7d6283' : '#9db4c6', bw = night ? '#ffe08a' : '#c9dbe8';
  for (const [x, y, w] of [[28, 54, 12], [40, 47, 10], [50, 57, 14], [64, 49, 9], [73, 55, 12], [85, 45, 10], [95, 51, 13]]) {
    r(x, y, w, 70 - y, bc); r(x, y, w, 1, shade(bc, 1.15));
    for (let wy = y + 3; wy < 66; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 4) if (!night || hash(wx, wy) % 3) r(wx, wy, 2, 2, bw);
  }
  r(28, 70, 80, 6, '#b8ab9c'); r(28, 70, 80, 1, '#d2c7ba');
  drawPassersby(h);
  if (wid === 'lluvia') {
    const o = Math.floor(t / 70) % 50;
    for (let i = 0; i < 16; i++) r(28 + ((i * 13 + o * 3) % 79), 24 + ((i * 7 + o * 5) % 48), 1, 3, '#9fd3ff');
  }
  if (wid === 'frio') for (let i = 0; i < 12; i++) r(28 + ((i * 17 + Math.floor(t / 300)) % 78), 24 + ((i * 11 + Math.floor(t / 140)) % 50), 2, 2, '#ffffff');
  const se = curSeason();
  if (se && se.id === 'otono' && !night) {   // hojas que caen
    for (let i = 0; i < 6; i++) {
      const k = (t / (2600 + i * 400) + i * 0.17) % 1, lx = 28 + ((i * 23 + Math.floor(k * 40)) % 76), ly = 24 + Math.floor(k * 50);
      r(lx + Math.round(Math.sin(k * 12 + i) * 2), ly, 2, 2, ['#e67e22', '#c0392b', '#d4a017'][i % 3]);
    }
  }
}

// ---------- Cartel, pizarra, lámparas, comandas y estantes ----------
function paintSign() {
  const neon = S.decor >= 3;
  r(134, 52, 142, 2, 'rgba(0,0,0,.25)');
  bevel(132, 20, 144, 32, '#3e2723', '#5d4037', '#2b1a14');
  r(136, 24, 136, 24, neon ? '#1a0f2e' : '#6d4c41');
  if (!neon) for (let y = 27; y < 48; y += 4) r(136, y, 136, 1, '#5f4035');
  else for (let x = 140; x < 272; x += 8) r(x, 24, 1, 24, '#221438');
  for (const [bx, by] of [[134, 22], [272, 22], [134, 48], [272, 48]]) r(bx, by, 2, 2, '#a1887f');
}
function drawSignText() {
  const neon = S.decor >= 3, blink = Math.sin(performance.now() / 300) > -0.8;
  if (neon && blink) {   // halo de neón alrededor de cada letra
    cx.globalAlpha = 0.35;
    for (const [dx, dy] of DIRS) { ptext('PIZZERIA', 173 + dx, 26 + dy, '#ff4fa3', null); ptext('PIXEL', 185 + dx, 38 + dy, '#4fe3ff', null); }
    cx.globalAlpha = 1;
  }
  ptext('PIZZERIA', 173, 26, neon ? (blink ? '#ff4fa3' : '#7a2550') : '#f7c548', neon ? '#5b0e36' : '#2a1710');
  ptext('PIXEL', 185, 38, neon ? '#4fe3ff' : '#fbefd5', neon ? '#0e3b5b' : '#2a1710');
}
function paintBoard() {
  r(138, 108, 58, 2, 'rgba(0,0,0,.22)');
  bevel(136, 64, 60, 44, '#7b5236', '#9c6b47', '#5a3a26');
  r(140, 68, 52, 34, '#263530');
  for (const [x, y, w] of [[143, 70, 14, 0], [170, 96, 18, 0], [150, 84, 8, 0]]) r(x, y, w, 2, 'rgba(255,255,255,.06)');
  r(138, 102, 56, 4, '#5d4037'); r(138, 102, 56, 1, '#8d6e63');
  r(150, 101, 6, 1, '#fbefd5'); r(160, 101, 4, 1, '#f7c548');
}
// Pizarra: la pizza del menú que lleva el ingrediente de moda (o la primera)
function drawBoardMenu() {
  const hot = S.trend && S.menu.find(m => m.ing[S.trend]);
  const featured = hot || S.menu[0];
  drawPizza(144, 71, featured.id);
  ptext('$' + featured.price, 162, 75, '#fbefd5', null);
  ptext(hot ? tr('MODA') : 'MENU', 147, 89, hot ? '#f7c548' : '#dfe6e9', null);
}
// Lámparas colgantes del salón (entre la ventana y el cartel, y junto a la cocina)
const LAMPS = [62, 143];
function paintLamp(x) {   // campana de chapa esmaltada
  r(x - 1, 0, 2, 24, '#2d3436'); r(x - 2, 24, 4, 4, '#3e2723');
  for (let j = 0; j < 11; j++) {
    const d = (10.5 - j) / 11, half = Math.round(12 * Math.sqrt(1 - d * d)), y = 27 + j;
    r(x - half, y, half * 2, 1, '#2e7d6b'); r(x - half, y, 2, 1, '#55a892'); r(x + half - 3, y, 3, 1, '#1f5a4c');
  }
  r(x - 6, 29, 3, 1, '#7fc8b4'); r(x - 12, 38, 24, 2, '#e8e0cd'); r(x - 12, 39, 24, 1, '#bfb6a2');
}
function drawLampBulbs(h) {
  const on = phase === 'day' && h >= 18.5;
  for (const lx of LAMPS) { const x = X2(lx); r(x - 4, 40, 8, 2, on ? '#ffe08a' : '#b2bec3'); r(x - 2, 42, 4, 1, on ? '#fff6cf' : '#95a5a6'); }
}
// Riel de comandas: un papelito por pedido pendiente (se ve cuánto trabajo tiene la cocina)
function paintTicket(rush) {   // 14x22
  const paper = rush ? '#ffeaa7' : '#fdfefe';
  r(5, 0, 4, 5, '#636e72'); r(5, 0, 4, 1, '#95a5a6');
  r(0, 5, 14, 16, paper); r(13, 5, 1, 16, shade(paper, 0.88));
  r(2, 8, 10, 1, '#b2bec3'); r(2, 11, 8, 1, '#b2bec3'); r(2, 14, 10, 1, '#b2bec3'); r(2, 17, 6, 1, '#e17055');
  for (let k = 0; k < 14; k += 2) r(k, 21, 1, 1, paper);
}
function drawTickets() {
  if (phase !== 'day' || !R) return;
  const n = R.orders.length + R.cooks.filter(k => k.order).length, shown = Math.min(n, 12), rush = n >= 8;
  const tk = stamp('comanda' + rush, 14, 22, () => paintTicket(rush));
  for (let i = 0; i < shown; i++) paste(tk, 376 + i * 20, 4);
  if (n > 12) ptext('+' + (n - 12), 600, 28, '#e74c3c', null);
}
// Estantes con frascos y bolsas de harina donde todavía no hay horno
function paintShelves() {
  const jars = ['#d63031', '#6ab04c', '#fdcb6e', '#e17055', '#a29bfe', '#2d3436'];
  for (let i = Math.max(1, S.ovens); i < 4; i++) {
    const x = X2(ovenX(i));
    for (const sy of [62, 92]) {
      r(x + 4, sy, 52, 3, '#a1887f'); r(x + 4, sy, 52, 1, '#c8b3a6'); r(x + 4, sy + 3, 52, 1, '#6d4c41');
      for (const bx of [x + 8, x + 48]) { r(bx, sy + 4, 2, 5, '#6d4c41'); r(bx + 2, sy + 4, 2, 2, '#6d4c41'); }
    }
    for (let j = 0; j < 4; j++) {
      const jx = x + 7 + j * 12, c = jars[(i * 2 + j) % jars.length];
      r(jx, 51, 9, 11, 'rgba(220,235,240,.55)'); r(jx + 1, 54, 7, 8, c); r(jx + 1, 54, 7, 1, shade(c, 1.2));
      r(jx, 48, 9, 3, '#b2bec3'); r(jx, 48, 9, 1, '#dfe6e9'); r(jx + 1, 52, 1, 9, 'rgba(255,255,255,.55)'); r(jx + 3, 56, 4, 3, '#fbefd5');
    }
    for (const [bx, w] of [[x + 8, 16], [x + 26, 14]]) {
      r(bx + 3, 76, w - 6, 3, '#e8e0cd'); r(bx, 78, w, 14, '#f5f0e1'); r(bx, 78, w, 2, '#e3dccb'); r(bx + w - 2, 80, 2, 12, '#d9d0bc');
      r(bx + 4, 84, w - 8, 3, '#c0392b');
    }
    r(x + 44, 80, 9, 12, '#c0392b'); r(x + 44, 80, 9, 2, '#b2bec3'); r(x + 45, 84, 7, 4, '#f7c548'); r(x + 52, 80, 1, 12, '#8e2323');
  }
}
// Decoración: plantas grandes, guirnalda de luces y cuadros
function paintWallPlant(x, y) {
  r(x - 2, y + 30, 20, 4, '#c97a4a'); r(x - 2, y + 30, 20, 1, '#e0925d');
  for (let j = 0; j < 18; j++) r(x + (j >> 3), y + 34 + j, 16 - (j >> 3) * 2, 1, j % 4 ? '#a0522d' : '#b05f35');
  r(x + 1, y + 34, 2, 14, '#b9693c');
  ell(x - 7, y + 10, 30, 22, '#2e7d32'); ell(x - 3, y + 2, 22, 18, '#388e3c'); ell(x + 2, y - 2, 12, 12, '#43a047');
  for (const [lx, ly] of [[0, 6], [6, 1], [11, 8], [-3, 14], [5, 12], [15, 16], [9, 20]]) r(x + lx, y + ly, 3, 1, '#66bb6a');
  for (const [lx, ly] of [[-5, 24], [3, 26], [13, 27], [18, 22]]) r(x + lx, y + ly, 3, 1, '#1b5e20');
}
const garlandY = x => 4 + Math.round(4 * Math.sin(Math.PI * (x % 60) / 60));
function drawGarland() {   // 5 cuadros de colores que se van turnando
  const t = Math.floor(performance.now() / 400) % 5;
  paste(stamp('guirnalda' + t, 300, 14, () => {
    const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'];
    for (let i = 0; i < 37; i++) {
      const bx = 3 + i * 8, by = garlandY(bx) + 1;
      r(bx, by, 3, 1, '#555555'); r(bx, by + 1, 3, 4, cols[(i + t) % 5]); r(bx, by + 1, 1, 1, '#ffffff');
    }
  }), 0, 0);
}
function paintPictures() {
  for (const [y, kind] of [[58, 0], [86, 1]]) {
    r(234, y + 24, 28, 2, 'rgba(0,0,0,.2)');
    bevel(232, y, 28, 24, '#d4a017', '#f7c548', '#a87c10');
    r(235, y + 3, 22, 18, kind ? '#fab1a0' : '#74b9ff');
    if (!kind) { ell(233, y + 12, 16, 14, '#27ae60'); ell(243, y + 14, 16, 12, '#1e8449'); r(235, y + 19, 22, 2, '#1e8449'); ell(249, y + 5, 5, 5, '#fff176'); }
    else { r(235, y + 15, 22, 6, '#e17055'); drawPizza(239, y + 5, 'pepe'); }
  }
}

// ---------- Terreno vacío (antes de la obra) ----------
function paintGrass(x0, y0, w, h) {
  r(x0, y0, w, h, '#7cb342');
  for (let y = y0 + 2; y < y0 + h; y += 6)
    for (let x = x0 + ((y >> 1) % 2 ? 0 : 5); x < x0 + w - 2; x += 10) {
      const n = hash(x, y) % 23;
      if (n < 5) { r(x, y, 1, 3, '#558b2f'); r(x + 2, y + 1, 1, 2, '#558b2f'); }
      else if (n < 8) r(x, y, 2, 1, '#9ccc65');
      else if (n === 9) { r(x, y, 2, 2, '#fff59d'); r(x + 1, y + 1, 1, 1, '#f9a825'); }
      else if (n === 10) r(x, y, 2, 2, '#f8bbd0');
    }
}
function paintBricks(x, y) {
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) {
    const bx = x + j * 18 + i * 9, by = y - i * 8;
    r(bx, by, 17, 7, (i + j) % 2 ? '#c0392b' : '#a93226'); r(bx, by, 17, 1, '#e0574a'); r(bx + 16, by, 1, 7, '#7d2318');
  }
}
function drawLotSky(h) {
  const night = h >= 20.5, t = performance.now();
  sky(0, 0, AW, 124, h);
  if (night) {
    for (const [x, y] of [[60, 16], [192, 28], [284, 10], [400, 24], [464, 8], [600, 32], [130, 44], [540, 50]]) r(x, y, 2, 2, '#ffffff');
    ell(560, 14, 18, 18, '#f5f6fa'); ell(566, 12, 16, 16, skyColor(h)[0]);
  } else if (S.weather === 'sol' || S.weather === 'calor') { ell(548, 10, 30, 30, 'rgba(255,255,200,.25)'); ell(554, 16, 18, 18, '#fff176'); }
  for (let i = 0; i < 3; i++) {
    const x = Math.round((t / (700 + i * 300) + i * 240) % 760) - 80, y = 12 + i * 14;
    cloud(x, y, 44 + i * 6, night ? '#3d4466' : '#ffffff', night ? '#323856' : '#dfe8ee');
  }
}
function paintLot(night) {   // cacheado: el cielo queda transparente
  // edificios lejos
  for (const [x, y, w, h, c] of [[160, 52, 60, 72, '#9aa5b1'], [224, 68, 44, 56, '#8a96a3'], [372, 44, 52, 80, '#9aa5b1'], [428, 60, 60, 64, '#8a96a3']]) {
    r(x, y, w, h, c); r(x, y, w, 2, shade(c, 1.12)); r(x + w - 3, y, 3, h, shade(c, 0.86));
    for (let wy = y + 8; wy < y + h - 8; wy += 12) for (let wx = x + 6; wx < x + w - 8; wx += 12) r(wx, wy, 5, 7, night && hash(wx, wy) % 3 ? '#ffe08a' : '#c7d3dd');
  }
  // casa vecina con techo de tejas
  r(0, 36, 140, 88, '#c9b79c'); r(0, 36, 140, 3, '#a89880'); r(136, 36, 4, 88, '#b3a184');
  for (let x = -4; x < 148; x += 8) { ell(x, 26, 10, 10, '#b5523b'); r(x + 2, 27, 3, 1, '#d4705a'); }
  r(0, 34, 146, 3, '#8e3a28');
  for (const wx of [16, 60, 104]) {
    bevel(wx, 56, 24, 28, '#5d4037'); r(wx + 2, 58, 20, 24, night ? '#ffd166' : '#7ec8e3'); r(wx + 11, 58, 2, 24, '#5d4037'); r(wx + 2, 69, 20, 2, '#5d4037');
    if (!night) r(wx + 3, 59, 3, 8, 'rgba(255,255,255,.35)');
    r(wx - 2, 84, 28, 4, '#6d4c41'); for (let i = 0; i < 6; i++) r(wx + i * 4, 81, 3, 3, i % 2 ? '#e84393' : '#f7c548');
  }
  // edificio de ladrillo a la derecha
  r(500, 20, 140, 104, '#a0522d');
  for (let y = 20; y < 124; y += 10) { r(500, y, 140, 1, '#8b4513'); for (let x = 500 + (y % 20 ? 0 : 12); x < 640; x += 24) r(x, y, 1, 10, '#8b4513'); }
  r(500, 20, 140, 2, '#b86a3f');
  for (const wx of [516, 568, 608]) { bevel(wx, 40, 20, 24, '#3e2723'); r(wx + 2, 42, 16, 20, night ? '#ffd166' : '#9fd3ea'); r(wx + 2, 51, 16, 2, '#3e2723'); }
  // cerco de madera
  r(0, 100, 640, 3, '#6d4c41'); r(0, 112, 640, 3, '#6d4c41');
  for (let x = 0; x < 640; x += 16) {
    r(x + 2, 96, 12, 28, '#a1887f'); r(x + 4, 94, 8, 2, '#a1887f'); r(x + 6, 92, 4, 2, '#a1887f');
    r(x + 2, 96, 1, 28, '#bcaaa4'); r(x + 13, 96, 1, 28, '#8d6e63'); r(x + 6, 92, 2, 1, '#bcaaa4');
  }
  r(0, 122, 640, 2, 'rgba(40,30,10,.18)');
  // pasto, camino desde la vereda y materiales de obra
  paintGrass(0, 124, 640, 236);
  r(0, 204, 140, 36, '#b39b80'); r(0, 204, 140, 2, '#c9b496'); r(0, 238, 140, 2, '#8d7b68');
  for (let x = 4; x < 136; x += 9) r(x + (x % 4), 212 + (x % 3) * 7, 3, 2, '#8d7b68');
  paintBricks(508, 340);
  ell(64, 318, 84, 50, '#e0c98a'); ell(82, 322, 40, 14, '#ead7a2'); r(64, 352, 84, 8, '#d4bb78');
  r(118, 296, 2, 28, '#8d6e63'); r(114, 322, 10, 8, '#95a5a6'); r(114, 322, 10, 1, '#cfd8dc');
  for (let i = 0; i < 3; i++) { r(428 + i * 4, 344 - i * 6, 56, 5, '#c8a26b'); r(428 + i * 4, 344 - i * 6, 56, 1, '#e0bd85'); r(483 + i * 4, 344 - i * 6, 1, 5, '#8d6e63'); }
  // cartel de la futura pizzería
  shadow(240, 272, 160, 10);
  for (const px of [256, 380]) { r(px, 224, 4, 52, '#5d4037'); r(px, 224, 1, 52, '#795548'); }
  bevel(232, 180, 176, 52, '#3e2723', '#5d4037', '#2b1a14');
  r(236, 184, 168, 44, '#fdfefe'); r(236, 226, 168, 2, '#d5dbdb');
  const l1 = tr('PROXIMAMENTE'), l2 = 'PIZZERIA PIXEL';
  ptext(l1, 320 - Math.round(textW(l1) / 2), 192, '#c0392b', null);
  ptext(l2, 320 - Math.round(textW(l2) / 2), 210, '#2d3436', null);
  drawPizza(244, 199, 'muzza'); drawPizza(382, 199, 'muzza');
}

// Parte del salón que todavía no se construyó: pasto con cinta de obra y caballete con el precio
function paintForRent(lc) {
  const x0 = lc * 18, y0 = (GY0 + (GR0 + 1) * TILE) * 2, w = (GC - lc) * 18, h = AH - y0;
  paintGrass(x0, y0, w, h);
  paintBricks(x0 + w - 56, AH - 10);
  for (let y = y0; y < AH; y += 8) { r(x0, y, 3, 4, '#f1c40f'); r(x0, y + 4, 3, 4, '#2d3436'); }
  for (let x = x0; x < x0 + w; x += 8) { r(x, y0, 4, 3, '#f1c40f'); r(x + 4, y0, 4, 3, '#2d3436'); }
  const label = tr('AMPLIAR'), next = AREA[S.area + 1], price = next ? fmt(next.cost) : '';
  const bw = Math.max(textW(label), textW(price)) + 12, bx = Math.round(x0 + (w - bw) / 2), by = y0 + 14;
  shadow(bx, by + 44, bw, 6);
  r(bx + 6, by + 30, 2, 18, '#5d4037'); r(bx + bw - 8, by + 30, 2, 18, '#5d4037');
  r(bx - 2, by - 2, bw + 4, 34, '#2d3436'); r(bx, by, bw, 30, '#fdfefe'); r(bx, by + 28, bw, 2, '#d5dbdb');
  ptext(label, bx + Math.round((bw - textW(label)) / 2), by + 4, '#c0392b', null);
  if (price) ptext(price, bx + Math.round((bw - textW(price)) / 2), by + 16, '#2d3436', null);
}
// Marca punteada donde va algo que todavía falta instalar
function drawSlot(x, y, w, h, label) {
  for (let i = 0; i < w; i += 8) { r(x + i, y, 4, 2, '#f7c548'); r(x + i, y + h - 2, 4, 2, '#f7c548'); }
  for (let i = 0; i < h; i += 8) { r(x, y + i, 2, 4, '#f7c548'); r(x + w - 2, y + i, 2, 4, '#f7c548'); }
  if (!label) return;
  const tw = textW(label), lx = x + Math.round((w - tw) / 2), ly = y + Math.round(h / 2) - 5;
  r(lx - 4, ly - 4, tw + 8, 18, '#2d3436'); r(lx - 4, ly - 4, tw + 8, 1, '#4b5658');
  ptext(label, lx, ly, '#f7c548', null);
}

// ---------- Puertas, estacionamiento, heladera y mostrador (quietos) ----------
function paintDoor() {
  r(0, 192, 12, 58, '#3e2723'); r(0, 192, 12, 2, '#5d4037');
  r(2, 196, 8, 50, '#7b5236'); r(2, 196, 8, 1, '#9c6b47'); r(9, 196, 1, 50, '#5a3a26');
  r(3, 200, 6, 18, '#6d4730'); r(3, 222, 6, 20, '#6d4730'); r(7, 218, 2, 4, '#f7c548');
  r(12, 214, 14, 34, '#7f5539'); r(12, 214, 14, 1, '#9c6b47');
  for (let y = 217; y < 246; y += 4) r(13, y, 12, 2, '#6b4530');
}
function paintParking() {
  r(564, 304, 76, 56, '#cfc6b3');
  for (let i = 0; i < 30; i++) { const n = hash(i, 7); r(566 + n % 60, 308 + (n >> 6) % 48, 2, 1, '#bdb3a0'); }
  r(564, 304, 76, 2, '#f1c40f');
  for (let x = 568; x < 628; x += 12) r(x, 357, 6, 2, '#f1c40f');
  r(630, 296, 10, 64, '#3e2723'); r(632, 300, 6, 56, '#6d4c41'); r(632, 300, 6, 1, '#8d6e63');
  for (let y = 304; y < 356; y += 6) r(632, y, 6, 1, '#5d4037');
}
function paintFridge() {
  if (S.fridge < 0) return;
  if (S.fridge === 0) {   // heladerita
    shadow(310, 112, 34, 6);
    bevel(314, 72, 26, 44, '#ecf0f1', '#ffffff', '#b8c4c8');
    r(314, 87, 26, 1, '#b2bec3'); r(334, 76, 2, 8, '#95a5a6'); r(334, 91, 2, 14, '#95a5a6');
    r(316, 116, 4, 2, '#636e72'); r(334, 116, 4, 2, '#636e72'); r(318, 94, 6, 5, '#f7c548');
  } else if (S.fridge === 1) {   // heladera alta con freezer
    shadow(308, 112, 38, 6);
    bevel(312, 44, 30, 72, '#ecf0f1', '#ffffff', '#b8c4c8');
    r(312, 68, 30, 1, '#b2bec3'); r(337, 50, 2, 10, '#95a5a6'); r(337, 74, 2, 18, '#95a5a6');
    r(316, 78, 6, 6, '#e74c3c'); r(317, 79, 2, 1, '#ff7b6b'); r(324, 82, 5, 7, '#fdcb6e'); r(316, 52, 8, 4, '#74b9ff');
    r(314, 116, 4, 2, '#636e72'); r(336, 116, 4, 2, '#636e72');
  } else {   // cámara de acero de dos puertas
    shadow(302, 112, 52, 6);
    bevel(306, 36, 44, 80, '#a4b0be', '#c8d1d6', '#7f8c8d');
    r(308, 38, 40, 76, '#b2bec3');
    for (let y = 40; y < 112; y += 3) r(309, y, 38, 1, '#aab6bb');
    r(327, 38, 2, 76, '#7f8c8d'); r(322, 66, 2, 16, '#2d3436'); r(332, 66, 2, 16, '#2d3436');
    r(311, 42, 14, 9, '#1e272e'); ptext('-4', 313, 44, '#74b9ff', null, 1);
    r(309, 104, 38, 8, '#95a5a6'); r(309, 104, 38, 1, '#dfe6e9');
  }
}
function paintCounter() {
  r(300, 200, 340, 4, 'rgba(40,20,10,.2)');
  r(300, 172, 340, 6, '#d9a066'); r(300, 172, 340, 1, '#f0c38e'); r(300, 177, 340, 1, '#a8703f');
  r(300, 178, 340, 22, '#8f563b');
  for (let x = 304; x < 636; x += 42) {
    r(x, 181, 38, 16, '#9a6043'); r(x, 181, 38, 1, '#7a4630'); r(x, 181, 1, 16, '#7a4630'); r(x, 196, 38, 1, '#b07655'); r(x + 37, 181, 1, 16, '#b07655');
  }
  r(300, 198, 340, 2, '#5d3a28');
}
// Lo de arriba del mostrador (se dibuja delante de los cocineros)
function drawCounterItems() {
  if (!S.built.mostrador) return;
  for (const x of S.registers > 1 ? [314, 366] : [314]) {
    bevel(x, 160, 24, 12, '#34495e', '#4a6580', '#22313f');
    r(x + 2, 152, 14, 8, '#22313f'); r(x + 3, 153, 12, 5, '#1e272e'); r(x + 4, 155, 8, 2, '#2ecc71');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) r(x + 3 + i * 4, 163 + j * 3, 3, 2, '#bdc3c7');
    r(x + 18, 162, 4, 6, '#e74c3c');
  }
  if (S.delivery) {   // teléfono rojo (suena con los pedidos de delivery)
    const ring = R.phoneT > 0, sx = ring ? (Math.floor(performance.now() / 50) % 2 ? 2 : -2) : 0;
    bevel(560 + sx, 162, 20, 10, '#c0392b', '#e74c3c', '#8e2323');
    ell(566 + sx, 163, 8, 7, '#fbefd5'); r(569 + sx, 166, 2, 1, '#2d3436');
    r(558 + sx, 156, 24, 5, ring ? '#ff7675' : '#e74c3c'); r(558 + sx, 156, 24, 1, '#ff9f9a'); r(558 + sx, 159, 4, 4, '#c0392b'); r(578 + sx, 159, 4, 4, '#c0392b');
    if (ring) ptext('RING', 552, 140, '#f7c548');
  }
  // cajas de pizza: pedidos listos para delivery (o pila decorativa)
  const boxes = Math.max(3, Math.min(6, R.deliv.length + (R.bulk && !R.bulk.over ? R.bulk.done : 0)));
  for (let i = 0; i < boxes; i++) {
    const ready = i < R.deliv.length, y = 166 - i * 6, c = ready ? '#ffeaa7' : (i % 2 ? '#d7ccc8' : '#efebe9');
    r(596, y, 32, 6, c); r(596, y, 32, 1, shade(c, 1.08)); r(596, y + 5, 32, 1, shade(c, 0.8)); r(627, y, 1, 6, shade(c, 0.85));
    r(608, y + 2, 8, 2, ready ? '#e17055' : '#c0392b');
  }
}

// ---------- Mesas y muebles del salón ----------
function paintTable() {   // sprite de 64x34 con el centro de la mesa en (32, 13)
  const w1 = '#c58a52', w2 = '#a86f3f', w3 = '#7d4f2c', w4 = '#5d3a20';
  for (const ox of [2, 54]) {
    r(ox, 1, 8, 2, w1); r(ox, 1, 8, 1, '#ddb07a');
    r(ox, 3, 2, 9, w2); r(ox + 6, 3, 2, 9, w3); r(ox + 2, 6, 4, 2, w2);
    r(ox - 1, 11, 10, 3, w1); r(ox - 1, 11, 10, 1, '#ddb07a'); r(ox - 1, 14, 10, 2, w3);
    r(ox, 16, 2, 12, w4); r(ox + 6, 16, 2, 12, w4);
  }
  r(30, 17, 4, 11, '#4e342e'); r(30, 17, 1, 11, '#6d4c41');
  r(24, 27, 16, 3, '#3e2723'); r(24, 27, 16, 1, '#5d4037');
  for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) r(14 + i * 4, 5 + j * 4, 4, 4, (i + j) % 2 ? '#d63a2c' : '#f6f1e7');
  for (let i = 0; i < 9; i++) r(14 + i * 4, 5, 4, 1, i % 2 ? '#e8604f' : '#ffffff');
  for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) r(12 + i * 4, 13 + j * 3, 4, 3, (i + j) % 2 ? '#b02e22' : '#dcd5c8');
  for (let i = 0; i < 20; i++) r(12 + i * 2, 19, 1, 1, i % 2 ? '#b02e22' : '#dcd5c8');
}
function drawTableAt(x, y) {   // centro de la mesa en píxeles de arte
  shadow(x - 24, y + 11, 48, 9); shadow(x - 32, y + 12, 14, 5); shadow(x + 18, y + 12, 14, 5);
  cx.drawImage(sprite('mesa', 64, 34, paintTable), x - 32, y - 13);
}
function drawPlate(x, y) {   // plato sucio con una mosca
  ell(x, y, 14, 6, '#bdc3c7'); ell(x + 1, y, 12, 5, '#ecf0f1');
  r(x + 4, y + 2, 2, 1, '#d68910'); r(x + 8, y + 1, 2, 1, '#d68910'); r(x + 6, y + 3, 1, 1, '#a0522d');
  const f = Math.floor(performance.now() / 120);
  r(x + 4 + (f % 3) * 2, y - 5 - (f % 2) * 2, 2, 1, '#2d3436');
}
function paintPlanta() {   // 24x32; la baldosa empieza en (3, 12)
  r(5, 20, 14, 3, '#c97a4a'); r(5, 20, 14, 1, '#e0925d');
  for (let j = 0; j < 8; j++) r(6 + (j >> 2), 23 + j, 12 - (j >> 2) * 2, 1, j % 3 ? '#a0522d' : '#b05f35');
  r(7, 23, 2, 6, '#b9693c');
  ell(2, 8, 20, 13, '#2e7d32'); ell(5, 3, 14, 12, '#388e3c'); ell(8, 0, 8, 9, '#43a047');
  for (const [lx, ly] of [[6, 6], [12, 3], [15, 9], [4, 12], [10, 10], [17, 14]]) r(lx, ly, 2, 1, '#66bb6a');
  for (const [lx, ly] of [[3, 16], [9, 17], [16, 18]]) r(lx, ly, 3, 1, '#1b5e20');
}
function paintFarol() {   // 16x48; la baldosa empieza en (1, 30)
  r(5, 42, 10, 4, '#2d3436'); r(5, 42, 10, 1, '#4b5658');
  r(9, 14, 2, 28, '#2d3436'); r(9, 14, 1, 28, '#4b5658');
  r(4, 2, 12, 2, '#2d3436'); r(9, 0, 2, 2, '#2d3436'); r(5, 4, 10, 10, '#2d3436'); r(5, 14, 10, 1, '#2d3436');
}
function paintBebidas() {   // 36x52; la baldosa empieza en (0, 14)
  bevel(2, 2, 32, 48, '#d63031', '#ff6b5b', '#9e2121');
  r(3, 3, 30, 7, '#f4f1ea'); r(6, 5, 24, 3, '#d63031'); r(8, 6, 4, 1, '#f4f1ea'); r(14, 6, 6, 1, '#f4f1ea'); r(22, 6, 6, 1, '#f4f1ea');
  r(6, 12, 24, 34, '#9fd3ff'); r(6, 12, 24, 1, '#5aa0d8');
  const cols = ['#e17055', '#00b894', '#fdcb6e', '#6c5ce7', '#e84393'];
  for (let row = 0; row < 3; row++) {
    r(6, 21 + row * 11, 24, 1, '#b2bec3');
    for (let i = 0; i < 5; i++) { const c = cols[(i + row) % 5], bx = 8 + i * 4, by = 14 + row * 11; r(bx, by, 3, 7, c); r(bx + 1, by - 1, 1, 1, c); r(bx, by + 1, 1, 4, shade(c, 1.3)); }
  }
  r(27, 24, 2, 12, '#dfe6e9'); r(7, 13, 2, 30, 'rgba(255,255,255,.35)');
  r(4, 50, 4, 2, '#2d3436'); r(28, 50, 4, 2, '#2d3436');
}
function paintTele() {   // 36x36; la baldosa empieza en (0, 18)
  r(12, 24, 12, 10, '#4e342e'); r(12, 24, 2, 10, '#6d4c41');
  r(6, 32, 24, 4, '#3e2723'); r(6, 32, 24, 1, '#5d4037');
  bevel(0, 0, 36, 26, '#2d3436', '#4b5658', '#1e2326');
  r(28, 23, 2, 1, '#e74c3c');
}
function paintRocola() {   // 36x62; la baldosa empieza en (0, 26)
  ell(4, 2, 28, 22, '#7d3c98'); r(4, 13, 28, 45, '#7d3c98');
  r(5, 13, 2, 44, '#9b59b6'); r(29, 13, 3, 45, '#5b2c6f'); ell(8, 5, 20, 16, '#3c1450'); r(8, 13, 20, 11, '#3c1450');
  r(10, 27, 16, 9, '#2d3436'); ell(13, 28, 10, 7, '#111111'); r(17, 31, 2, 1, '#e74c3c');
  r(8, 39, 20, 15, '#2d3436'); for (let k = 0; k < 5; k++) r(9, 41 + k * 3, 18, 1, '#636e72');
  r(4, 25, 28, 1, '#f7c548'); r(4, 37, 28, 1, '#f7c548');
  r(3, 56, 30, 4, '#4a235a'); r(3, 56, 30, 1, '#6c3483');
}
// Muebles del salón (también se usa para la vista previa del editor)
function drawItem(it) {
  const x = it.c * 18, y = (GY0 + it.r * TILE) * 2, now = performance.now();
  const night = phase === 'day' && R && hourNow() >= 19.5;
  if (it.t === 'mesa') drawTableAt(x + 36, y + 18);
  else if (it.t === 'planta') { shadow(x + 3, y + 14, 14, 5); cx.drawImage(sprite('planta', 24, 32, paintPlanta), x - 3, y - 12); }
  else if (it.t === 'farol') {
    shadow(x + 3, y + 13, 12, 4);
    if (night) { cx.fillStyle = 'rgba(255,220,120,.16)'; cx.fillRect(x - 16, y - 32, 50, 52); }
    cx.drawImage(sprite('farol', 16, 48, paintFarol), x - 1, y - 30);
    r(x + 6, y - 24, 6, 8, night ? '#ffe08a' : '#dfe6e9'); r(x + 6, y - 24, 2, 8, night ? '#fff6cf' : '#ffffff');
  } else if (it.t === 'bebidas') { shadow(x, y + 32, 36, 7); cx.drawImage(sprite('bebidas', 36, 52, paintBebidas), x, y - 14); }
  else if (it.t === 'tele') {
    shadow(x + 4, y + 15, 28, 5);
    cx.drawImage(sprite('tele', 36, 36, paintTele), x, y - 18);
    const sx = x + 2, sy = y - 16;
    if (S.event === 'partido') {
      r(sx, sy, 32, 22, '#27ae60'); for (let i = 0; i < 32; i += 8) r(sx + i, sy, 4, 22, '#2ecc71');
      r(sx + 15, sy, 2, 22, '#dfe6e9'); ell(sx + 12, sy + 7, 8, 8, '#dfe6e9'); ell(sx + 13, sy + 8, 6, 6, '#2ecc71');
      const b = Math.floor(now / 150) % 24;
      r(sx + 4 + b, sy + 10, 2, 2, '#ffffff'); r(sx + 8, sy + 5, 2, 3, '#74b9ff'); r(sx + 24, sy + 13, 2, 3, '#e74c3c'); r(sx + 18, sy + 6, 2, 3, '#74b9ff');
    } else {
      const f = Math.floor(now / 700) % 2;
      r(sx, sy, 32, 22, f ? '#0984e3' : '#2e86de'); r(sx, sy + 14, 32, 8, f ? '#0a6fc2' : '#1e6fbf');
      r(sx + 4, sy + 4, 10, 6, '#ffeaa7'); r(sx + 18, sy + 5, 10, 2, '#dff9fb'); r(sx + 18, sy + 9, 7, 2, '#dff9fb');
    }
    r(sx, sy, 32, 1, 'rgba(255,255,255,.25)');
  } else if (it.t === 'rocola') {
    shadow(x + 2, y + 31, 32, 6);
    cx.drawImage(sprite('rocola', 36, 62, paintRocola), x, y - 26);
    const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'], f = Math.floor(now / 200);
    for (let i = 0; i < 5; i++) r(x + 10 + i * 4, y - 18 + Math.abs(2 - i), 3, 18 - Math.abs(2 - i), cols[(i + f) % 5]);
    if (phase === 'day') {
      const k = (now / 40) % 40, nx = x + 30 + Math.sin(now / 300) * 4;
      r(nx, y - 30 - k, 3, 3, '#ffd740'); r(nx + 2, y - 36 - k, 1, 6, '#ffd740'); r(nx + 3, y - 36 - k, 2, 1, '#ffd740');
    }
  }
}
function drawTable(ti) {
  const tb = R.tables[ti], x = X2(tb.px), y = X2(tb.py);
  drawTableAt(x, y);
  if (phase === 'day' && hourNow() >= 19.5) {   // velita en la mesa a la noche
    cx.fillStyle = 'rgba(255,200,90,.16)'; cx.fillRect(x - 24, y - 28, 48, 36);
    r(x - 2, y - 13, 4, 6, '#f5f6fa'); r(x + 1, y - 13, 1, 6, '#dfe6e9');
    const fl = Math.floor(performance.now() / 180) % 2;
    r(x - 1, y - 18 - fl, 2, 4, '#f9ca24'); r(x - 1, y - 16, 2, 2, '#ff9f43');
  }
  for (let side = 0; side < 2; side++) {
    const seat = R.seats[tb.seats[side]];
    if (!seat) continue;
    const px = side ? x + 2 : x - 16;
    if (seat.dirty) drawPlate(px, y - 6);
    else if (seat.occ && seat.occ.state === 'eating') {
      const c = seat.occ;
      ell(px - 1, y - 6, 16, 7, '#ecf0f1');
      drawPizza(px, y - 11, c.order.id);
      if (c.eat < 8) { r(px + 7, y - 11, 7, 7, '#ecf0f1'); }
      if (c.eat < 3) { r(px, y - 11, 7, 7, '#ecf0f1'); r(px + 7, y - 4, 7, 7, '#ecf0f1'); }
    }
  }
}

// ---------- Fondo completo de cada cuadro ----------
function drawBackground(h) {
  if (!S.built.local) { drawLotSky(h); cx.drawImage(bgLayer(h), 0, 0); return; }
  drawWindowView(h);
  cx.drawImage(bgLayer(h), 0, 0);
  drawClockHands(h);
  drawTickets();
  drawLampBulbs(h);
  drawSignText();
  drawBoardMenu();
  if (S.decor >= 2) drawGarland();
}

// Atardecer cálido; de noche todo más oscuro salvo donde hay luz (lámparas, cocina, velas, faroles, neón).
// La máscara de luz se arma en un canvas aparte solo cuando cambia (cae la noche, cambia el salón) y se pega en cada cuadro.
const LIGHT = document.createElement('canvas');
LIGHT.width = AW; LIGHT.height = AH;
const LCTX = LIGHT.getContext('2d');
let lightKey = '';
function drawLighting(h) {
  const dusk = clamp((h - 17.5) / 2, 0, 1), night = clamp((h - 19.5) / 1.5, 0, 1);
  if (dusk > 0 && night < 1) { cx.fillStyle = `rgba(255,140,60,${(dusk * (1 - night) * 0.1).toFixed(3)})`; cx.fillRect(0, 0, AW, AH); }
  if (night <= 0) return;
  const key = Math.round(night * 40) + '|' + bgKey + '|' + S.layout.map(it => it.t + it.c + '.' + it.r).join();
  if (key !== lightKey) {
    lightKey = key;
    const g = LCTX, n = Math.round(night * 40) / 40;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, AW, AH);
    g.fillStyle = `rgba(10,6,30,${(0.5 * n).toFixed(3)})`;
    g.fillRect(0, 0, AW, AH);
    g.globalCompositeOperation = 'destination-out';
    // tres anillos por luz: el borde queda escalonado, como pixel art
    const hole = (x, y, rad, k = 1) => { for (const [f, a] of [[1, 0.3], [0.7, 0.55], [0.42, 0.85]]) { g.fillStyle = `rgba(0,0,0,${a * k})`; g.beginPath(); g.arc(x, y, rad * f, 0, Math.PI * 2); g.fill(); } };
    const warm = [];
    if (S.built.local) {
      g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(300, 0, 340, 200);   // la cocina tiene tubo de luz
      for (const lx of LAMPS) { const x = X2(lx); hole(x, 40, 20); hole(x, 256, 116, 0.9); warm.push([x, 240, 92]); }
      for (const tb of R.tables) { const x = X2(tb.px), y = X2(tb.py) - 12; hole(x, y, 26); warm.push([x, y, 20]); }
      for (const it of S.layout) if (it.t === 'farol') { const x = it.c * 18 + 9, y = (GY0 + it.r * TILE) * 2 - 20; hole(x, y, 40); warm.push([x, y, 28]); }
      if (S.decor >= 3) hole(204, 36, 60, 0.6);
    }
    // un toque cálido encima de cada luz
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(255,170,80,${(0.07 * n).toFixed(3)})`;
    for (const [x, y, rad] of warm) { g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); }
  }
  cx.drawImage(LIGHT, 0, 0);
}
