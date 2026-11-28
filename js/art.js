'use strict';
/* =========================================================
   Arte: herramientas de pixel art, personas, retratos y logo.
   Todo se dibuja en "píxeles de arte" (640x360: el doble de la lógica).
   ========================================================= */

const OUTLINE = '#2a1b22';
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function withCtx(g, fn) { const prev = RCTX; RCTX = g; try { fn(); } finally { RCTX = prev; } }
// Agranda un canvas sin suavizar (para imágenes de la interfaz que después el navegador achica parejo)
function upscale(src, k) {
  const big = makeCanvas(src.width * k, src.height * k), g = big.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(src, 0, 0, big.width, big.height);
  return big;
}
// Dibuja con paint() en un canvas aparte y le agrega un contorno oscuro de 1 px
function outlined(w, h, paint, col = OUTLINE) {
  const a = makeCanvas(w, h);
  withCtx(a.getContext('2d'), paint);
  const b = makeCanvas(w, h), g = b.getContext('2d');
  for (const [dx, dy] of DIRS) g.drawImage(a, dx, dy);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = col;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(a, 0, 0);
  return b;
}
// Muebles y objetos quietos: se pintan una vez (con contorno) y quedan guardados
const SPR = {};
const sprite = (key, w, h, paint) => SPR[key] || (SPR[key] = outlined(w, h, paint));
// Dibujos chicos que se repiten igual (textos, pizzas, globitos, sombras): se pintan una vez y después se pegan.
// Pegar una imagen es mucho más rápido que cientos de rectangulitos por cuadro.
let STAMP = {}, stampN = 0;
function stamp(key, w, h, paint) {
  let c = STAMP[key];
  if (!c) {
    if (++stampN > 600) { STAMP = {}; stampN = 1; }   // textos que cambian (plata, horas): que no crezca sin fin
    c = STAMP[key] = makeCanvas(Math.max(1, w), Math.max(1, h));
    withCtx(c.getContext('2d'), paint);
  }
  return c;
}
// Pega un stamp en el canvas actual (el principal o el que esté pintando withCtx)
const paste = (c, x, y) => (RCTX || cx).drawImage(c, Math.round(x), Math.round(y));

