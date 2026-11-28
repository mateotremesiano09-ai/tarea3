'use strict';
/* =========================================================
   Sprites (pizzas, hornos, personas, motos) y composición
   ========================================================= */

// Pizza de 7x7: los puntitos son los ingredientes de la receta
const PIZZA_SPOTS = [[2, 2], [4, 4], [4, 2], [2, 4], [3, 3], [3, 1], [1, 3], [5, 3]];
function drawPizza(x, y, id) {
  const crust = '#d68910', ch = '#f7dc6f', p = getRecipe(id);
  r(x + 2, y, 3, 1, crust); r(x + 1, y + 1, 5, 1, crust); r(x, y + 2, 7, 3, crust); r(x + 1, y + 5, 5, 1, crust); r(x + 2, y + 6, 3, 1, crust);
  r(x + 2, y + 1, 3, 1, ch); r(x + 1, y + 2, 5, 3, ch); r(x + 2, y + 5, 3, 1, ch);
  if (p.ing.salsa) { r(x + 3, y + 3, 1, 1, '#e67e22'); r(x + 2, y + 1, 1, 1, '#e67e22'); }
  const cols = [];
  recTops(p).forEach(k => ING[k].c.forEach(c => cols.push(c)));
  cols.slice(0, 4).forEach((c, i) => {
    const a = PIZZA_SPOTS[(i * 2) % PIZZA_SPOTS.length], b = PIZZA_SPOTS[(i * 2 + 1) % PIZZA_SPOTS.length];
    r(x + a[0], y + a[1], 1, 1, c); r(x + b[0], y + b[1], 1, 1, c);
  });
}

function drawOven(ov, i) {
  const x = ov.x, y = 22, works = ovenWorks(ov);
  const baking = ov.slots.length > 0 && works;
  if (baking && !S.wood) drawSteam(x, y + 6, i);
  const flick = Math.sin(performance.now() / (R.turbo > 0 ? 35 : 70) + i) > 0;
  if (S.wood) {
    r(x + 2, y + 30, 26, 6, '#5d4037');
    r(x + 8, y, 14, 2, '#a0522d'); r(x + 4, y + 2, 22, 3, '#a0522d'); r(x + 2, y + 5, 26, 25, '#a0522d');
    for (let yy = y + 6; yy < y + 30; yy += 4) r(x + 2, yy, 26, 1, '#7b3f22');
    r(x + 12, y - 6, 6, 6, '#6d4c41');
    if (baking && flick) { r(x + 13, y - 10, 2, 3, '#bbb'); r(x + 15, y - 14, 2, 3, '#ddd'); }
    r(x + 8, y + 16, 14, 14, '#1a0f0a'); r(x + 10, y + 14, 10, 2, '#1a0f0a');
    if (baking) { r(x + 9, y + 24, 12, 6, flick ? '#e67e22' : '#f39c12'); r(x + 11, y + 22, 8, 3, flick ? '#f1c40f' : '#e74c3c'); }
    else { r(x + 9, y + 27, 12, 3, '#4e342e'); r(x + 11, y + 26, 3, 1, '#c0392b'); }
  } else {
    r(x, y + 6, 30, 30, '#7f8c8d'); r(x + 1, y + 7, 28, 3, '#bdc3c7');
    r(x + 4, y + 13, 22, 14, '#2d3436');
    r(x + 5, y + 14, 20, 12, baking ? (flick ? '#e67e22' : '#d35400') : '#3d3d3d');
    r(x + 4, y + 29, 3, 3, '#2d3436'); r(x + 10, y + 29, 3, 3, '#2d3436');
    r(x + 22, y + 29, 5, 3, works ? (baking ? '#2ecc71' : '#f1c40f') : '#c0392b');
    r(x + 2, y + 36, 3, 2, '#4a4a4a'); r(x + 25, y + 36, 3, 2, '#4a4a4a');
  }
  ov.slots.forEach((s, k) => {
    drawPizza(x + (S.wood ? 8 + k * 8 : 6 + k * 10), y + 19, s.order.id);
    const p = clamp(s.t / s.total, 0, 1), by = S.wood ? y + 8 : y + 2;
    r(x + 3 + k * 13, by, 11, 3, '#000');
    r(x + 4 + k * 13, by + 1, Math.round(9 * p), 1, p > 0.8 ? '#2ecc71' : '#f1c40f');
  });
  if (ov.broken) {
    const t = performance.now() / 400;
    r(x + 10 + Math.sin(t) * 2, y - 2 - (t * 6 % 6), 4, 3, '#636e72');
    r(x + 16 + Math.cos(t) * 2, y - 6 - (t * 4 % 6), 3, 3, '#b2bec3');
    ptext('X', x + 13, y + 17, '#e74c3c');
  }
}

