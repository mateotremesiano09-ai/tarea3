'use strict';
/* =========================================================
   Sprites (pizzas, hornos, personas, motos), globitos, efectos
   y composición de cada cuadro. Todo en píxeles de arte.
   ========================================================= */

// Pizza de 14x14: borde dorado, salsa, queso y los ingredientes de la receta repartidos
const PIZZA_SPOTS = [[3, 3], [8, 3], [5, 6], [9, 8], [3, 9], [6, 10]];
function drawTopping(k, x, y) {
  const c = (ING[k] && ING[k].c) || ['#e17055'];
  if (k === 'pepperoni') { r(x, y, 3, 3, '#a93226'); r(x, y, 1, 1, '#d9534f'); r(x + 2, y + 2, 1, 1, '#7d2318'); }
  else if (k === 'jamon') { r(x, y, 3, 2, '#f1948a'); r(x, y, 3, 1, '#f8b9b2'); }
  else if (k === 'cebolla') { r(x, y, 3, 1, '#efe6d2'); r(x, y + 1, 1, 1, '#efe6d2'); r(x + 2, y + 1, 1, 1, '#efe6d2'); }
  else if (k === 'morron') { r(x, y, 3, 1, '#27ae60'); r(x, y + 2, 3, 1, '#e74c3c'); }
  else if (k === 'aceitunas') { r(x, y, 2, 2, '#2d3436'); r(x, y, 1, 1, '#636e72'); }
  else if (k === 'huevo') { r(x, y, 3, 3, '#ffffff'); r(x + 1, y + 1, 1, 1, '#f9ca24'); }
  else if (k === 'panceta') { r(x, y, 3, 1, '#e17055'); r(x, y + 1, 3, 1, '#f5b7a0'); }
  else if (k === 'rucula') { r(x + 1, y, 2, 1, '#6ab04c'); r(x, y + 1, 2, 1, '#4e8a36'); r(x + 2, y + 1, 1, 1, '#6ab04c'); }
  else if (k === 'anana') { r(x, y, 2, 2, '#fdcb6e'); r(x + 1, y + 1, 1, 1, '#f7b731'); }
  else if (k === 'palmitos') { r(x, y, 2, 2, '#f5f0d0'); r(x + 1, y + 1, 1, 1, '#d9d2a8'); }
  else if (k === 'calabresa') { r(x, y, 3, 3, '#b03a2e'); r(x + 1, y + 1, 1, 1, '#e8a07a'); r(x, y, 1, 1, '#d4614f'); }
  else if (k === 'choclo') { for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) r(x + dx, y + dy, 1, 1, (dx + dy) % 4 ? '#d4910a' : '#e8a317'); r(x + 1, y + 1, 1, 1, '#b8780a'); }
  else if (k === 'roquefort') { r(x, y, 2, 2, '#eef2f3'); r(x + 1, y, 1, 1, '#5d8aa8'); r(x + 2, y + 1, 1, 1, '#eef2f3'); }
  else { r(x, y, 2, 2, c[0]); if (c[1]) r(x + 1, y + 1, 1, 1, c[1]); }
}
function paintPizza(p, tops) {
  ell(0, 0, 14, 14, '#a8641a'); ell(0, 0, 14, 13, '#d68910'); ell(2, 1, 10, 4, '#eba84a');
  ell(2, 2, 10, 10, '#f7dc6f');
  if (p.ing.salsa) for (const [sx, sy] of [[3, 5], [10, 7], [5, 11], [9, 3], [2, 8]]) r(sx, sy, 1, 1, '#d9541e');
  r(4, 4, 2, 1, '#fff2b0'); r(8, 9, 2, 1, '#fff2b0'); r(9, 10, 2, 1, '#e8c04f');
  if (tops.length) PIZZA_SPOTS.forEach(([sx, sy], i) => drawTopping(tops[i % tops.length], sx, sy));
}
function drawPizza(x, y, id) {
  const p = getRecipe(id), tops = recTops(p).slice(0, 4);
  paste(stamp(`pz|${p.ing.salsa ? 1 : 0}|${tops.join(',')}`, 14, 14, () => paintPizza(p, tops)), x, y);
}

