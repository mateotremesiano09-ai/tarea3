'use strict';
/* =========================================================
   Simulación del salón: layout, clientes, mesas e interacción
   ========================================================= */

// ---------- Layout (coordenadas del canvas 320x180) ----------
const COOK_Y = 82, QUEUE_Y = 112, LANE_Y = 123;
const ovenX = i => 178 + i * 35;
const cookHome = i => 174 + i * 40;
const queueSlot = i => ({ x: 166 - i * 13, y: QUEUE_Y });
const tablePos = t => ({ x: 24 + (t % 4) * 36, y: 141 + Math.floor(t / 4) * 27 });
// Cada mesa tiene 2 sillas. ax = pasillo por el que se llega sin atravesar muebles.
function seatPos(s) {
  const t = tablePos(s >> 1), side = s & 1 ? 1 : -1;
  return { x: t.x + side * 13, y: t.y + 4, ax: t.x + side * 18 };
}
const waiterHome = i => ({ x: 180 + i * 10, y: 130 });
const motoPark = i => ({ x: 290, y: 160 + i * 13 });

function buildRuntime() {
  R = {
    t: 0, customers: [], queue: [], orders: [], delivOrders: [], deliv: [], floats: [], fx: [],
    cooks: [], ovens: [], seats: [], waiters: [], motos: [], tableClaim: [],
    closing: false, extra: 0, forced: false, id: 0,
    st: {
      served: 0, lostWait: 0, lostPrice: 0, lostStock: 0, lostFull: 0, lostClosed: 0,
      revenue: 0, tips: 0, refunds: 0, deliv: 0, delivLost: 0, fainas: 0, bulkPay: 0, extraCost: 0, events: [],
    },
    criticAt: -1, criticSpawned: false, midAt: -1, midDone: false,
    faina: 0, turbo: 0, turboCd: 0, powerCut: 0, boost: 1, phoneT: 0, bulk: null, hover: null,
  };
  for (let i = 0; i < S.tables * 2; i++) R.seats.push({ occ: null, dirty: false });
  for (let t = 0; t < S.tables; t++) R.tableClaim.push(null);
  S.staff.forEach((c, i) => R.cooks.push({
    c, x: cookHome(i), home: cookHome(i), state: 'idle', t: 0, order: null, oven: null,
    anim: Math.random() * 10, energy: 100, rest: false,
  }));
  for (let i = 0; i < S.ovens; i++) R.ovens.push({ x: ovenX(i), slots: [], reserved: 0, broken: false });
  for (let i = 0; i < S.waiters; i++) { const p = waiterHome(i); R.waiters.push({ i, x: p.x, y: p.y, path: [], speed: 42, state: 'idle', t: 0, table: -1, frame: 0 }); }
  for (let i = 0; i < S.motos; i++) R.motos.push({ i, x: motoPark(i).x, state: 'park', t: 0, order: null });
}

// ---------- Tiempo y demanda ----------
const hourNow = () => OPEN_H + R.t / HOUR_LEN;
function clockStr(t) {
  const h = OPEN_H + t / HOUR_LEN;
  return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 6) * 10).padStart(2, '0');
}
function peak(h) {
  if (h >= 12 && h < 14) return 1.6;
  if (h >= 20 && h < 22) return 1.7;
  if (h >= 15 && h < 18) return 0.6;
  return 1;
}
function rivalMult() { return S.rival ? clamp(1 + (S.rep - S.rival.rep) * 0.1, 0.7, 1.2) : 1; }
function flowPerHour(h) {
  const ev = curEvent();
  return 3.2 * (0.4 + S.rep / 4) * (1 + S.decor * 0.12) * (1 + S.tables * 0.02) * MARKETING[S.marketing].mult
    * curWeather().flow * ((ev && ev.flow) || 1) * rivalMult() * R.boost * peak(h);
}
function delivPerHour(h) {
  if (!S.delivery || !S.motos) return 0;
  const ev = curEvent();
  return 0.9 * (0.4 + S.rep / 4) * MARKETING[S.marketing].mult * curWeather().deliv * ((ev && ev.deliv) || 1) * rivalMult() * peak(h);
}
function chooseRecipe() {
  const ev = curEvent();
  return S.unlocked[wpickIdx(S.unlocked.map(id => PZ[id].pop * (S.trend === id ? 2.5 : 1) * (ev && ev.fav === id ? 3 : 1)))];
}
function willingness(id, special) {
  const ev = curEvent();
  return PZ[id].base * rnd(0.9, 1.5) * (0.9 + S.rep * 0.05) * (S.trend === id ? 1.15 : 1) * ((ev && ev.will) || 1) * (special ? 1.1 : 1);
}