function drawCook(k) {
  const x = Math.round(k.x), y = COOK_Y;
  const walking = k.state === 'toOven' || Math.abs(k.x - k.home) > 0.5;
  const frame = k.state === 'rest' ? 3 : walking ? 1 + Math.floor(k.anim / 2) % 2 : 0;
  const skin = k.c.owner ? '#e0ac69' : '#f5cba7';
  cx.drawImage(cookSprite(k, frame), x - 10, y - 26);
  if (k.state === 'prep') { const a = Math.floor(k.anim) % 2; r(x - 6, y - 9 + a, 2, 2, skin); r(x + 4, y - 8 - a, 2, 2, skin); }
  if (k.order && k.state !== 'rest') {
    if (k.state === 'toOven' || k.state === 'needOven') {   // la pizza cruda en la pala, camino al horno
      r(x + 3, y - 6, 1, 6, '#8d6e63'); r(x - 1, y - 11, 9, 1, '#a1887f'); drawPizza(x, y - 18, k.order.id);
    } else { r(x - 4, y - 5, 9, 2, '#f1d9a7'); if (k.t < 1.5) r(x - 3, y - 6, 7, 1, '#f7dc6f'); }
  }
  if (k.state === 'needOven') ptext('...', x - 5, y - 30, '#fff');
  if (k.state === 'rest') { const f = Math.floor(performance.now() / 400) % 3; ptext('Z', x + 3 + f, y - 26 - f * 2, '#74b9ff'); }
  else if (k.rest) ptext('Z', x + 4, y - 26, '#74b9ff', null);
  if ((k.energy < 25 || R.turbo > 0) && Math.floor(performance.now() / 250) % 2) r(x + 4, y - 16, 1, 2, '#74b9ff');
  // Barra de energía
  const e = clamp(k.energy / 100, 0, 1);
  r(x - 4, y + 1, 8, 2, '#000');
  r(x - 4, y + 1, Math.max(1, Math.round(8 * e)), 2, e > 0.5 ? '#2ecc71' : e > 0.25 ? '#f1c40f' : '#e74c3c');
}

function drawCustomer(c) {
  const x = Math.round(c.x), y = Math.round(c.y), L = c.look;
  const sitting = c.state === 'eating';
  const frame = sitting ? 3 : c.path.length ? 1 + Math.floor(c.frame / 2) % 2 : 0;
  cx.drawImage(customerSprite(c, frame), x - 12, y - 26);
  if (c.bubble === 'angry') r(x - 1, y - 11, 2, 1, '#000');
  if (c.reg && canTouch(c)) { const nm = tr(c.reg.short); ptext(nm, x - Math.floor(textW(nm) / 2), y - 29, '#f7c548'); }
  if (c.box) { r(x + 2, y - 9, 8, 3, '#efebe9'); r(x + 2, y - 9, 8, 1, '#c0392b'); }
  if (canTouch(c)) {
    const p = clamp(c.pat / c.maxPat, 0, 1);
    r(x - 5, y - 22, 10, 2, '#000');
    r(x - 5, y - 22, Math.max(1, Math.round(10 * p)), 2, p > 0.5 ? '#2ecc71' : p > 0.25 ? '#f1c40f' : '#e74c3c');
  }
}