const shadeCache = {};
function shade(hex, k = 0.75) {
  const key = hex + k;
  if (shadeCache[key]) return shadeCache[key];
  const n = parseInt(hex.slice(1), 16);
  const ch = s => clamp(Math.round(((n >> s) & 255) * k), 0, 255);
  return (shadeCache[key] = '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1));
}
// Elipse rellena dentro del rectángulo (x, y, w, h), armada con filas: redonda y pixelada
function ell(x, y, w, h, c) {
  for (let j = 0; j < h; j++) {
    const d = (j + 0.5 - h / 2) / (h / 2), half = (w / 2) * Math.sqrt(1 - d * d);
    const a = Math.round(x + w / 2 - half), b = Math.round(x + w / 2 + half);
    if (b > a) r(a, y + j, b - a, 1, c);
  }
}
// Sombra suave sobre el piso
function shadow(x, y, w, h, a = 0.24) {
  const g = RCTX || cx, prev = g.globalAlpha;
  g.globalAlpha = prev * a;
  paste(stamp('sombra' + w + 'x' + h, w, h, () => ell(0, 0, w, h, '#3a1f12')), x, y);
  g.globalAlpha = prev;
}
// Caja con luz arriba a la izquierda y sombra abajo a la derecha
function bevel(x, y, w, h, c, hi = shade(c, 1.18), lo = shade(c, 0.74)) {
  r(x, y, w, h, c); r(x, y, w, 1, hi); r(x, y, 1, h, hi); r(x, y + h - 1, w, 1, lo); r(x + w - 1, y + 1, 1, h - 1, lo);
}
// Número fijo por posición: texturas con variación que no titilan
const hash = (x, y) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const DARK = '#2a1b22';

// ---------- Personas: piezas comunes ----------
// Cabeza de 12x12 con la esquina de arriba a la izquierda en (x, y)
function paintHead(x, y, skin, closed) {
  const sd = shade(skin, 0.85);
  r(x + 2, y, 8, 1, skin); r(x + 1, y + 1, 10, 1, skin); r(x, y + 2, 12, 8, skin); r(x + 1, y + 10, 10, 1, skin); r(x + 2, y + 11, 8, 1, sd);
  r(x + 10, y + 2, 2, 8, sd); r(x + 9, y + 10, 2, 1, sd);
  r(x + 1, y + 3, 1, 3, shade(skin, 1.08));
  r(x - 1, y + 5, 1, 3, skin); r(x + 12, y + 5, 1, 3, sd);   // orejas
  if (closed) { r(x + 2, y + 6, 2, 1, '#3d2a2a'); r(x + 8, y + 6, 2, 1, '#3d2a2a'); }
  else { r(x + 3, y + 5, 1, 2, DARK); r(x + 8, y + 5, 1, 2, DARK); }
  r(x + 1, y + 8, 2, 1, 'rgba(231,76,60,.28)'); r(x + 9, y + 8, 2, 1, 'rgba(231,76,60,.28)');   // cachetes
  r(x + 5, y + 9, 2, 1, shade(skin, 0.66));   // boca
}
// Pelo sobre una cabeza de 12x12 en (x, y)
function paintHair(x, y, hair, style) {
  const hl = shade(hair, 1.4), hd = shade(hair, 0.72);
  if (style === 'long') { r(x - 2, y + 3, 3, 12, hair); r(x + 11, y + 3, 3, 12, hd); r(x - 2, y + 3, 1, 12, hl); }
  if (style === 'curly') {
    ell(x - 3, y - 5, 18, 11, hair);
    r(x - 2, y + 3, 2, 4, hair); r(x + 12, y + 3, 2, 4, hd);
    for (const [dx, dy] of [[0, -3], [4, -4], [8, -3], [2, -1], [10, -1], [-1, 1], [6, -2]]) r(x + dx, y + dy, 2, 1, hl);
    r(x + 1, y + 3, 2, 1, hair); r(x + 8, y + 3, 3, 1, hair);
    return;
  }
  r(x + 1, y - 2, 10, 1, hair); r(x, y - 1, 12, 1, hair); r(x - 1, y, 14, 3, hair);
  r(x - 1, y + 3, 2, 3, hair); r(x + 11, y + 3, 2, 3, hd);   // patillas
  r(x + 1, y + 3, 3, 1, hair); r(x + 7, y + 3, 2, 1, hair);  // flequillo
  r(x + 2, y - 1, 4, 1, hl); r(x + 1, y, 2, 1, hl);
  r(x + 9, y, 3, 2, hd);
  if (style === 'spiky') { r(x + 1, y - 3, 2, 1, hair); r(x + 5, y - 4, 2, 2, hair); r(x + 9, y - 3, 2, 1, hair); r(x + 5, y - 4, 1, 1, hl); }
}
// Piernas y zapatos parados (st: qué pierna se levanta al caminar)
function paintLegs(xl, xr, y, st, pants, shoe = '#2b2630') {
  const la = Math.max(0, st) * 2, ra = Math.max(0, -st) * 2, pd = shade(pants, 0.72);
  r(xl, y, 4, 6 - la, pants); r(xl, y, 1, 6 - la, shade(pants, 1.18));
  r(xr, y, 4, 6 - ra, pants); r(xr + 3, y, 1, 6 - ra, pd);
  r(xl - 1, y + 6 - la, 5, 2, shoe); r(xl - 1, y + 6 - la, 4, 1, shade(shoe, 1.6));
  r(xr, y + 6 - ra, 5, 2, shoe); r(xr + 1, y + 6 - ra, 4, 1, shade(shoe, 1.6));
}

// ---------- Clientes ----------
// frame: 0 parado · 1 y 2 caminando · 3 sentado. Canvas de 56x56 con los pies en (24, 52).
function paintCustomer(c, frame) {
  const L = c.look, sit = frame === 3, ct = c.ctype;
  const st = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  const sh = L.shirt, shD = shade(sh, 0.76), shL = shade(sh, 1.15), pa = L.pants, paD = shade(pa, 0.72);
  const by = sit ? 3 : 0, ty = 32 + by, hy = 20 + by;
  const style = L.long ? 'long' : ['short', 'short', 'spiky', 'curly'][c.id % 4];
  if (ct === 'estudiante') {   // mochila: asoma por detrás, a la izquierda
    r(10, ty + 1, 5, 10, '#e17055'); r(10, ty + 1, 1, 10, '#f0957b'); r(10, ty + 6, 5, 1, '#b5523b'); r(11, ty + 8, 3, 2, '#c8603f');
  }
  if (!sit) paintLegs(19, 25, 44, st, pa);
  else {
    r(18, ty + 12, 12, 3, pa); r(18, ty + 14, 12, 1, paD);
    r(19, ty + 15, 4, 2, pa); r(25, ty + 15, 4, 2, paD);
    r(18, ty + 17, 5, 2, '#2b2630'); r(25, ty + 17, 5, 2, '#2b2630');
  }
  // torso y brazos (se balancean al revés que las piernas)
  r(19, ty, 10, 1, sh); r(17, ty + 1, 14, 11, sh);
  r(17, ty + 1, 2, 10, shL); r(29, ty + 1, 2, 11, shD); r(17, ty + 11, 14, 1, shD);
  r(22, ty, 4, 1, shade(L.skin, 0.85)); r(23, ty + 1, 2, 1, shade(L.skin, 0.85));
  const al = sit ? 0 : -st, ar = sit ? 0 : st;
  r(14, ty + 1 + al, 3, 8, sh); r(14, ty + 1 + al, 1, 8, shL); r(16, ty + 2 + al, 1, 7, shD);
  r(14, ty + 9 + al, 3, 2, L.skin);
  r(31, ty + 1 + ar, 3, 8, shD); r(33, ty + 1 + ar, 1, 8, shade(sh, 0.62));
  r(31, ty + 9 + ar, 3, 2, shade(L.skin, 0.85));
  // detalles por tipo de cliente
  if (ct === 'estudiante') { r(18, ty + 1, 1, 7, '#b5523b'); r(29, ty + 1, 1, 7, '#b5523b'); }
  else if (ct === 'oficinista') {
    r(21, ty, 2, 2, '#ffffff'); r(25, ty, 2, 2, '#ffffff');
    r(23, ty + 1, 2, 1, '#636e72'); r(23, ty + 2, 2, 6, '#2d3436'); r(22, ty + 6, 4, 2, '#2d3436'); r(23, ty + 8, 2, 1, '#2d3436');
  } else if (ct === 'hincha') {   // bufanda celeste y blanca
    r(17, ty - 1, 14, 3, '#ffffff'); r(17, ty + 1, 14, 1, '#cfd8dc');
    for (const sx of [19, 23, 27]) r(sx, ty - 1, 2, 3, '#3d8fe0');
    r(25, ty + 2, 4, 10, '#ffffff'); r(28, ty + 2, 1, 10, '#cfd8dc'); r(25, ty + 4, 4, 2, '#3d8fe0'); r(25, ty + 8, 4, 2, '#3d8fe0');
    r(25, ty + 12, 1, 1, '#ffffff'); r(27, ty + 12, 1, 1, '#ffffff');
  } else if (ct === 'turista') {
    r(21, ty, 1, 4, DARK); r(26, ty, 1, 4, DARK);
    r(21, ty + 4, 7, 5, '#2d3436'); r(22, ty + 5, 3, 3, '#74b9ff'); r(22, ty + 5, 1, 1, '#ffffff'); r(26, ty + 4, 2, 1, '#e17055');
  }
  if (c.kind === 'critic') { r(19, ty + 3, 3, 4, '#f7c548'); r(19, ty + 3, 3, 1, '#ffe58a'); }
  // cabeza y pelo
  if (style === 'long') paintHair(18, hy, L.hair, 'long');
  paintHead(18, hy, L.skin, false);
  if (ct === 'jubilado') {   // pelo canoso con entradas
    r(17, hy, 3, 5, L.hair); r(28, hy, 3, 5, shade(L.hair, 0.8)); r(20, hy - 1, 8, 2, L.hair); r(21, hy - 1, 4, 1, '#ffffff');
  } else if (ct === 'turista' || c.kind === 'critic') {
    r(17, hy + 2, 2, 4, L.hair); r(29, hy + 2, 2, 4, shade(L.hair, 0.72));
  } else paintHair(18, hy, L.hair, style === 'long' ? 'short' : style);
  if (ct === 'jubilado') {   // anteojos
    r(19, hy + 4, 4, 1, '#4a4550'); r(19, hy + 7, 4, 1, '#4a4550'); r(25, hy + 4, 4, 1, '#4a4550'); r(25, hy + 7, 4, 1, '#4a4550');
    r(23, hy + 5, 2, 1, '#4a4550');
  }
  if (c.kind === 'vip') { r(19, hy + 5, 4, 2, '#111111'); r(25, hy + 5, 4, 2, '#111111'); r(23, hy + 5, 2, 1, '#111111'); r(20, hy + 5, 1, 1, '#6c6c7a'); r(26, hy + 5, 1, 1, '#6c6c7a'); }
  if (ct === 'turista') {   // sombrero
    r(13, hy - 1, 22, 2, '#f5f6fa'); r(13, hy, 22, 1, '#cfd8dc');
    r(17, hy - 6, 14, 5, '#f5f6fa'); r(17, hy - 6, 2, 5, '#ffffff'); r(28, hy - 6, 3, 5, '#dfe6e9'); r(17, hy - 3, 14, 2, '#e17055');
  }
  if (c.kind === 'critic') {   // boina negra
    r(16, hy - 3, 16, 3, '#1b1b22'); r(18, hy - 4, 12, 1, '#1b1b22'); r(23, hy - 6, 2, 2, '#1b1b22'); r(18, hy - 3, 4, 1, '#3a3a46');
  }
  if (ct === 'jubilado' && !sit) {   // bastón
    r(33, ty + 9 + ar, 3, 1, '#8d6e63'); r(35, ty + 9 + ar, 1, 43 - ty - ar, '#6d4c41');
  }
  if (L.umbrella && !sit) {   // paraguas cerrado en la mano (días de lluvia)
    const u = L.umbrella, uy = ty + 8 + ar;
    r(33, uy, 2, 1, '#6d4c41'); r(34, uy + 1, 1, 2, '#6d4c41');
    r(33, uy + 3, 3, 9, u); r(33, uy + 3, 1, 9, shade(u, 1.25)); r(35, uy + 3, 1, 9, shade(u, 0.7)); r(34, uy + 12, 1, 3, '#2d3436');
  }
  if (ct === 'familia' && c.id % 3 === 0 && !sit) {   // a veces viene con un nene
    paintLegs(39, 43, 46, -st, '#34495e');
    r(38, 39, 10, 7, '#e84393'); r(38, 39, 2, 7, '#ff6fb5'); r(46, 39, 2, 7, '#b52e72');
    r(36, 40 + st, 2, 5, '#e84393'); r(48, 40 - st, 2, 5, '#b52e72');
    r(40, 31, 6, 1, L.skin); r(39, 32, 8, 6, L.skin); r(40, 38, 6, 1, shade(L.skin, 0.85)); r(46, 32, 1, 6, shade(L.skin, 0.85));
    r(41, 34, 1, 2, DARK); r(44, 34, 1, 2, DARK); r(42, 37, 2, 1, shade(L.skin, 0.66));
    r(39, 29, 8, 3, L.hair); r(38, 31, 2, 3, L.hair); r(46, 31, 1, 3, L.hair); r(40, 29, 3, 1, shade(L.hair, 1.4));
  }
}
function customerSprite(c, frame) {
  c._spr = c._spr || [];
  return c._spr[frame] || (c._spr[frame] = outlined(56, 56, () => paintCustomer(c, frame)));
}

// ---------- Cocineros ----------
// frame: 0 parado · 1 y 2 caminando · 3 descansando. Canvas de 40x56 con los pies en (20, 52).
function paintCook(k, frame) {
  const owner = k.c.owner, skin = owner ? '#e0ac69' : '#f5cba7', rest = frame === 3;
  const st = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  const apron = owner ? '#d63031' : '#8fa3b0', apD = shade(apron, 0.74);
  paintLegs(15, 21, 44, st, '#3b3f4a', '#1f1d24');
  for (let yy = 44; yy < 48; yy += 2) { r(16, yy, 1, 1, '#5e6474'); r(18, yy + 1, 1, 1, '#5e6474'); r(22, yy, 1, 1, '#5e6474'); }
  // chaqueta blanca cruzada
  r(15, 28, 10, 1, '#ffffff'); r(13, 29, 14, 15, '#f4f6f7');
  r(13, 29, 2, 14, '#ffffff'); r(25, 29, 2, 15, '#cfd9de');
  for (const yy of [31, 34]) { r(17, yy, 1, 1, '#a4b0be'); r(22, yy, 1, 1, '#a4b0be'); }
  // delantal
  r(14, 37, 12, 8, apron); r(14, 37, 12, 1, shade(apron, 1.18)); r(24, 37, 2, 8, apD); r(14, 44, 12, 1, apD);
  r(12, 37, 2, 1, apron); r(26, 37, 2, 1, apD);
  r(18, 40, 4, 2, apD);   // bolsillo
  // brazos
  const al = -st, ar = st;
  r(10, 29 + al, 3, 8, '#f4f6f7'); r(10, 29 + al, 1, 8, '#ffffff'); r(12, 30 + al, 1, 7, '#dfe6e9'); r(10, 37 + al, 3, 2, skin);
  r(27, 29 + ar, 3, 8, '#cfd9de'); r(27, 37 + ar, 3, 2, shade(skin, 0.85));
  // cabeza con bigote y pañuelo rojo
  paintHead(14, 16, skin, rest);
  r(13, 18, 1, 3, '#4a2c17'); r(26, 18, 1, 3, '#4a2c17');
  r(16, 24, 3, 1, '#5b3a1e'); r(21, 24, 3, 1, '#5b3a1e'); r(17, 25, 6, 1, '#5b3a1e'); r(15, 23, 1, 1, '#5b3a1e'); r(24, 23, 1, 1, '#5b3a1e');
  r(16, 27, 8, 2, '#e74c3c'); r(16, 27, 8, 1, '#ff7b6b'); r(19, 29, 2, 2, '#c0392b');
  // gorro de cocinero
  r(14, 12, 12, 4, '#ffffff'); r(14, 15, 12, 1, '#cfd9de'); r(23, 12, 3, 4, '#e3e9ec');
  r(16, 4, 8, 1, '#ffffff'); r(14, 5, 12, 1, '#ffffff'); r(13, 6, 14, 6, '#ffffff');
  r(17, 6, 1, 6, '#e3e9ec'); r(21, 6, 1, 6, '#e3e9ec'); r(24, 6, 3, 6, '#dfe6e9'); r(23, 5, 3, 1, '#e3e9ec');
}
function cookSprite(k, frame) {
  k._spr = k._spr || [];
  return k._spr[frame] || (k._spr[frame] = outlined(40, 56, () => paintCook(k, frame)));
}

// ---------- Mozos ----------
function paintWaiter(frame) {
  const st = frame === 1 ? 1 : frame === 2 ? -1 : 0, skin = '#e0ac69';
  paintLegs(15, 21, 44, st, '#24222c', '#111111');
  r(15, 30, 10, 1, '#ffffff'); r(13, 31, 14, 13, '#f4f6f7');
  r(13, 31, 4, 13, '#2d2a33'); r(23, 31, 4, 13, '#2d2a33'); r(13, 31, 1, 13, '#45414d'); r(17, 40, 6, 4, '#2d2a33');
  r(19, 34, 1, 1, '#f7c548'); r(19, 37, 1, 1, '#f7c548');
  r(17, 30, 2, 2, '#e74c3c'); r(21, 30, 2, 2, '#e74c3c'); r(19, 30, 2, 2, '#c0392b');   // moñito
  r(10, 31 - st, 3, 8, '#f4f6f7'); r(10, 31 - st, 1, 8, '#ffffff'); r(10, 39 - st, 3, 2, skin);
  r(27, 31 + st, 3, 8, '#cfd9de'); r(27, 39 + st, 3, 2, shade(skin, 0.85));
  paintHead(14, 18, skin, false);
  r(13, 16, 14, 4, '#2c1b0e'); r(14, 15, 12, 1, '#2c1b0e'); r(13, 20, 2, 3, '#2c1b0e'); r(25, 20, 2, 3, '#2c1b0e');
  r(16, 16, 5, 1, '#5a3d24'); r(22, 16, 1, 4, '#1a0f07');
}
const WAITER_SPR = [];
const waiterSprite = frame => WAITER_SPR[frame] || (WAITER_SPR[frame] = outlined(40, 56, () => paintWaiter(frame)));

// ---------- Retratos para los diálogos (32x32, se muestran x3) ----------
const PORTRAITS = {
  pepino:  { skin: '#e0ac69', hair: '#2a1d16', style: 'cap', cap: '#c0392b', mustache: '#2a1d16', shirt: '#f4f6f7', apron: '#c0392b', bg: '#5b2c2c' },
  rosa:    { skin: '#f5cba7', hair: '#dfe6e9', style: 'bun', glasses: true, shirt: '#8e44ad', bg: '#3c2a4d' },
  tano:    { skin: '#e0ac69', hair: '#6b3e1e', style: 'bald', mustache: '#6b3e1e', shirt: '#2c3e50', bg: '#2d3e4e' },
  profe:   { skin: '#c68642', hair: '#2c1b0e', style: 'long', glasses: true, shirt: '#16a085', bg: '#1f4a43' },
  hincha:  { skin: '#f5cba7', hair: '#6b3e1e', style: 'cap', cap: '#74b9ff', shirt: '#74b9ff', stripes: true, bg: '#1e3a5f' },
  turista: { skin: '#ffdbac', hair: '#d4a017', style: 'hat', shirt: '#e67e22', bg: '#5c4020' },
  vos:     { skin: '#e0ac69', hair: '#2c1b0e', style: 'chef', shirt: '#f4f6f7', apron: '#d63031', bg: '#4a2c2a' },
};
function paintPortrait(P) {
  const sk = P.skin, skD = shade(sk, 0.84), skL = shade(sk, 1.1), hair = P.hair, hD = shade(hair, 0.7), hL = shade(hair, 1.45);
  // fondo con viñeta y un halo detrás de la cabeza
  r(0, 0, 32, 32, shade(P.bg, 0.72)); ell(-6, -4, 44, 40, P.bg); ell(5, 3, 22, 22, shade(P.bg, 1.15));
  // ropa y cuello
  const sh = P.shirt, shD = shade(sh, 0.78);
  ell(1, 24, 30, 18, sh); ell(17, 24, 14, 18, shD); r(1, 31, 30, 1, shD);
  if (P.stripes) for (let x = 3; x < 30; x += 4) r(x, 26, 2, 6, '#ffffff');
  if (P.apron) { r(9, 27, 14, 5, P.apron); r(9, 27, 14, 1, shade(P.apron, 1.2)); r(9, 27, 1, 5, '#ffffff'); r(22, 27, 1, 5, '#ffffff'); }
  if (P.style === 'chef') { r(13, 26, 1, 1, '#a4b0be'); r(18, 26, 1, 1, '#a4b0be'); }
  r(12, 20, 8, 5, skD); r(13, 24, 6, 2, skD); r(14, 25, 4, 2, shade(sk, 0.75));
  if (P.style === 'chef' || P.style === 'cap') { r(11, 22, 10, 2, '#e74c3c'); r(14, 24, 4, 2, '#c0392b'); }
  // cabeza de 16x18
  r(11, 5, 10, 1, sk); r(10, 6, 12, 1, sk); r(9, 7, 14, 1, sk); r(8, 8, 16, 11, sk); r(9, 19, 14, 1, sk); r(10, 20, 12, 1, sk); r(11, 21, 10, 1, skD); r(12, 22, 8, 1, skD);
  r(21, 8, 3, 11, skD); r(20, 19, 3, 2, skD); r(9, 9, 2, 4, skL);
  r(7, 12, 1, 4, sk); r(24, 12, 1, 4, skD); r(7, 13, 1, 2, skD);   // orejas
  // ojos, cejas, nariz y boca
  r(11, 12, 2, 2, DARK); r(19, 12, 2, 2, DARK); r(11, 12, 1, 1, '#ffffff'); r(19, 12, 1, 1, '#ffffff');
  r(10, 10, 4, 1, hair); r(18, 10, 4, 1, hair);
  r(16, 13, 1, 4, skD); r(15, 17, 2, 1, skD); r(15, 14, 1, 2, skL);
  r(10, 16, 2, 1, 'rgba(231,76,60,.3)'); r(20, 16, 2, 1, 'rgba(231,76,60,.3)');
  r(13, 19, 6, 1, shade(sk, 0.58)); r(12, 18, 1, 1, shade(sk, 0.58)); r(19, 18, 1, 1, shade(sk, 0.58)); r(14, 20, 4, 1, shade(sk, 0.8));
  if (P.mustache) { r(11, 17, 10, 2, P.mustache); r(10, 16, 1, 1, P.mustache); r(21, 16, 1, 1, P.mustache); r(12, 17, 3, 1, shade(P.mustache, 1.5)); }
  if (P.glasses) {
    const g = '#3d3540';
    r(9, 11, 5, 1, g); r(9, 14, 5, 1, g); r(9, 11, 1, 4, g); r(13, 11, 1, 4, g);
    r(18, 11, 5, 1, g); r(18, 14, 5, 1, g); r(18, 11, 1, 4, g); r(22, 11, 1, 4, g); r(14, 12, 4, 1, g);
    r(10, 12, 1, 1, 'rgba(255,255,255,.45)'); r(19, 12, 1, 1, 'rgba(255,255,255,.45)');
  }
  // pelo y sombreros
  if (P.style === 'bun') {
    ell(11, 0, 10, 6, hair); ell(7, 2, 18, 8, hair); r(7, 6, 2, 9, hair); r(23, 6, 2, 9, hD);
    r(12, 1, 4, 1, hL); r(10, 4, 5, 1, hL); r(9, 5, 2, 1, hL); r(16, 3, 1, 5, hD);
  } else if (P.style === 'long') {
    ell(7, 2, 18, 11, hair); r(6, 8, 4, 18, hair); r(22, 8, 4, 18, hD); r(6, 8, 1, 16, hL); r(15, 3, 1, 5, hD); r(10, 4, 4, 1, hL);
    r(9, 8, 4, 2, hair); r(19, 8, 4, 2, hD);
  } else if (P.style === 'bald') {
    r(7, 9, 3, 6, hair); r(22, 9, 3, 6, hD); r(12, 6, 4, 1, skL); r(11, 7, 2, 1, skL);
  } else if (P.style === 'cap') {
    const cp = P.cap;
    r(9, 9, 2, 4, hair); r(21, 9, 2, 4, hD);
    ell(7, 0, 18, 12, cp); r(7, 6, 18, 3, cp); r(6, 8, 20, 2, shade(cp, 0.7)); r(9, 2, 5, 1, shade(cp, 1.3)); r(8, 4, 2, 2, shade(cp, 1.3));
    r(15, 0, 2, 1, shade(cp, 0.7)); r(20, 3, 4, 4, shade(cp, 0.85));
  } else if (P.style === 'hat') {
    r(9, 9, 2, 4, hair); r(21, 9, 2, 4, hD);
    ell(8, -1, 16, 11, '#f5f6fa'); r(8, 5, 16, 2, '#e17055'); r(2, 7, 28, 3, '#f5f6fa'); r(2, 9, 28, 1, '#cfd8dc'); r(19, 0, 4, 5, '#dfe6e9');
  } else if (P.style === 'chef') {
    r(8, 8, 2, 4, hair); r(22, 8, 2, 4, hD);
    ell(5, -3, 22, 12, '#ffffff'); ell(3, 0, 10, 8, '#ffffff'); ell(19, 0, 10, 8, '#ffffff');
    r(8, 6, 16, 4, '#f4f6f7'); r(8, 9, 16, 1, '#cfd9de'); r(12, 1, 1, 5, '#e3e9ec'); r(19, 1, 1, 5, '#e3e9ec'); r(24, 2, 3, 5, '#dfe6e9');
  } else {
    ell(7, 2, 18, 9, hair); r(8, 7, 2, 5, hair); r(22, 7, 2, 5, hD); r(11, 3, 5, 1, hL);
  }
}
const portraitCache = {};
function portraitURL(key) {
  if (portraitCache[key]) return portraitCache[key];
  const small = makeCanvas(32, 32);
  withCtx(small.getContext('2d'), () => paintPortrait(PORTRAITS[key] || PORTRAITS.vos));
  return (portraitCache[key] = upscale(small, 8).toDataURL());
}

// ---------- Logo del título: letras hechas de bloques pixel ----------
function blockText(str, x, y, sc, cols) {
  str = String(str).toUpperCase();
  for (let i = 0; i < str.length; i++) {
    const g = FONT[str[i]] || FONT['?'];
    for (let k = 0; k < 15; k++) {
      if (g[k] !== '1') continue;
      const bx = x + (i * 4 + (k % 3)) * sc, by = y + Math.floor(k / 3) * sc, c = cols[Math.floor(k / 3)];
      r(bx, by, sc, sc, c); r(bx, by, sc, 1, shade(c, 1.12)); r(bx, by + sc - 1, sc, 1, shade(c, 0.8)); r(bx + sc - 1, by, 1, sc, shade(c, 0.86));
    }
  }
}
let logoCache = null;
function logoURL() {
  if (logoCache) return logoCache;
  const w = 204, h = 72, letters = makeCanvas(w, h);
  withCtx(letters.getContext('2d'), () => {
    blockText('PIZZERIA', 40, 4, 4, ['#ffe58a', '#ffd25a', '#f7c548', '#f0a83a', '#e8932c']);
    blockText('PIXEL', 36, 29, 7, ['#ffffff', '#fff6e2', '#fbefd5', '#f3dfb8', '#e9cfa0']);
  });
  const out = makeCanvas(w, h), g = out.getContext('2d');
  const silhouette = col => { const s = makeCanvas(w, h), sg = s.getContext('2d'); sg.drawImage(letters, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = col; sg.fillRect(0, 0, w, h); return s; };
  const dark = silhouette(OUTLINE), red = silhouette('#8e2323');
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) g.drawImage(red, dx, dy + 3);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) g.drawImage(dark, dx, dy);
  g.drawImage(letters, 0, 0);
  withCtx(g, () => { drawPizza(6, 38, 'pepe'); drawPizza(184, 38, 'jym'); });
  return (logoCache = upscale(out, 6).toDataURL());
}