// ---------- Reputación y dinero ----------
// La reputación es un promedio móvil de la satisfacción (0-1 → 0-5 estrellas)
function repSample(sat) { S.rep = clamp(S.rep + (sat * 5 - S.rep) * 0.03, 0, 5); }
function bumpRep(d) { S.rep = clamp(S.rep + d, 0, 5); }
function pay(amount, x, y) { S.cash += amount; R.st.revenue += amount; floatText(x, y, '+$' + amount, '#f7c548'); SFX.coin(); }
function cancelOrder(o) {
  if (o.done || o.cancel) return false;
  o.cancel = true;
  if (o.paid) { S.cash -= o.price; R.st.revenue -= o.price; R.st.refunds += o.price; }
  return true;
}
function countSale(o) { S.totalSales += o.price; S.sold++; checkRank(); checkAch(); }
function satisfaction(o, waitRatio, sits, remote = false) {
  let s = 0.6 + (S.wood ? 0.15 : 0) + (o.willing - o.price) / o.willing * 0.6 - waitRatio * 0.5;
  if (!remote) {
    const dirty = R.seats.filter(x => x.dirty).length;
    s += S.decor * 0.07 + (sits ? 0.05 : 0) - Math.min(0.15, dirty * 0.03) + (o.c && o.c.gift ? 0.05 : 0);
  }
  return clamp(s, 0, 1);
}

// ---------- Clientes ----------
function makeLook(type) {
  return {
    skin: pick(SKIN), hair: pick(HAIR), pants: pick(PANTS), long: Math.random() < 0.4,
    shirt: type === 'critic' ? '#111' : type === 'vip' ? '#ff6ec7' : pick(SHIRT),
  };
}
function spawnCustomer(type = 'normal', force = false) {
  if (!force && R.queue.length >= QUEUE_MAX) { R.st.lostFull++; return null; }
  const patMult = (1 + S.decor * 0.1) * (curWeather().pat || 1) * (S.day <= 3 ? 1.25 : 1) * (type === 'critic' ? 0.8 : 1);
  const c = {
    id: ++R.id, type, x: -12, y: QUEUE_Y, path: [], speed: rnd(28, 36), state: 'queue',
    maxPat: 45 * patMult, pat: 0, look: makeLook(type), bubble: null, bubbleT: 0,
    seat: -1, frame: Math.random() * 10, box: false, order: null, gift: false, sat: 0,
  };
  c.pat = c.maxPat;
  R.customers.push(c);
  R.queue.push(c);
  if (Math.random() < 0.5) SFX.bell();
  return c;
}
function say(c, b, t = 2) { c.bubble = b; c.bubbleT = t; }
function floatText(x, y, txt, col) { R.floats.push({ x, y, txt, col, t: 1.4 }); }
function addFx(x, y) { R.fx.push({ x, y, t: 0.8 }); }