function drawWaiter(w) {
  const x = Math.round(w.x), y = Math.round(w.y);
  cx.drawImage(waiterSprite(w.path.length ? 1 + Math.floor(w.frame / 2) % 2 : 0), x - 10, y - 26);
  if (w.state === 'clean') { const a = Math.floor(performance.now() / 120) % 2; r(x + 4 + a * 2, y - 8, 3, 2, '#74b9ff'); }
  else { r(x + 4, y - 9, 1, 4, '#e0ac69'); r(x + 3, y - 11, 5, 1, '#bdc3c7'); }
}

function drawMoto(m) {
  const p = motoPark(m.i), x = Math.round(m.x), y = p.y;
  const moving = m.state !== 'park';
  const bob = moving ? Math.floor(performance.now() / 80) % 2 : 0;
  r(x, y - 3, 5, 4, '#111'); r(x + 13, y - 3, 5, 4, '#111');
  r(x + 1, y - 2, 3, 2, '#636e72'); r(x + 14, y - 2, 3, 2, '#636e72');
  r(x + 3, y - 7 - bob, 12, 4, '#c0392b'); r(x + 14, y - 10 - bob, 2, 4, '#7f8c8d');
  r(x + 6, y - 9 - bob, 6, 2, '#111');
  r(x - 1, y - 14 - bob, 7, 6, m.order ? '#e17055' : '#d63031'); r(x, y - 13 - bob, 5, 1, '#fff');
  // repartidor
  r(x + 8, y - 15 - bob, 5, 6, '#f1c40f'); r(x + 8, y - 20 - bob, 5, 5, '#e0ac69'); r(x + 7, y - 21 - bob, 7, 3, '#e74c3c');
  if (moving) r(x - 4, y - 2, 3, 1, '#b2bec3');
}

function drawBubble(c) {
  if (!c.bubble) return;
  const x = Math.round(c.x), y = Math.round(c.y) - 34;
  r(x - 6, y, 13, 10, '#000'); r(x - 5, y + 1, 11, 8, '#fff');
  r(x - 1, y + 10, 2, 2, '#fff'); r(x - 2, y + 10, 1, 2, '#000'); r(x + 1, y + 10, 1, 2, '#000');
  const b = c.bubble;
  if (b.pizza) drawPizza(x - 3, y + 1, b.pizza);
  else if (b === 'heart') { r(x - 3, y + 2, 2, 2, '#e74c3c'); r(x + 1, y + 2, 2, 2, '#e74c3c'); r(x - 3, y + 3, 6, 2, '#e74c3c'); r(x - 2, y + 5, 4, 1, '#e74c3c'); r(x - 1, y + 6, 2, 1, '#e74c3c'); }
  else if (b === 'ok') ptext('+', x - 1, y + 2, '#27ae60', null);
  else if (b === 'meh') ptext('-', x - 1, y + 2, '#e67e22', null);
  else if (b === 'angry') { ptext('!', x - 3, y + 2, '#e74c3c', null); ptext('!', x + 1, y + 2, '#e74c3c', null); }
  else if (b === 'price') ptext('$$', x - 4, y + 2, '#e74c3c', null);
  else if (b === 'stock') ptext('X', x - 1, y + 2, '#e74c3c', null);
  else if (b === 'think') ptext('?', x - 1, y + 2, '#2d3436', null);
  else if (b === 'sleep') ptext('Z', x - 1, y + 2, '#74b9ff', null);
}