// Hornos: la parte quieta se pinta una vez; el fuego, la luz y las pizzas se dibujan en cada cuadro
function paintWoodOven() {   // 60x90: la cúpula arranca en y 16
  const y = 16;
  shadow(0, y + 66, 60, 8);
  r(24, y - 12, 12, 14, '#6d4c41'); r(24, y - 12, 2, 14, '#8d6e63'); r(22, y - 15, 16, 3, '#5d4037');
  r(4, y + 60, 52, 12, '#6d5a4e'); r(4, y + 60, 52, 1, '#8d7a6e');
  for (let k = 0; k < 52; k += 13) r(4 + k, y + 61, 1, 11, '#584739');
  for (let j = 0; j < 60; j++) {
    const d = j < 22 ? (22 - j - 0.5) / 22 : 0, half = Math.round(26 * Math.sqrt(1 - d * d)), yy = y + j, mortar = j % 6 === 5;
    r(30 - half, yy, half * 2, 1, mortar ? '#7b3f22' : '#a0522d');
    if (!mortar) for (let bx = 30 - half + (Math.floor(j / 6) % 2) * 5; bx < 30 + half; bx += 10) r(bx, yy, 1, 1, '#7b3f22');
    r(30 - half, yy, 2, 1, '#c46a3f'); r(27 + half, yy, 3, 1, '#7b3f22');
  }
  ell(13, y + 23, 34, 24, '#c46a3f'); r(13, y + 35, 34, 25, '#c46a3f');
  ell(16, y + 26, 28, 18, '#2a140c'); r(16, y + 35, 28, 25, '#2a140c');
}
function paintElectricOven() {   // 64x68: la caja empieza en (2, 0)
  shadow(0, 58, 64, 8);
  bevel(2, 0, 60, 60, '#8395a0', '#b2bec3', '#5d6d75');
  r(4, 2, 56, 8, '#b2bec3'); r(4, 2, 56, 1, '#dfe6e9');
  for (let k = 0; k < 3; k++) { ell(7 + k * 9, 3, 6, 6, '#2d3436'); r(9 + k * 9, 4, 2, 2, '#dfe6e9'); }
  r(40, 3, 16, 6, '#1e272e');
  r(10, 12, 44, 3, '#dfe6e9'); r(10, 14, 44, 1, '#7f8c8d');
  r(10, 17, 44, 32, '#2d3436');
  r(8, 52, 6, 4, '#2d3436'); r(17, 52, 6, 4, '#2d3436');
  r(6, 60, 6, 4, '#4a4a4a'); r(52, 60, 6, 4, '#4a4a4a');
}
function drawOven(ov, i) {
  const x = X2(ov.x), y = 44, works = ovenWorks(ov), baking = ov.slots.length > 0 && works;
  const now = performance.now(), flick = Math.sin(now / (R.turbo > 0 ? 35 : 70) + i) > 0;
  if (S.wood) {   // horno de barro y ladrillo
    paste(stamp('hornoLena', 60, 90, paintWoodOven), x, y - 16);
    if (baking) {
      drawSmoke(x + 30, y - 16, i);
      r(x + 16, y + 35, 28, 25, 'rgba(255,140,40,.22)');
      r(x + 18, y + 52, 24, 8, flick ? '#e67e22' : '#f39c12');
      for (const [fx, fh] of [[21, 8], [28, 12], [35, 7]]) {   // lenguas de fuego
        const h2 = fh + (flick ? 1 : -1), base = y + 52;
        r(x + fx - 1, base - h2 + 3, 4, h2 - 3, '#e74c3c'); r(x + fx, base - h2, 2, h2, '#f39c12'); r(x + fx, base - h2 + 4, 2, h2 - 4, '#f1c40f');
      }
      r(x + 18, y + 57, 24, 3, '#4e342e');
    } else { r(x + 18, y + 54, 24, 6, '#4e342e'); r(x + 22, y + 53, 6, 2, '#c0392b'); r(x + 31, y + 54, 3, 1, '#e67e22'); }
  } else {        // horno eléctrico de acero
    if (baking) drawSteam(x, y + 12, i);
    paste(stamp('hornoElec', 64, 68, paintElectricOven), x - 2, y + 12);
    r(x + 40, y + 17, 8, 2, baking ? '#ff7675' : '#55efc4');
    r(x + 10, y + 31, 40, 28, baking ? (flick ? '#e67e22' : '#d35400') : '#3d3d3d');
    if (baking) { r(x + 10, y + 52, 40, 7, flick ? '#f39c12' : '#e67e22'); r(x + 12, y + 57, 36, 1, '#ff5e3a'); }
    r(x + 10, y + 31, 40, 1, 'rgba(255,255,255,.2)'); r(x + 11, y + 32, 3, 22, 'rgba(255,255,255,.1)');
    r(x + 44, y + 63, 10, 6, works ? (baking ? '#2ecc71' : '#f1c40f') : '#c0392b'); r(x + 44, y + 63, 10, 1, 'rgba(255,255,255,.4)');
  }
  ov.slots.forEach((s, k) => {
    drawPizza(x + (S.wood ? 16 + k * 16 : 12 + k * 20), y + (S.wood ? 40 : 38), s.order.id);
    const p = clamp(s.t / s.total, 0, 1), by = S.wood ? y + 12 : y + 2;
    r(x + 6 + k * 26, by, 22, 6, '#000');
    r(x + 7 + k * 26, by + 1, Math.max(1, Math.round(20 * p)), 4, p > 0.8 ? '#2ecc71' : '#f1c40f');
  });
  if (ov.broken) {
    const t = now / 400;
    r(x + 20 + Math.sin(t) * 4, y - 4 - (t * 12 % 12), 8, 6, '#636e72');
    r(x + 32 + Math.cos(t) * 4, y - 12 - (t * 8 % 12), 6, 6, '#b2bec3');
    ptext('X', x + 26, y + 34, '#e74c3c');
  }
}