function exitPath(c) {
  const p = [];
  if (c.seat >= 0) { const s = seatPos(c.seat); p.push({ x: s.ax, y: s.y }, { x: s.ax, y: LANE_Y }); }
  else if (c.x > 6 && Math.abs(c.y - LANE_Y) > 1) p.push({ x: c.x, y: LANE_Y });
  if (c.x > 6) p.push({ x: 6, y: LANE_Y });
  p.push({ x: -14, y: QUEUE_Y + 2 });
  return p;
}
function verdict(c, sat) {
  if (c.type === 'critic') {
    const ok = sat >= 0.7;
    bumpRep(ok ? 0.5 : -0.5);
    toast(ok ? '🎩 ¡El crítico quedó encantado! +reputación' : '🎩 El crítico se fue disconforme. -reputación');
    if (ok) { SFX.fanfare(); unlockAch('critico'); } else SFX.bad();
    R.st.events.push(ok ? '🎩 Crítico contento' : '🎩 Crítico disconforme');
  } else if (c.type === 'vip') {
    const ok = sat >= 0.6;
    bumpRep(ok ? 0.4 : -0.4);
    if (ok) R.boost = 1.25;
    toast(ok ? '📸 ¡La influencer te recomendó! Vienen más clientes.' : '📸 La influencer te dejó una mala reseña...');
    if (ok) SFX.fanfare(); else SFX.bad();
    R.st.events.push(ok ? '📸 Influencer feliz' : '📸 Influencer enojada');
  }
}
function leave(c, reason) {
  const qi = R.queue.indexOf(c);
  if (qi >= 0) R.queue.splice(qi, 1);
  if (c.order && cancelOrder(c.order)) floatText(c.x - 6, c.y - 26, '-$' + c.order.price, '#e74c3c');
  c.state = 'leaving';
  c.path = exitPath(c);
  if (reason === 'wait') { R.st.lostWait++; say(c, 'angry', 3); repSample(0); SFX.angry(); verdict(c, 0); }
  else if (reason === 'price') { R.st.lostPrice++; say(c, 'price', 3); repSample(0.45); verdict(c, 0.3); }
  else if (reason === 'stock') { R.st.lostStock++; say(c, 'stock', 3); repSample(0.25); SFX.angry(); verdict(c, 0.1); }
  else if (reason === 'closed') { R.st.lostClosed++; say(c, 'sleep', 3); }
}
function decide(c) {
  let id = chooseRecipe();
  if (!hasStock(id)) {
    const alts = S.unlocked.filter(a => a !== id && hasStock(a));
    noteMiss(id);
    if (alts.length && Math.random() < 0.65) id = pick(alts);
    else return leave(c, 'stock');
  }
  const willing = willingness(id, c.type !== 'normal');
  const price = S.prices[id];
  if (price > willing) return leave(c, 'price');
  consume(id);
  pay(price, 166, 96);
  const o = { c, id, price, willing, kind: 'walk', paid: true, state: 'queued', cancel: false, done: false, t0: R.t };
  c.order = o;
  if (c.type === 'vip') R.orders.unshift(o); else R.orders.push(o);
  c.state = 'waiting';
  c.path = [{ x: 180, y: 117 }, { x: Math.round(rnd(196, 312)), y: Math.round(rnd(104, 117)) }];
  say(c, { pizza: id }, 99);
}
function freeSeat() {
  const free = R.seats.map((s, i) => (!s.occ && !s.dirty ? i : -1)).filter(i => i >= 0);
  return free.length ? pick(free) : -1;
}
function serveWalk(o) {
  const c = o.c;
  o.done = true;
  if (c.state !== 'waiting') return;
  const seat = freeSeat();
  const sits = seat >= 0 && Math.random() < 0.75;
  const sat = satisfaction(o, 1 - c.pat / c.maxPat, sits);
  c.sat = sat;
  R.st.served++;
  repSample(sat);
  verdict(c, sat);
  countSale(o);
  say(c, sat >= 0.7 ? 'heart' : sat >= 0.4 ? 'ok' : 'meh', 2.5);
  if (sits) {
    R.seats[seat].occ = c;
    c.seat = seat; c.state = 'toTable'; c.eat = rnd(10, 16);
    const p = seatPos(seat);
    c.path = [{ x: c.x, y: LANE_Y }, { x: p.ax, y: LANE_Y }, { x: p.ax, y: p.y }, { x: p.x, y: p.y }];
    if (R.seats.length >= 8 && R.seats.every(x => x.occ)) unlockAch('lleno');
  } else {
    c.box = true; c.state = 'leaving'; c.path = exitPath(c);
  }
}
function finishMeal(c) {
  const tip = c.sat > 0.55 ? Math.max(1, Math.round(c.order.price * 0.15 * c.sat)) : 0;
  if (tip) { S.cash += tip; R.st.tips += tip; floatText(c.x - 4, c.y - 22, '+$' + tip, '#2ecc71'); SFX.coin(); }
  const seat = R.seats[c.seat];
  seat.occ = null; seat.dirty = true;
  c.state = 'leaving';
  c.path = exitPath(c);
  c.seat = -1;
  hint('dirty');
}
function moveAlong(e, dt) {
  if (!e.path.length) return false;
  const tg = e.path[0];
  const dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy), step = e.speed * dt;
  if (d <= step) { e.x = tg.x; e.y = tg.y; e.path.shift(); }
  else { e.x += dx / d * step; e.y += dy / d * step; }
  return true;
}
function updateCustomers(dt) {
  let ordering = R.queue.some(c => c.state === 'ordering');
  for (const c of R.customers) {
    c.frame += dt * 8;
    if (c.bubbleT > 0 && c.bubbleT < 90) { c.bubbleT -= dt; if (c.bubbleT <= 0) c.bubble = null; }
    if (c.state === 'queue' || c.state === 'ordering' || c.state === 'waiting') {
      c.pat -= dt;
      if (c.pat < c.maxPat * 0.45) hint('patience');
      if (c.pat <= 0) { leave(c, 'wait'); continue; }
    }
    if (c.state === 'queue') {
      const i = R.queue.indexOf(c), s = queueSlot(i);
      if ((c.x !== s.x || c.y !== s.y) && (!c.path.length || c.path[0].x !== s.x)) c.path = [s];
      if (i === 0 && !c.path.length && !ordering) { c.state = 'ordering'; c.ot = 0.8; ordering = true; say(c, 'think', 99); }
    } else if (c.state === 'ordering') {
      c.ot -= dt;
      if (c.ot <= 0) { R.queue.splice(R.queue.indexOf(c), 1); ordering = false; c.bubble = null; decide(c); }
    } else if (c.state === 'toTable') {
      if (!c.path.length) c.state = 'eating';
    } else if (c.state === 'eating') {
      c.eat -= dt;
      if (c.eat <= 0) finishMeal(c);
    }
    moveAlong(c, dt);
  }
  R.customers = R.customers.filter(c => !(c.state === 'leaving' && !c.path.length));
}