function drawFx() {
  for (const f of R.fx) {
    if (f.kind === 'heart') {          // corazón que sube (cliente muy contento)
      const k = 1 - f.t / 1.1, x = Math.round(f.x + Math.sin(k * 9) * 2), y = Math.round(f.y - k * 12);
      cx.globalAlpha = clamp(f.t / 0.6, 0, 1);
      r(x - 2, y, 2, 1, '#ff6b81'); r(x + 1, y, 2, 1, '#ff6b81'); r(x - 2, y + 1, 5, 1, '#ff6b81'); r(x - 1, y + 2, 3, 1, '#ff6b81'); r(x, y + 3, 1, 1, '#ff6b81');
      cx.globalAlpha = 1;
    } else if (f.kind === 'puff') {    // humito de enojo
      const k = 1 - f.t / 1.1, s = Math.round(2 + k * 3);
      cx.globalAlpha = clamp(f.t, 0, 1) * 0.8;
      r(f.x - 4 - k * 3, f.y - k * 6, s, s, '#b2bec3'); r(f.x + 2 + k * 3, f.y - k * 7, s, s, '#b2bec3'); r(f.x - 1, f.y - 3 - k * 9, s, s, '#dfe6e9');
      cx.globalAlpha = 1;
    } else if (f.kind === 'coin') {    // moneda que salta de la caja
      const k = 1 - f.t / 1.1, x = Math.round(f.x), y = Math.round(f.y - Math.sin(k * Math.PI) * 10);
      cx.globalAlpha = clamp(f.t / 0.5, 0, 1);
      r(x - 1, y - 1, 3, 3, '#f7c548'); r(x - 1, y - 1, 1, 1, '#fff'); r(x + 1, y + 1, 1, 1, '#d68910');
      cx.globalAlpha = 1;
    } else {                           // destellos (mesa limpia)
      const k = 1 - f.t / 0.8, d = Math.round(2 + k * 6);
      const c = Math.floor(performance.now() / 80) % 2 ? '#fff' : '#f7c548';
      for (const [dx, dy] of [[-d, -d], [d, -d], [0, -d - 2], [-d, 1], [d, 1]]) { r(f.x + dx, f.y + dy, 1, 3, c); r(f.x + dx - 1, f.y + dy + 1, 3, 1, c); }
    }
  }
}
// Cartel grande al abrir: "DÍA 3" y el clima
function drawDayCard() {
  const e = (performance.now() - (R.cardT0 || -1e9)) / 2200;
  if (e < 0 || e > 1) return;
  const a = e < 0.15 ? e / 0.15 : e > 0.7 ? (1 - e) / 0.3 : 1;
  const t1 = tr('Día {d}', { d: S.day }), t2 = tr(weekday(S.day).n) + ' - ' + tr(curWeather().n).replace(/^[^A-Za-zÀ-ÿ]+/, '');
  cx.globalAlpha = a * 0.55; cx.fillStyle = '#1b1020'; cx.fillRect(0, 44, W, 42); cx.globalAlpha = a;
  const x1 = Math.round((W - textW(t1, 4)) / 2), x2 = Math.round((W - textW(t2, 2)) / 2);
  // contorno oscuro completo: se lee aunque pase un cocinero de delantal blanco por atrás
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) { ptext(t1, x1 + dx, 50 + dy, '#2a1b22', null, 4); ptext(t2, x2 + dx, 74 + dy, '#2a1b22', null, 2); }
  ptext(t1, x1, 50, '#f7c548', null, 4); ptext(t2, x2, 74, '#fbefd5', null, 2);
  cx.globalAlpha = 1;
}