function drawCook(k) {
  const x = X2(k.x), y = COOK_Y * 2;
  const walking = k.state === 'toOven' || Math.abs(k.x - k.home) > 0.5;
  const frame = k.state === 'rest' ? 3 : walking ? 1 + Math.floor(k.anim / 2) % 2 : 0;
  const skin = k.c.owner ? '#e0ac69' : '#f5cba7';
  shadow(x - 10, y - 3, 20, 6);
  cx.drawImage(cookSprite(k, frame), x - 20, y - 52);
  if (k.order && k.state !== 'rest') {
    if (k.state === 'toOven' || k.state === 'needOven') {   // la pizza cruda en la pala, camino al horno
      r(x + 6, y - 20, 2, 14, '#8d6e63'); ell(x - 4, y - 23, 20, 4, '#c8a26b'); drawPizza(x - 1, y - 35, k.order.id);
    } else {   // estirando la masa
      ell(x - 9, y - 14, 18, 6, '#e8cfa0'); ell(x - 8, y - 15, 16, 5, '#f1d9a7');
      if (k.t < 1.5) { ell(x - 6, y - 15, 12, 4, '#d9541e'); ell(x - 5, y - 15, 10, 3, '#f7dc6f'); }
    }
  }
  if (k.state === 'prep') { const a = Math.floor(k.anim) % 2; r(x - 12, y - 18 + a * 2, 4, 4, skin); r(x + 8, y - 16 - a * 2, 4, 4, skin); }
  if (k.state === 'needOven') ptext('...', x - 10, y - 62, '#fff');
  if (k.state === 'rest') { const f = Math.floor(performance.now() / 400) % 3; ptext('Z', x + 6 + f * 2, y - 54 - f * 4, '#74b9ff'); }
  else if (k.rest) ptext('Z', x + 8, y - 54, '#74b9ff', null);
  if ((k.energy < 25 || R.turbo > 0) && Math.floor(performance.now() / 250) % 2) { r(x + 8, y - 34, 2, 3, '#74b9ff'); r(x + 8, y - 34, 1, 1, '#ffffff'); }
  const e = clamp(k.energy / 100, 0, 1);   // barra de energía
  r(x - 8, y + 2, 16, 4, '#000');
  r(x - 7, y + 3, Math.max(1, Math.round(14 * e)), 2, e > 0.5 ? '#2ecc71' : e > 0.25 ? '#f1c40f' : '#e74c3c');
}