// ---------- Bucle de la jornada ----------
function update(dt) {
  R.t += dt;
  const h = hourNow();
  if (!R.closing) {
    if (R.t >= DAY_LEN) { R.closing = true; toast('🔒 Cerramos la puerta. Atendemos a los que quedan.'); }
    else {
      if (Math.random() < flowPerHour(h) / HOUR_LEN * dt) spawnCustomer();
      if (Math.random() < delivPerHour(h) / HOUR_LEN * dt) phoneOrder();
      if (R.criticAt >= 0 && !R.criticSpawned && R.t >= R.criticAt) { R.criticSpawned = true; spawnCustomer('critic', true); }
      if (R.midAt >= 0 && !R.midDone && R.t >= R.midAt) { R.midDone = true; triggerMidday(); }
    }
  } else R.extra += dt;
  R.faina = Math.max(0, R.faina - dt);
  R.turbo = Math.max(0, R.turbo - dt);
  R.turboCd = Math.max(0, R.turboCd - dt);
  R.powerCut = Math.max(0, R.powerCut - dt);
  R.phoneT = Math.max(0, R.phoneT - dt);
  if (R.queue.length >= 5 && R.turboCd <= 0) hint('turbo');

  updateCustomers(dt);
  updateKitchen(dt);

  for (const f of R.floats) { f.t -= dt; f.y -= dt * 12; }
  R.floats = R.floats.filter(f => f.t > 0);
  for (const f of R.fx) f.t -= dt;
  R.fx = R.fx.filter(f => f.t > 0);

  if (R.closing) {
    if (R.extra > 45 && !R.forced) forceClose();
    if (!R.customers.length && !kitchenBusy()) endDay();
  }
}
function kitchenBusy() {
  return R.orders.some(o => !o.cancel) || R.delivOrders.length > 0 || R.deliv.some(o => !o.cancel)
    || R.motos.some(m => m.state !== 'park') || !!(R.bulk && !R.bulk.over);
}
function forceClose() {
  R.forced = true;
  R.customers.forEach(c => {
    if (c.state === 'eating') c.eat = Math.min(c.eat, 0.5);
    else if (c.state === 'queue' || c.state === 'ordering' || c.state === 'waiting') leave(c, 'closed');
  });
  R.delivOrders.forEach(o => { if (cancelOrder(o)) R.st.lostClosed++; });
  R.delivOrders = [];
  R.deliv = [];
  if (R.bulk && !R.bulk.over) failBulk();
  R.orders = [];
}

