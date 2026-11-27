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

function drawBackground(h) {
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
  r(0, 58, 320, 4, '#4e342e');   // zócalo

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

  // Pizarra con la pizza de moda (o la más barata)
  r(68, 32, 30, 22, '#5d4037'); r(70, 34, 26, 18, '#2d3436');
  const featured = S.trend || S.unlocked[0];
  drawPizza(72, 35, featured);
  ptext('$' + S.prices[featured], 81, 37, '#fbefd5', null);
  ptext(S.trend ? 'MODA' : 'MENU', 74, 45, S.trend ? '#f7c548' : '#dfe6e9', null);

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

  // Piso del salón (damero)
  for (let y = 62; y < 180; y += 9)
    for (let x = 0; x < 320; x += 9)
      r(x, y, 9, 9, (x / 9 + (y - 62) / 9) % 2 ? '#f3e5c8' : '#e3c9a8');
  // Piso de la cocina
  r(152, 62, 168, 26, '#95a5a6');
  for (let x = 152; x < 320; x += 12) r(x, 62, 1, 26, '#7f8c8d');
  for (let y = 62; y < 88; y += 12) r(152, y, 168, 1, '#7f8c8d');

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
  r(150, 86, 170, 3, '#d9a066'); r(150, 89, 170, 11, '#8f563b');
  for (let x = 156; x < 320; x += 20) r(x, 91, 1, 7, '#6e4130');
  r(150, 99, 170, 1, '#5d3a28');
  // Caja registradora
  r(157, 79, 12, 7, '#34495e'); r(158, 80, 10, 2, '#2ecc71'); r(160, 83, 6, 2, '#bdc3c7');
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

function drawTable(t) {
  const { x, y } = tablePos(t);
  r(x - 15, y - 2, 4, 9, '#6d4c41'); r(x - 15, y - 6, 4, 4, '#795548');
  r(x + 11, y - 2, 4, 9, '#6d4c41'); r(x + 11, y - 6, 4, 4, '#795548');
  r(x - 1, y + 2, 2, 7, '#4e342e'); r(x - 4, y + 8, 8, 1, '#4e342e');
  r(x - 9, y - 4, 18, 7, '#ecf0f1');
  for (let yy = 0; yy < 7; yy += 2) for (let xx = (yy / 2) % 2 ? 0 : 2; xx < 18; xx += 4) r(x - 9 + xx, y - 4 + yy, 2, 2, '#c0392b');
  r(x - 9, y + 3, 18, 1, '#bdc3c7');
  for (let side = 0; side < 2; side++) {
    const seat = R.seats[t * 2 + side];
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