function drawCustomer(c) {
  const x = X2(c.x), y = X2(c.y), sitting = c.state === 'eating';
  const frame = sitting ? 3 : c.path.length ? 1 + Math.floor(c.frame / 2) % 2 : 0;
  shadow(x - 9, y - 3, 18, 6);
  cx.drawImage(customerSprite(c, frame), x - 24, y - 52);
  if (c.bubble === 'angry') {   // ceño fruncido
    const hy = y - 52 + (sitting ? 23 : 20);
    r(x - 4, hy + 3, 1, 1, DARK); r(x - 3, hy + 4, 1, 1, DARK); r(x + 3, hy + 3, 1, 1, DARK); r(x + 2, hy + 4, 1, 1, DARK);
    r(x - 1, hy + 9, 2, 1, DARK); r(x - 2, hy + 10, 1, 1, DARK); r(x + 1, hy + 10, 1, 1, DARK);
  }
  if (c.reg && canTouch(c)) { const nm = tr(c.reg.short); ptext(nm, x - Math.floor(textW(nm) / 2), y - 58, '#f7c548'); }
  if (c.box) { r(x + 4, y - 20, 16, 6, '#efebe9'); r(x + 4, y - 20, 16, 1, '#ffffff'); r(x + 4, y - 15, 16, 1, '#bcaaa4'); r(x + 9, y - 18, 6, 2, '#c0392b'); }
  if (canTouch(c)) {
    const p = clamp(c.pat / c.maxPat, 0, 1);
    r(x - 10, y - 46, 20, 4, '#000');
    r(x - 9, y - 45, Math.max(1, Math.round(18 * p)), 2, p > 0.5 ? '#2ecc71' : p > 0.25 ? '#f1c40f' : '#e74c3c');
  }
}

function drawWaiter(w) {
  const x = X2(w.x), y = X2(w.y);
  shadow(x - 9, y - 3, 18, 6);
  cx.drawImage(waiterSprite(w.path.length ? 1 + Math.floor(w.frame / 2) % 2 : 0), x - 20, y - 52);
  if (w.state === 'clean') { const a = Math.floor(performance.now() / 120) % 2; r(x + 8 + a * 4, y - 16, 6, 4, '#74b9ff'); r(x + 8 + a * 4, y - 16, 6, 1, '#a8d4ff'); }
  else { ell(x + 1, y - 16, 18, 4, '#95a5a6'); ell(x + 2, y - 17, 16, 3, '#dfe6e9'); r(x + 9, y - 23, 3, 6, 'rgba(160,210,255,.85)'); r(x + 9, y - 23, 3, 1, '#ffffff'); }
}

// Moto de delivery con el repartidor (canvas de 48x46, suelo en y 44, rueda de atrás en x 5)
function paintMoto(b, busy) {
  for (const wx of [5, 31]) { ell(wx, 32, 12, 12, '#1e1e24'); ell(wx + 3, 35, 6, 6, '#8395a0'); r(wx + 5, 37, 2, 2, '#dfe6e9'); }
  r(14, 34 - b, 18, 4, '#a93226'); ell(5, 23 - b, 24, 14, '#e74c3c'); r(7, 29 - b, 20, 6, '#e74c3c'); r(8, 25 - b, 8, 2, '#ff7b6b');
  r(30, 19 - b, 6, 17, '#e74c3c'); r(30, 19 - b, 2, 17, '#ff7b6b'); r(35, 20 - b, 3, 3, '#ffeaa7');
  r(32, 13 - b, 2, 7, '#7f8c8d'); r(29, 12 - b, 9, 2, '#2d3436');
  r(12, 21 - b, 14, 3, '#2d2a33');
  const bc = busy ? '#e17055' : '#d63031';
  r(1, 5 - b, 17, 15, bc); r(1, 5 - b, 17, 2, shade(bc, 1.2)); r(16, 5 - b, 2, 15, shade(bc, 0.75)); r(4, 11 - b, 11, 3, '#fbefd5');
  r(18, 24 - b, 8, 5, '#2c3e50'); r(24, 28 - b, 4, 6, '#2c3e50'); r(24, 33 - b, 6, 3, '#1e1e24');
  r(17, 11 - b, 10, 13, '#f1c40f'); r(17, 11 - b, 2, 13, '#f7dc6f'); r(25, 11 - b, 2, 13, '#d4ac0d');
  r(26, 14 - b, 6, 3, '#f1c40f'); r(31, 13 - b, 2, 3, '#e0ac69');
  ell(16, 2 - b, 12, 11, '#e74c3c'); r(23, 5 - b, 5, 4, '#2d3436'); r(18, 4 - b, 3, 1, '#ff7b6b');
}
function drawMoto(m) {
  const p = motoPark(m.i), x = X2(m.x), y = p.y * 2, moving = m.state !== 'park';
  const bob = moving ? Math.floor(performance.now() / 80) % 2 : 0, busy = m.order ? 1 : 0;
  shadow(x - 2, y - 4, 44, 7);
  cx.drawImage(sprite('moto' + bob + busy, 48, 46, () => paintMoto(bob, busy)), x - 5, y - 44);
  if (moving) { r(x - 10, y - 6, 5, 2, '#b2bec3'); r(x - 16, y - 8, 3, 2, '#dfe6e9'); }
}