// ---------- Interacción con el mouse / dedo ----------
const tableDirty = t => R.seats[t * 2].dirty || R.seats[t * 2 + 1].dirty;
const dirtyTables = () => { let n = 0; for (let t = 0; t < S.tables; t++) if (tableDirty(t)) n++; return n; };
const canTouch = c => c.state === 'queue' || c.state === 'ordering' || c.state === 'waiting';
function entityAt(x, y) {
  for (let t = 0; t < S.tables; t++) {
    const p = tablePos(t);
    if (tableDirty(t) && x >= p.x - 16 && x <= p.x + 16 && y >= p.y - 9 && y <= p.y + 10) return { kind: 'table', t };
  }
  const cs = R.customers.filter(canTouch).sort((a, b) => b.y - a.y);
  for (const c of cs) if (x >= c.x - 6 && x <= c.x + 6 && y >= c.y - 23 && y <= c.y + 1) return { kind: 'cust', c };
  for (const k of R.cooks) if (x >= k.x - 6 && x <= k.x + 6 && y >= COOK_Y - 23 && y <= COOK_Y + 3) return { kind: 'cook', k };
  return null;
}
function clickAt(x, y) {
  if (phase !== 'day' || !R || modal || overlay) return;
  const e = entityAt(x, y);
  if (!e) return;
  if (e.kind === 'table') cleanTable(e.t, true);
  else if (e.kind === 'cust') giveFaina(e.c);
  else if (e.kind === 'cook') toggleRest(e.k);
}
function giveFaina(c) {
  if (c.pat >= c.maxPat * 0.95) { floatText(c.x - 10, c.y - 28, 'TRANQUI', '#dfe6e9'); return; }
  if (R.faina > 0) { floatText(c.x - 8, c.y - 28, 'ESPERA', '#dfe6e9'); SFX.bad(); return; }
  if (stockQty('masa') < 1) { toast('🫓 No queda masa para hacer fainá.'); SFX.bad(); return; }
  useIng('masa', 1);
  c.pat = Math.min(c.maxPat, c.pat + c.maxPat * 0.4);
  c.gift = true;
  R.faina = FAINA_CD;
  R.st.fainas++;
  if (!c.bubble || !c.bubble.pizza) say(c, 'heart', 1.2);   // no tapar el globito con su pedido
  floatText(c.x - 8, c.y - 30, 'FAINA', '#f7c548');
  SFX.pop();
}
function cleanTable(t, byHand) {
  if (!tableDirty(t)) return;
  R.seats[t * 2].dirty = false;
  R.seats[t * 2 + 1].dirty = false;
  const p = tablePos(t);
  addFx(p.x, p.y - 4);
  SFX.clean();
  if (byHand) { S.cleaned++; checkAch(); }
}
function toggleRest(k) {
  if (k.state === 'rest') return;
  k.rest = !k.rest;
  floatText(k.x - 12, COOK_Y - 32, k.rest ? 'DESCANSO' : 'SIGUE', k.rest ? '#74b9ff' : '#dfe6e9');
  SFX.pop();
}
function useTurbo() {
  if (phase !== 'day' || !R || paused || R.turboCd > 0) return;
  R.turbo = TURBO_LEN;
  R.turboCd = TURBO_CD;
  SFX.whoosh();
  toast('🔥 ¡Cocina a full! (cansa a los cocineros)');
}