function bracket(x0, y0, x1, y1, c) {
  r(x0, y0, 3, 1, c); r(x0, y0, 1, 3, c); r(x1 - 2, y0, 3, 1, c); r(x1, y0, 1, 3, c);
  r(x0, y1, 3, 1, c); r(x0, y1 - 2, 1, 3, c); r(x1 - 2, y1, 3, 1, c); r(x1, y1 - 2, 1, 3, c);
}
function drawHover(hv) {
  const col = '#f7c548';
  if (hv.kind === 'cust') {
    const c = hv.c;
    if (!canTouch(c)) return;
    const x = Math.round(c.x), y = Math.round(c.y);
    bracket(x - 7, y - 24, x + 6, y + 1, col);
    const label = R.faina > 0 ? tr('ESPERA') : tr('FAINA');
    ptext(label, x - Math.floor(textW(label) / 2), y + 3, col);
  } else if (hv.kind === 'table') {
    if (!R.tables[hv.t] || !tableDirty(hv.t)) return;
    const tb = R.tables[hv.t], label = tr('LIMPIAR');
    bracket(tb.px - 17, tb.py - 9, tb.px + 16, tb.py + 10, col);
    ptext(label, tb.px - Math.floor(textW(label) / 2), tb.py + 12, col);
  } else if (hv.kind === 'cook') {
    const k = hv.k, x = Math.round(k.x);
    bracket(x - 7, COOK_Y - 24, x + 6, COOK_Y + 3, col);
    const label = k.state === 'rest' ? tr('DESCANSA') : k.rest ? tr('SIGUE') : tr('DESCANSO');
    ptext(label, x - Math.floor(textW(label) / 2), COOK_Y - 31, col);
  }
}

function draw() {
  if (!S || !R) return;
  const day = phase === 'day';
  const h = day ? Math.min(OPEN_H + HOURS, hourNow()) : 11;
  drawBackground(h);
  if (S.built.local) drawPassersby(h);
  drawFridge();
  R.ovens.forEach(drawOven);
  if (S.built.local) R.cooks.forEach(drawCook);   // en el terreno todavía no hay cocina
  drawCounter();
  const ents = [];
  R.tables.forEach((tb, ti) => ents.push({ y: tb.py + 1, d: () => drawTable(ti) }));
  for (const it of S.layout) if (it.t !== 'mesa') ents.push({ y: GY0 + (it.r + ITEMS[it.t].h) * TILE - 2, d: () => drawItem(it) });
  for (const c of R.customers) ents.push({ y: c.y + (c.state === 'eating' ? 3 : 0), d: () => drawCustomer(c) });
  for (const w of R.waiters) ents.push({ y: w.y, d: () => drawWaiter(w) });
  for (const m of R.motos) if (m.state !== 'away') ents.push({ y: motoPark(m.i).y, d: () => drawMoto(m) });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
  if (overlay === 'edit') { drawEditor(); return; }
  R.customers.forEach(drawBubble);
  drawFx();
  R.floats.forEach(f => ptext(f.txt, Math.round(f.x), Math.round(f.y), f.col));
  drawConfetti();
  if (day) drawDayCard();
  if (day && R.hover && !modal) drawHover(R.hover);

  if (h >= 20) { cx.fillStyle = `rgba(20,10,60,${clamp((h - 20) / 3, 0, 1) * 0.18})`; cx.fillRect(0, 0, W, H); }
  if (day && R.powerCut > 0 && !S.wood) {
    cx.fillStyle = 'rgba(0,0,30,.4)'; cx.fillRect(150, 0, 170, 86);
    ptext(tr('SIN LUZ {m}MIN', { m: Math.ceil(R.powerCut / HOUR_LEN * 60) }), 212, 4, '#f7c548');
  }
  if (day && R.turbo > 0) {
    cx.fillStyle = `rgba(255,120,0,${0.25 + 0.15 * Math.sin(performance.now() / 70)})`;
    cx.fillRect(150, 0, 170, 2); cx.fillRect(150, 84, 170, 2); cx.fillRect(150, 0, 2, 86); cx.fillRect(318, 0, 2, 86);
    ptext(tr('TURBO'), 222, 4, '#ff9f43');
  }
  if (day && R.closing) { const cl = tr('CERRADO'); r(6, 92, textW(cl) + 3, 7, '#2d3436'); ptext(cl, 7, 93, '#e74c3c', null); }
  if (day && paused && !modal && !overlay && !hintOpen) {
    const pz = tr('PAUSA');
    cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(0, 0, W, H);
    ptext(pz, Math.round((W - textW(pz, 3)) / 2), 80, '#f7c548', '#000', 3);
  }
}