// ---------- Globitos de los clientes ----------
const FACE_OK = ['..fffff..', '.fffffff.', 'ffkfffkff', 'ffkfffkfF', 'fffffffff', 'fkfffffkF', '.fkkkkkF.', '..FFFFF..'];
const FACE_MEH = ['..fffff..', '.fffffff.', 'ffkfffkff', 'ffkfffkfF', 'fffffffff', 'ffkkkkkfF', '.ffffffF.', '..FFFFF..'];
const FACE_ANGRY = ['..fffff..', '.fkfffkf.', 'fffkfkfff', 'ffkfffkfF', 'fffffffff', 'fffkkkffF', '.fkfffkF.', '..FFFFF..'];
const HEART = ['.rr...rr.', 'rprr.rrrr', 'rprrrrrrr', 'rrrrrrrrR', '.rrrrrrR.', '..rrrrR..', '...rrR...', '....R....'];
function grid(rows, x, y, pal) {
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = pal[row[i]]; if (c) r(x + i, y + j, 1, 1, c); } });
}
const HEART_PAL = { r: '#e74c3c', p: '#ff9f9a', R: '#b03a2e' };
const faceP = (f, F) => ({ f, F, k: DARK });
function paintBubble() {   // 26x23 con la colita abajo al medio
  r(1, 0, 24, 20, DARK); r(0, 1, 26, 18, DARK);
  r(2, 1, 22, 18, '#ffffff'); r(1, 2, 24, 16, '#ffffff'); r(2, 16, 22, 2, '#e6e9ed');
  r(10, 19, 1, 2, DARK); r(15, 19, 1, 2, DARK); r(11, 19, 4, 2, '#ffffff');
  r(11, 21, 1, 1, DARK); r(14, 21, 1, 1, DARK); r(12, 21, 2, 1, '#ffffff'); r(12, 22, 2, 1, DARK);
}
const mini = (key, rows, pal, x, y) => paste(stamp('mini' + key, 9, 8, () => grid(rows, 0, 0, pal)), x, y);
function drawBubble(c) {
  if (!c.bubble) return;
  const x = X2(c.x), y = X2(c.y) - 72;
  paste(stamp('globo', 26, 23, paintBubble), x - 13, y);
  const b = c.bubble;
  if (b.pizza) drawPizza(x - 7, y + 3, b.pizza);
  else if (b === 'heart') mini('heart', HEART, HEART_PAL, x - 5, y + 6);
  else if (b === 'ok') mini('ok', FACE_OK, faceP('#2ecc71', '#1e8449'), x - 5, y + 6);
  else if (b === 'meh') mini('meh', FACE_MEH, faceP('#f39c12', '#c87f0a'), x - 5, y + 6);
  else if (b === 'angry') mini('angry', FACE_ANGRY, faceP('#e74c3c', '#a93226'), x - 5, y + 6);
  else {
    const txt = { price: '$$', stock: 'X', think: '?', sleep: 'Z' }[b] || '?';
    const col = { price: '#e74c3c', stock: '#e74c3c', think: '#2d3436', sleep: '#74b9ff' }[b] || '#2d3436';
    ptext(txt, x - Math.floor(textW(txt) / 2), y + 5, col, null);
  }
}