// ---------- Reloj de pared ----------
function pline(x0, y0, x1, y1, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let i = 0; i < 80; i++) {
    r(x0, y0, 1, 1, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
const CLOCK = { x: 332, y: 19 };
function paintClock() {   // la parte quieta (va en el fondo cacheado)
  const { x, y } = CLOCK;
  shadow(x - 12, y - 10, 27, 27, 0.18);
  ell(x - 13, y - 13, 27, 27, '#4e342e'); ell(x - 12, y - 12, 25, 25, '#8d6e63'); ell(x - 12, y - 12, 23, 23, '#a1887f');
  ell(x - 10, y - 10, 21, 21, '#fbefd5'); ell(x - 10, y - 10, 21, 8, '#fff8ea');
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, big = i % 3 === 0;
    r(x + Math.round(Math.sin(a) * 8), y - Math.round(Math.cos(a) * 8), 1, 1, big ? '#b03a2e' : '#8d7f72');
    if (big) r(x + Math.round(Math.sin(a) * 7), y - Math.round(Math.cos(a) * 7), 1, 1, '#b03a2e');
  }
}
function drawClockHands(h) {
  const { x, y } = CLOCK, a = ((h % 12) / 12) * Math.PI * 2, m = (h % 1) * Math.PI * 2;
  pline(x, y, x + Math.sin(m) * 7, y - Math.cos(m) * 7, '#2d3436');
  pline(x, y, x + Math.sin(a) * 4.5, y - Math.cos(a) * 4.5, '#b03a2e');
  r(x - 1, y - 1, 2, 2, '#2d3436');
}

// ---------- Efectos de ambiente ----------
// Gente que pasa por la vereda (se ve por la ventana)
function drawPassersby(h) {
  if (h >= 22) return;
  const t = performance.now() / 1000;
  const looks = [['#2d3436', '#e0ac69', '#3b3f4a'], ['#6c5ce7', '#f5cba7', '#2c3e50'], ['#e17055', '#c68642', '#34495e']];
  for (let i = 0; i < 3; i++) {
    const p = ((t * (7 + i * 3) + i * 53) % 110) - 12;
    if (p < 0 || p > 78) continue;
    const x = Math.round(28 + (i % 2 ? 78 - p : p)), [coat, skin, legs] = looks[i], f = Math.floor(t * 6 + i) % 2;
    r(x, 62, 5, 8, coat); r(x + 4, 62, 1, 8, shade(coat, 0.75));
    r(x + 1, 57, 3, 4, skin); r(x + 1, 56, 3, 1, i === 1 ? '#d4a017' : '#2c1b0e');
    r(x + 1, 70, 1, 3 - f, legs); r(x + 3, 70, 1, 2 + f, legs);
    if (i === 2) { r(x - 2, 64, 2, 4, '#b5523b'); }   // con una bolsa
  }
}
// Vapor sobre los hornos que están cocinando
function drawSteam(x, y, i) {
  const t = performance.now() / 700 + i;
  for (let j = 0; j < 4; j++) {
    const k = (t + j / 4) % 1, s = k < 0.5 ? 2 : 3;
    cx.fillStyle = `rgba(255,255,255,${(0.5 * (1 - k)).toFixed(2)})`;
    cx.fillRect(Math.round(x + 14 + j * 10 + Math.sin((t + j) * 3) * 3), Math.round(y - 4 - k * 24), s, s);
  }
}
// Humo de la chimenea del horno a leña
function drawSmoke(x, y, i) {
  const t = performance.now() / 900 + i * 0.37;
  for (let j = 0; j < 4; j++) {
    const k = (t + j / 4) % 1, s = Math.round(3 + k * 6);
    cx.fillStyle = `rgba(200,200,205,${(0.55 * (1 - k)).toFixed(2)})`;
    cx.fillRect(Math.round(x - s / 2 + Math.sin((t + j) * 2.5) * 3 + k * 6), Math.round(y - k * 30), s, s);
  }
}
// Confeti cuando se gana un logro
let confettiT0 = -1e9;
function drawConfetti() {
  const e = (performance.now() - confettiT0) / 1600;
  if (e < 0 || e > 1) return;
  const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'];
  for (let i = 0; i < 48; i++) {
    const x = (i * 97) % AW + Math.sin(e * 6 + i) * 12, y = -12 + e * (AH + 40) * (0.6 + (i % 5) * 0.12);
    const flip = Math.floor(e * 20 + i) % 2;
    r(x, y, flip ? 4 : 2, flip ? 2 : 4, cols[i % 5]);
  }
}
