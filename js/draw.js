'use strict';
/* =========================================================
   Dibujo del local: paredes, piso, muebles, mesas
   ========================================================= */

function skyColor(h) {
  if (h < 17) return ['#7ec8e3', '#b3e5fc'];
  if (h < 19) return ['#f39c6b', '#f8c291'];
  if (h < 20.5) return ['#8e5a9b', '#e17055'];
  return ['#141a33', '#1e2a4a'];
}

// ---------- Luces, cocina y detalles ----------
// Lámparas colgantes del salón (entre la ventana y el cartel, y junto a la cocina)
const LAMPS = [62, 143];
function drawLamps(h) {
  const on = phase === 'day' && h >= 18.5;
  for (const x of LAMPS) {
    r(x, 0, 1, 14, '#2d3436');
    r(x - 4, 14, 9, 2, '#4e342e'); r(x - 5, 16, 11, 3, '#6d4c41'); r(x - 5, 16, 11, 1, '#8d6e63');
    r(x - 2, 19, 5, 1, on ? '#ffe08a' : '#b2bec3');
  }
}
// Riel de comandas: un papelito por pedido pendiente (se ve cuánto trabajo tiene la cocina)
function drawTickets() {
  r(186, 3, 132, 1, '#7f8c8d');
  if (phase !== 'day' || !R) return;
  const n = R.orders.length + R.cooks.filter(k => k.order).length, shown = Math.min(n, 12);
  for (let i = 0; i < shown; i++) {
    const x = 188 + i * 10, rush = n >= 8;
    r(x + 2, 2, 3, 2, '#636e72');
    r(x, 4, 7, 8, rush ? '#ffeaa7' : '#fdfefe');
    r(x + 1, 6, 5, 1, '#b2bec3'); r(x + 1, 8, 4, 1, '#b2bec3'); r(x + 1, 10, 5, 1, '#e17055');
  }
  if (n > 12) ptext('+' + (n - 12), 300, 14, '#e74c3c', null);
}
// Estantes con frascos y bolsas de harina donde todavía no hay horno
function drawShelves() {
  const jars = ['#e17055', '#fdcb6e', '#6ab04c', '#d63031', '#a29bfe'];
  for (let i = Math.max(1, S.ovens); i < 4; i++) {
    const x = ovenX(i);
    r(x + 2, 31, 26, 2, '#8d6e63'); r(x + 2, 46, 26, 2, '#8d6e63');
    r(x + 3, 33, 1, 2, '#5d4037'); r(x + 26, 33, 1, 2, '#5d4037'); r(x + 3, 48, 1, 2, '#5d4037'); r(x + 26, 48, 1, 2, '#5d4037');
    for (let j = 0; j < 4; j++) { const c = jars[(i * 2 + j) % jars.length]; r(x + 4 + j * 6, 26, 4, 5, c); r(x + 4 + j * 6, 25, 4, 1, '#dfe6e9'); r(x + 5 + j * 6, 27, 1, 2, 'rgba(255,255,255,.35)'); }
    r(x + 5, 39, 8, 7, '#f5f0e1'); r(x + 6, 40, 6, 1, '#d7ccc8'); r(x + 15, 40, 8, 6, '#efe6d2'); r(x + 16, 41, 6, 1, '#d7ccc8');
  }
}
// Atardecer cálido; de noche todo más oscuro salvo donde hay luz (lámparas, cocina, velas, faroles, neón)
const LIGHT = document.createElement('canvas');
LIGHT.width = W; LIGHT.height = H;
const LCTX = LIGHT.getContext('2d');
function drawLighting(h) {
  const dusk = clamp((h - 17.5) / 2, 0, 1), night = clamp((h - 19.5) / 1.5, 0, 1);
  if (dusk > 0 && night < 1) { cx.fillStyle = `rgba(255,140,60,${(dusk * (1 - night) * 0.1).toFixed(3)})`; cx.fillRect(0, 0, W, H); }
  if (night <= 0) return;
  const g = LCTX;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, W, H);
  g.fillStyle = `rgba(10,6,30,${(0.5 * night).toFixed(3)})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  // tres anillos por luz: el borde queda escalonado, como pixel art
  const hole = (x, y, rad, k = 1) => { for (const [f, a] of [[1, 0.3], [0.7, 0.55], [0.42, 0.85]]) { g.fillStyle = `rgba(0,0,0,${a * k})`; g.beginPath(); g.arc(x, y, rad * f, 0, Math.PI * 2); g.fill(); } };
  const warm = [];
  if (S.built.local) {
    g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(150, 0, 170, 100);   // la cocina tiene tubo de luz
    for (const x of LAMPS) { hole(x, 20, 10); hole(x, 128, 58, 0.9); warm.push([x, 120, 46]); }
    for (const tb of R.tables) { hole(tb.px, tb.py - 6, 13); warm.push([tb.px, tb.py - 6, 10]); }
    for (const it of S.layout) if (it.t === 'farol') { hole(it.c * TILE + 4, GY0 + it.r * TILE - 10, 20); warm.push([it.c * TILE + 4, GY0 + it.r * TILE - 10, 14]); }
    if (S.decor >= 3) hole(102, 18, 30, 0.6);
  }
  cx.drawImage(LIGHT, 0, 0);
  // un toque cálido encima de cada luz
  cx.globalCompositeOperation = 'lighter';
  cx.fillStyle = `rgba(255,170,80,${(0.05 * night).toFixed(3)})`;
  for (const [x, y, rad] of warm) { cx.beginPath(); cx.arc(x, y, rad, 0, Math.PI * 2); cx.fill(); }
  cx.globalCompositeOperation = 'source-over';
}

// Pasto con matas (terreno sin construir)
function drawGrass(x0, y0, w, h) {
  r(x0, y0, w, h, '#7cb342');
  for (let y = y0 + 2; y < y0 + h; y += 6)
    for (let x = x0 + ((y % 12) ? 0 : 3); x < x0 + w; x += 9) {
      const n = (x * 13 + y * 7) % 17;
      if (n < 4) r(x, y, 2, 1, '#689f38'); else if (n === 5) r(x + 1, y, 1, 2, '#8bc34a');
    }
}
// Pila de ladrillos de obra
function drawBricks(x, y) {
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) r(x + j * 10 + i * 5, y - i * 5, 9, 4, (i + j) % 2 ? '#c0392b' : '#a93226');
}
// Marca punteada donde va algo que todavía falta instalar
function drawSlot(x, y, w, h, label) {
  for (let i = 0; i < w; i += 4) { r(x + i, y, 2, 1, '#f7c548'); r(x + i, y + h - 1, 2, 1, '#f7c548'); }
  for (let i = 0; i < h; i += 4) { r(x, y + i, 1, 2, '#f7c548'); r(x + w - 1, y + i, 1, 2, '#f7c548'); }
  if (!label) return;
  const lx = x + Math.round((w - textW(label)) / 2), ly = y + Math.round(h / 2) - 2;
  r(lx - 2, ly - 2, textW(label) + 4, 9, '#2d3436');
  ptext(label, lx, ly, '#f7c548', null);
}
// Terreno vacío (antes de la obra): cielo, casas vecinas, cerco, pasto, materiales y el cartel de la futura pizzería
function drawLot(h) {
  const [s1, s2] = skyColor(h), night = h >= 20.5, t = performance.now();
  r(0, 0, W, 34, s1); r(0, 34, W, 28, s2);
  if (night) for (const [x, y] of [[30, 8], [96, 14], [142, 5], [200, 12], [232, 4], [300, 16]]) r(x, y, 1, 1, '#fff');
  for (let i = 0; i < 3; i++) {   // nubes que pasan
    const x = Math.round((t / (700 + i * 300) + i * 120) % 380) - 40, y = 7 + i * 7, c = night ? '#3d4466' : '#ffffff';
    r(x, y, 22, 4, c); r(x + 5, y - 3, 11, 3, c);
  }
  // edificios lejos y casas vecinas
  r(80, 26, 30, 36, '#9aa5b1'); r(112, 34, 22, 28, '#8a96a3'); r(186, 22, 26, 40, '#9aa5b1'); r(214, 30, 30, 32, '#8a96a3');
  for (let y = 30; y < 58; y += 8) for (const x of [84, 92, 100, 190, 198, 206, 218, 230]) r(x, y, 3, 4, night ? '#ffe08a' : '#c7d3dd');
  r(0, 18, 70, 44, '#c9b79c'); r(0, 18, 70, 2, '#a89880');
  for (const wx of [8, 30, 52]) { r(wx, 28, 12, 14, '#5d4037'); r(wx + 1, 29, 10, 12, night ? '#ffd166' : '#7ec8e3'); r(wx + 6, 29, 1, 12, '#5d4037'); }
  r(250, 10, 70, 52, '#a0522d');
  for (let y = 10; y < 62; y += 5) r(250, y, 70, 1, '#8b4513');
  for (const wx of [258, 284, 304]) { r(wx, 20, 10, 12, '#3e2723'); r(wx + 1, 21, 8, 10, night ? '#ffd166' : '#9fd3ea'); }
  // cerco de madera al fondo
  r(0, 50, W, 12, '#8d6e63');
  for (let x = 0; x < W; x += 8) { r(x, 48, 6, 14, '#a1887f'); r(x, 48, 6, 1, '#bcaaa4'); }
  r(0, 54, W, 2, '#6d4c41');
  // pasto, el camino desde la vereda y los materiales de obra
  drawGrass(0, 62, W, H - 62);
  r(0, 102, 70, 18, '#a1887f');
  for (let x = 0; x < 70; x += 7) r(x + 2, 106 + (x % 3) * 3, 3, 1, '#8d6e63');
  drawBricks(254, 168);
  r(36, 168, 36, 12, '#e0c98a'); r(42, 163, 24, 5, '#e0c98a'); r(48, 159, 12, 4, '#ead7a2');
  // cartel de la futura pizzería
  r(128, 112, 2, 26, '#5d4037'); r(190, 112, 2, 26, '#5d4037');
  r(116, 90, 88, 26, '#3e2723'); r(118, 92, 84, 22, '#fdfefe');
  const l1 = tr('PROXIMAMENTE'), l2 = 'PIZZERIA PIXEL';
  ptext(l1, 160 - Math.round(textW(l1) / 2), 96, '#c0392b', null);
  ptext(l2, 160 - Math.round(textW(l2) / 2), 105, '#2d3436', null);
}

// Parte del salón que todavía no se construyó: terreno con cinta de obra y cartel con el precio de la ampliación
function drawForRent(lc) {
  const x0 = lc * TILE, y0 = GY0 + (GR0 + 1) * TILE, w = (GC - lc) * TILE, h = H - y0;
  drawGrass(x0, y0, w, h);
  drawBricks(x0 + w - 26, H - 6);
  // cinta de peligro en el borde
  for (let y = y0; y < H; y += 4) { r(x0, y, 2, 2, '#f1c40f'); r(x0, y + 2, 2, 2, '#2d3436'); }
  for (let x = x0; x < x0 + w; x += 4) { r(x, y0, 2, 1, '#f1c40f'); r(x + 2, y0, 2, 1, '#2d3436'); }
  // cartel en un caballete
  const label = tr('AMPLIAR'), next = AREA[S.area + 1];
  const price = next ? fmt(next.cost) : '';
  const bw = Math.max(textW(label), textW(price)) + 6, bx = Math.round(x0 + (w - bw) / 2), by = y0 + 7;
  r(bx + 3, by + 15, 1, 9, '#5d4037'); r(bx + bw - 4, by + 15, 1, 9, '#5d4037');   // patas
  r(bx - 1, by - 1, bw + 2, 17, '#2d3436'); r(bx, by, bw, 15, '#fdfefe');
  r(bx, by + 14, bw, 1, '#d5dbdb');
  ptext(label, bx + 3, by + 2, '#c0392b', null);
  if (price) ptext(price, bx + Math.round((bw - textW(price)) / 2), by + 8, '#2d3436', null);
}

function drawBackground(h) {
  if (!S.built.local) { drawLot(h); return; }
  // Pared del salón (ladrillo)
  r(0, 0, 150, 62, '#8e4a36');
  for (let y = 0; y < 62; y += 5) {
    r(0, y, 150, 1, '#6e3526');
    for (let x = (y / 5) % 2 ? 0 : 8; x < 150; x += 16) r(x, y, 1, 5, '#6e3526');
  }
  // Pared de la cocina (azulejos)
  r(150, 0, 170, 62, '#e8eef0');
  for (let y = 0; y < 62; y += 8) r(150, y, 170, 1, '#b9c6cc');
  for (let x = 150; x < 320; x += 8) r(x, 0, 1, 62, '#b9c6cc');
  r(150, 0, 2, 62, '#5d4037');
  drawClock(h);
  drawShelves();
  drawTickets();
  r(0, 58, 320, 4, '#4e342e');   // zócalo
  drawLamps(h);

  // Ventana con el cielo según la hora y el clima
  const [s1, s2] = skyColor(h);
  r(12, 10, 44, 30, '#5d3a1a');
  r(14, 12, 40, 26, s1); r(14, 26, 40, 12, s2);
  const wid = S.weather;
  if (h >= 20.5) { r(20, 15, 1, 1, '#fff'); r(33, 18, 1, 1, '#fff'); r(46, 14, 1, 1, '#fff'); r(26, 22, 1, 1, '#fff'); r(44, 16, 3, 3, '#f5f6fa'); }
  else if (wid === 'sol' || wid === 'calor') r(42, 15, 5, 5, wid === 'calor' ? '#ff9f43' : '#fff176');
  if (wid === 'nube' || wid === 'lluvia') { r(18, 15, 12, 4, '#dfe6e9'); r(21, 13, 6, 2, '#dfe6e9'); r(38, 18, 12, 4, '#b2bec3'); }
  if (wid === 'lluvia') {
    const o = Math.floor(performance.now() / 90) % 6;
    for (let i = 0; i < 10; i++) r(15 + ((i * 7 + o) % 38), 20 + ((i * 5 + o * 2) % 16), 1, 2, '#74b9ff');
  }
  if (wid === 'frio') for (let i = 0; i < 8; i++) r(16 + ((i * 9 + Math.floor(performance.now() / 300)) % 36), 14 + ((i * 7) % 22), 1, 1, '#fff');
  r(33, 12, 2, 26, '#5d3a1a'); r(14, 24, 40, 2, '#5d3a1a');
  r(10, 39, 48, 3, '#4e342e');

  // Cartel del local
  const neon = S.decor >= 3;
  r(66, 10, 72, 16, '#3e2723');
  r(67, 11, 70, 14, neon ? '#1a0f2e' : '#5d4037');
  const blink = Math.sin(performance.now() / 300) > -0.8;
  ptext('PIZZERIA', 86, 13, neon ? (blink ? '#ff4fa3' : '#7a2550') : '#f7c548', neon ? '#5b0e36' : '#000');
  ptext('PIXEL', 92, 19, neon ? '#4fe3ff' : '#fbefd5', neon ? '#0e3b5b' : '#000');

  // Pizarra: la pizza del menú que lleva el ingrediente de moda (o la primera)
  r(68, 32, 30, 22, '#5d4037'); r(70, 34, 26, 18, '#2d3436');
  const hot = S.trend && S.menu.find(m => m.ing[S.trend]);
  const featured = hot || S.menu[0];
  drawPizza(72, 35, featured.id);
  ptext('$' + featured.price, 81, 37, '#fbefd5', null);
  ptext(hot ? tr('MODA') : 'MENU', 74, 45, hot ? '#f7c548' : '#dfe6e9', null);

  // Decoración
  if (S.decor >= 1) {
    for (const px of [104, 138]) {
      r(px, 48, 8, 10, '#a0522d'); r(px - 1, 47, 10, 2, '#8b4513');
      r(px - 2, 38, 12, 9, '#27ae60'); r(px, 35, 8, 4, '#2ecc71'); r(px + 2, 33, 4, 3, '#27ae60');
    }
  }
  if (S.decor >= 2) {
    const t = Math.floor(performance.now() / 400);
    const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'];
    r(0, 2, 150, 1, '#333');
    for (let i = 0; i < 37; i++) r(2 + i * 4, 3 + (i % 2), 2, 2, cols[(i + t) % 5]);
  }
  if (S.decor >= 3) {
    r(116, 29, 14, 12, '#d4a017'); r(118, 31, 10, 8, '#74b9ff'); r(120, 35, 6, 4, '#27ae60');
    r(116, 43, 14, 12, '#d4a017'); r(118, 45, 10, 8, '#fab1a0'); drawPizza(119, 45, 'pepe');
  }

  // Piso del salón (damero con algo de desgaste y la sombra de la pared)
  for (let y = 62; y < 180; y += 9)
    for (let x = 0; x < 320; x += 9) {
      r(x, y, 9, 9, (x / 9 + (y - 62) / 9) % 2 ? '#f3e5c8' : '#e3c9a8');
      const n = (x * 7 + y * 13) % 31;
      if (n === 0) r(x + 2, y + 3, 4, 1, 'rgba(110,70,40,.14)');
      else if (n === 9) r(x + 5, y + 6, 2, 1, 'rgba(110,70,40,.10)');
    }
  r(0, 62, 152, 2, 'rgba(60,30,20,.12)');
  // Piso de la cocina
  r(152, 62, 168, 26, '#95a5a6');
  for (let x = 152; x < 320; x += 12) r(x, 62, 1, 26, '#7f8c8d');
  for (let y = 62; y < 88; y += 12) r(152, y, 168, 1, '#7f8c8d');
  // Parte del salón que todavía no alquilaste
  const lc = AREA[S.area].cols;
  if (lc < GC) drawForRent(lc);

  if (!S.built.mostrador) drawSlot(150, 86, 170, 14, tr('MOSTRADOR'));
  if (S.ovens < 1) drawSlot(ovenX(0), 28, 30, 30, tr('HORNO'));
  if (S.fridge < 0) drawSlot(155, 34, 17, 25, '');

  // Puerta de entrada y felpudo
  r(0, 98, 5, 26, '#3e2723'); r(1, 100, 3, 22, '#6d4c41'); r(3, 110, 1, 2, '#f7c548');
  r(5, 108, 6, 16, '#7f5539');

  // Estacionamiento y puerta de las motos
  if (S.delivery) {
    r(282, 152, 38, 28, '#cfc6b3');
    for (let x = 284; x < 316; x += 6) r(x, 179, 3, 1, '#f1c40f');
    r(282, 152, 38, 1, '#f1c40f');
    r(315, 148, 5, 32, '#3e2723'); r(316, 150, 3, 28, '#6d4c41');
  }
}

function drawFridge() {
  if (S.fridge < 0) return;
  if (S.fridge === 0) {
    r(157, 36, 13, 22, '#ecf0f1'); r(157, 36, 13, 1, '#bdc3c7'); r(157, 44, 13, 1, '#bdc3c7');
    r(167, 39, 1, 3, '#7f8c8d'); r(167, 47, 1, 5, '#7f8c8d'); r(158, 57, 11, 1, '#7f8c8d');
  } else if (S.fridge === 1) {
    r(156, 22, 15, 36, '#ecf0f1'); r(156, 22, 15, 1, '#bdc3c7'); r(156, 34, 15, 1, '#bdc3c7');
    r(168, 26, 1, 5, '#7f8c8d'); r(168, 38, 1, 9, '#7f8c8d'); r(157, 57, 13, 1, '#7f8c8d');
    r(159, 40, 3, 3, '#e74c3c');
  } else {
    r(153, 18, 22, 40, '#95a5a6'); r(155, 20, 18, 36, '#b2bec3');
    for (let y = 22; y < 56; y += 6) r(155, y, 18, 1, '#a4b0be');
    r(170, 32, 2, 8, '#2d3436'); r(156, 21, 6, 2, '#dff9fb'); r(165, 50, 5, 2, '#dff9fb');
    ptext('-4', 157, 26, '#74b9ff', null);
  }
}

function drawCounter() {
  if (!S.built.mostrador) return;
  r(150, 86, 170, 3, '#d9a066'); r(150, 89, 170, 11, '#8f563b');
  for (let x = 156; x < 320; x += 20) r(x, 91, 1, 7, '#6e4130');
  r(150, 99, 170, 1, '#5d3a28');
  // Caja registradora
  for (const x of S.registers > 1 ? [157, 183] : [157]) { r(x, 79, 12, 7, '#34495e'); r(x + 1, 80, 10, 2, '#2ecc71'); r(x + 3, 83, 6, 2, '#bdc3c7'); }
  // Teléfono (suena con los pedidos de delivery)
  if (S.delivery) {
    const ring = R.phoneT > 0, sx = ring ? (Math.floor(performance.now() / 50) % 2 ? 1 : -1) : 0;
    r(280 + sx, 82, 10, 4, '#c0392b'); r(279 + sx, 79, 12, 3, ring ? '#ff7675' : '#e74c3c');
    if (ring) ptext('RING', 276, 70, '#f7c548');
  }
  // Cajas: pedidos listos para delivery (o pila decorativa)
  const boxes = Math.max(3, Math.min(6, R.deliv.length + (R.bulk && !R.bulk.over ? R.bulk.done : 0)));
  for (let i = 0; i < boxes; i++) {
    const ready = i < R.deliv.length;
    r(298, 82 - i * 3, 16, 3, ready ? '#ffeaa7' : (i % 2 ? '#d7ccc8' : '#efebe9'));
    r(298, 82 - i * 3, 16, 1, ready ? '#e17055' : '#bcaaa4');
  }
}

function drawPlate(x, y) {
  r(x, y, 7, 3, '#ecf0f1'); r(x + 1, y + 3, 5, 1, '#bdc3c7');
  r(x + 2, y + 1, 1, 1, '#d68910'); r(x + 4, y, 1, 1, '#d68910'); r(x + 5, y + 2, 1, 1, '#a0522d');
  const f = Math.floor(performance.now() / 120);
  r(x + 2 + (f % 3), y - 3 - (f % 2), 1, 1, '#2d3436');   // mosca
}

function drawTableAt(x, y) {
  r(x - 15, y - 2, 4, 9, '#6d4c41'); r(x - 15, y - 6, 4, 4, '#795548');
  r(x + 11, y - 2, 4, 9, '#6d4c41'); r(x + 11, y - 6, 4, 4, '#795548');
  r(x - 1, y + 2, 2, 7, '#4e342e'); r(x - 4, y + 8, 8, 1, '#4e342e');
  r(x - 9, y - 4, 18, 7, '#ecf0f1');
  for (let yy = 0; yy < 7; yy += 2) for (let xx = (yy / 2) % 2 ? 0 : 2; xx < 18; xx += 4) r(x - 9 + xx, y - 4 + yy, 2, 2, '#c0392b');
  r(x - 9, y + 3, 18, 1, '#bdc3c7');
}

// Muebles del salón (también se usa para la vista previa del editor)
function drawItem(it) {
  const x = it.c * TILE, y = GY0 + it.r * TILE, now = performance.now();
  const night = phase === 'day' && R && hourNow() >= 19.5;
  if (it.t === 'mesa') drawTableAt(x + 18, y + 9);
  else if (it.t === 'planta') {
    r(x + 2, y + 4, 5, 5, '#a0522d'); r(x + 1, y + 3, 7, 2, '#8b4513');
    r(x + 1, y - 1, 7, 4, '#27ae60'); r(x + 3, y - 4, 3, 3, '#2ecc71'); r(x, y, 2, 2, '#2ecc71'); r(x + 7, y - 1, 2, 2, '#1e8449');
  } else if (it.t === 'farol') {
    if (night) { cx.fillStyle = 'rgba(255,220,120,.18)'; cx.fillRect(x - 8, y - 16, 25, 26); }
    r(x + 2, y + 6, 5, 2, '#2d3436'); r(x + 4, y - 8, 1, 14, '#2d3436');
    r(x + 2, y - 13, 5, 5, '#2d3436'); r(x + 3, y - 12, 3, 3, night ? '#ffeaa7' : '#dfe6e9');
  } else if (it.t === 'bebidas') {
    r(x + 1, y - 6, 16, 24, '#d63031'); r(x + 1, y - 6, 16, 3, '#ffffff');
    r(x + 3, y - 2, 12, 17, '#74b9ff');
    const cols = ['#e17055', '#00b894', '#fdcb6e', '#6c5ce7'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) r(x + 4 + i * 3, y + row * 5, 2, 4, cols[(i + row) % 4]);
    r(x + 13, y + 4, 1, 5, '#dfe6e9');
  } else if (it.t === 'tele') {
    r(x + 6, y + 3, 6, 5, '#4e342e'); r(x + 3, y + 7, 12, 2, '#4e342e');
    r(x, y - 9, 18, 13, '#2d3436');
    if (S.event === 'partido') {
      r(x + 1, y - 8, 16, 11, '#27ae60'); r(x + 9, y - 8, 1, 11, '#dfe6e9');
      const b = Math.floor(now / 150) % 12; r(x + 3 + b, y - 4, 2, 2, '#fff'); r(x + 5, y - 6, 1, 2, '#74b9ff'); r(x + 12, y - 2, 1, 2, '#e74c3c');
    } else r(x + 1, y - 8, 16, 11, Math.floor(now / 700) % 2 ? '#0984e3' : '#74b9ff');
  } else if (it.t === 'rocola') {
    r(x + 2, y - 10, 14, 28, '#6c3483'); r(x + 4, y - 12, 10, 2, '#6c3483');
    const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff'], f = Math.floor(now / 200);
    for (let i = 0; i < 4; i++) r(x + 3 + i * 3, y - 8, 2, 8, cols[(i + f) % 4]);
    r(x + 4, y + 2, 10, 8, '#2d3436');
    for (let yy = y + 3; yy < y + 10; yy += 2) r(x + 5, yy, 8, 1, '#636e72');
    if (phase === 'day') { const k = (now / 40) % 20; r(x + 14 + Math.sin(now / 300) * 2, y - 14 - k, 2, 2, '#ffd740'); r(x + 15 + Math.sin(now / 300) * 2, y - 17 - k, 1, 3, '#ffd740'); }
  }
}

function drawTable(ti) {
  const tb = R.tables[ti], x = tb.px, y = tb.py;
  drawTableAt(x, y);
  if (phase === 'day' && hourNow() >= 19.5) {   // velita en la mesa a la noche
    cx.fillStyle = 'rgba(255,200,90,.16)'; cx.fillRect(x - 12, y - 14, 24, 18);
    r(x - 1, y - 7, 2, 3, '#f5f6fa'); r(x - 1, y - 9 - (Math.floor(performance.now() / 180) % 2), 2, 2, '#f9ca24');
  }
  for (let side = 0; side < 2; side++) {
    const seat = R.seats[tb.seats[side]];
    if (!seat) continue;
    const px = side ? x + 1 : x - 8;
    if (seat.dirty) drawPlate(px, y - 3);
    else if (seat.occ && seat.occ.state === 'eating') {
      const c = seat.occ;
      drawPizza(px, y - 5, c.order.id);
      if (c.eat < 8) r(px, y - 5, 4, 7, '#ecf0f1');
      if (c.eat < 3) r(px, y - 5, 7, 7, '#ecf0f1');
    }
  }
}