function drawFx() {
  for (const f of R.fx) {
    const fx = X2(f.x), fy = X2(f.y);
    if (f.kind === 'heart') {          // corazón que sube (cliente muy contento)
      const k = 1 - f.t / 1.1, x = Math.round(fx + Math.sin(k * 9) * 4), y = Math.round(fy - k * 24);
      cx.globalAlpha = clamp(f.t / 0.6, 0, 1);
      mini('heart', HEART, HEART_PAL, x - 4, y - 4);
      cx.globalAlpha = 1;
    } else if (f.kind === 'puff') {    // humito de enojo
      const k = 1 - f.t / 1.1, s = Math.round(4 + k * 6);
      cx.globalAlpha = clamp(f.t, 0, 1) * 0.8;
      ell(fx - 8 - k * 6, fy - k * 12, s, s, '#b2bec3'); ell(fx + 4 + k * 6, fy - k * 14, s, s, '#b2bec3'); ell(fx - 2, fy - 6 - k * 18, s, s, '#dfe6e9');
      cx.globalAlpha = 1;
    } else if (f.kind === 'coin') {    // moneda que salta de la caja
      const k = 1 - f.t / 1.1, y = Math.round(fy - Math.sin(k * Math.PI) * 20);
      cx.globalAlpha = clamp(f.t / 0.5, 0, 1);
      ell(fx - 4, y - 4, 8, 8, '#d68910'); ell(fx - 3, y - 4, 7, 7, '#f7c548'); r(fx - 2, y - 3, 2, 2, '#ffffff'); r(fx + 1, y + 1, 1, 1, '#d68910');
      cx.globalAlpha = 1;
    } else {                           // destellos (mesa limpia)
      const k = 1 - f.t / 0.8, d = Math.round(4 + k * 12);
      const c = Math.floor(performance.now() / 80) % 2 ? '#fff' : '#f7c548';
      for (const [dx, dy] of [[-d, -d], [d, -d], [0, -d - 4], [-d, 2], [d, 2]]) { r(fx + dx, fy + dy - 2, 1, 5, c); r(fx + dx - 2, fy + dy, 5, 1, c); }
    }
  }
}
// Cartel grande al abrir: "DÍA 3" y el clima
function drawDayCard() {
  const e = (performance.now() - (R.cardT0 || -1e9)) / 2200;
  if (e < 0 || e > 1) return;
  const a = e < 0.15 ? e / 0.15 : e > 0.7 ? (1 - e) / 0.3 : 1;
  const t1 = tr('Día {d}', { d: S.day }), t2 = tr(weekday(S.day).n) + ' - ' + tr(curWeather().n).replace(/^[^A-Za-zÀ-ÿ]+/, '');
  cx.globalAlpha = a * 0.55; cx.fillStyle = '#1b1020'; cx.fillRect(0, 88, AW, 84); cx.globalAlpha = a;
  const x1 = Math.round((AW - textW(t1, 8)) / 2), x2 = Math.round((AW - textW(t2, 4)) / 2);
  // contorno oscuro completo: se lee aunque pase un cocinero de delantal blanco por atrás
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) { ptext(t1, x1 + dx, 100 + dy, '#2a1b22', null, 8); ptext(t2, x2 + dx, 148 + dy, '#2a1b22', null, 4); }
  ptext(t1, x1, 100, '#f7c548', null, 8); ptext(t2, x2, 148, '#fbefd5', null, 4);
  cx.globalAlpha = 1;
}

function bracket(x0, y0, x1, y1, c) {
  r(x0, y0, 5, 2, c); r(x0, y0, 2, 5, c); r(x1 - 4, y0, 5, 2, c); r(x1 - 1, y0, 2, 5, c);
  r(x0, y1 - 1, 5, 2, c); r(x0, y1 - 4, 2, 5, c); r(x1 - 4, y1 - 1, 5, 2, c); r(x1 - 1, y1 - 4, 2, 5, c);
}
function drawHover(hv) {
  const col = '#f7c548';
  if (hv.kind === 'cust') {
    const c = hv.c;
    if (!canTouch(c)) return;
    const x = X2(c.x), y = X2(c.y);
    bracket(x - 14, y - 48, x + 13, y + 3, col);
    const label = R.faina > 0 ? tr('ESPERA') : tr('FAINA');
    ptext(label, x - Math.floor(textW(label) / 2), y + 6, col);
  } else if (hv.kind === 'table') {
    if (!R.tables[hv.t] || !tableDirty(hv.t)) return;
    const tb = R.tables[hv.t], x = X2(tb.px), y = X2(tb.py), label = tr('LIMPIAR');
    bracket(x - 34, y - 18, x + 33, y + 20, col);
    ptext(label, x - Math.floor(textW(label) / 2), y + 24, col);
  } else if (hv.kind === 'cook') {
    const k = hv.k, x = X2(k.x), y = COOK_Y * 2;
    bracket(x - 14, y - 50, x + 13, y + 6, col);
    const label = k.state === 'rest' ? tr('DESCANSA') : k.rest ? tr('SIGUE') : tr('DESCANSO');
    ptext(label, x - Math.floor(textW(label) / 2), y - 64, col);
  }
}

function draw() {
  if (!S || !R) return;
  const day = phase === 'day';
  const h = day ? Math.min(OPEN_H + HOURS, hourNow()) : 11;
  drawBackground(h);
  R.ovens.forEach(drawOven);
  if (S.built.local) R.cooks.forEach(drawCook);   // en el terreno todavía no hay cocina
  drawCounterItems();
  const ents = [];
  R.tables.forEach((tb, ti) => ents.push({ y: tb.py + 1, d: () => drawTable(ti) }));
  for (const it of S.layout) if (it.t !== 'mesa') ents.push({ y: GY0 + (it.r + ITEMS[it.t].h) * TILE - 2, d: () => drawItem(it) });
  for (const c of R.customers) ents.push({ y: c.y + (c.state === 'eating' ? 3 : 0), d: () => drawCustomer(c) });
  for (const w of R.waiters) ents.push({ y: w.y, d: () => drawWaiter(w) });
  for (const m of R.motos) if (m.state !== 'away') ents.push({ y: motoPark(m.i).y, d: () => drawMoto(m) });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
  if (overlay === 'edit') { drawEditor(); return; }
  drawLighting(h);   // antes de globitos y textos: la noche no los oscurece
  R.customers.forEach(drawBubble);
  drawFx();
  R.floats.forEach(f => ptext(f.txt, X2(f.x), X2(f.y), f.col));
  drawConfetti();
  if (day) drawDayCard();
  if (day && R.hover && !modal) drawHover(R.hover);

  if (day && R.powerCut > 0 && !S.wood) {
    cx.fillStyle = 'rgba(0,0,30,.4)'; cx.fillRect(300, 0, 340, 172);
    ptext(tr('SIN LUZ {m}MIN', { m: Math.ceil(R.powerCut / HOUR_LEN * 60) }), 424, 8, '#f7c548');
  }
  if (day && R.turbo > 0) {
    cx.fillStyle = `rgba(255,120,0,${0.25 + 0.15 * Math.sin(performance.now() / 70)})`;
    cx.fillRect(300, 0, 340, 4); cx.fillRect(300, 168, 340, 4); cx.fillRect(300, 0, 4, 172); cx.fillRect(636, 0, 4, 172);
    ptext(tr('TURBO'), 444, 8, '#ff9f43');
  }
  if (day && R.closing) { const cl = tr('CERRADO'); r(12, 184, textW(cl) + 6, 14, '#2d3436'); ptext(cl, 14, 186, '#e74c3c', null); }
  if (day && paused && !modal && !overlay && !hintOpen) {
    const pz = tr('PAUSA');
    cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(0, 0, AW, AH);
    ptext(pz, Math.round((AW - textW(pz, 6)) / 2), 160, '#f7c548', '#000', 6);
  }
}
