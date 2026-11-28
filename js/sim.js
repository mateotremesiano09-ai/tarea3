'use strict';
/* =========================================================
   Simulación del salón: clientes, demanda, mesas e interacción
   ========================================================= */

const COOK_Y = 82, QUEUE_Y = 112, LANE_Y = 123;
const ovenX = i => 178 + i * 35;
const cookHome = i => 174 + i * 40;
const queueSlot = i => ({ x: 166 - i * 13, y: QUEUE_Y });
// Cajas: la 1 está donde termina la fila; la 2 (si la compraste) un poco a la derecha
const TILL_SPOT = [{ x: 166, y: QUEUE_Y }, { x: 189, y: QUEUE_Y }];
// Clientes que todavía no recibieron su pizza (pierden paciencia y se pueden tocar)
const inLine = c => c.state === 'queue' || c.state === 'toTill' || c.state === 'ordering' || c.state === 'waiting';
const waiterHome = i => ({ x: 180 + i * 10, y: 132 });
const motoPark = i => ({ x: 290, y: 160 + i * 13 });

function buildRuntime() {
  R = {
    t: 0, customers: [], queue: [], orders: [], delivOrders: [], deliv: [], floats: [], fx: [],
    cooks: [], ovens: [], tables: [], seats: [], tableClaim: [], waiters: [], motos: [],
    closing: false, extra: 0, forced: false, id: 0,
    st: {
      served: 0, lostWait: 0, lostPrice: 0, lostStock: 0, lostMenu: 0, lostFull: 0, lostClosed: 0,
      revenue: 0, tips: 0, drinks: 0, refunds: 0, deliv: 0, delivLost: 0, fainas: 0, bulkPay: 0, extraCost: 0,
      sold: {}, rej: {}, rep0: S.rep, dirtyT: 0,
      types: {}, events: [],
    },
    criticAt: -1, criticSpawned: false, midAt: -1, midDone: false, reviews: [],
    faina: 0, turbo: 0, turboCd: 0, powerCut: 0, boost: 1, phoneT: 0, bulk: null, hover: null,
  };
  buildSalon();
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
function clockStr(time) {
  const h = OPEN_H + time / HOUR_LEN;
  return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 6) * 10).padStart(2, '0');
}
function peak(h) {
  if (h >= 12 && h < 14) return 1.6;
  if (h >= 20 && h < 22) return 1.7;
  if (h >= 15 && h < 18) return 0.6;
  return 1;
}
const rivalMult = () => (S.rival ? clamp(1 + (S.rep - S.rival.rep) * 0.1, 0.7, 1.2) : 1);
const ambBonus = (per, max) => Math.min(max, ambiance() * per);
const tvMatch = () => S.event === 'partido' && hasItem('tele');
function flowPerHour(h) {
  const ev = curEvent();
  return 3.2 * (0.4 + S.rep / 4) * (1 + S.decor * 0.12) * (1 + tablesCount() * 0.02) * (1 + ambBonus(0.03, 0.3))
    * MARKETING[S.marketing].mult * curWeather().flow * ((ev && ev.flow) || 1) * (tvMatch() ? 1.2 : 1)
    * rivalMult() * R.boost * chapterMod('flow') * weekday(S.day).flow * seasonMod('flow') * peak(h);
}
const seasonMod = k => { const se = curSeason(); return (se && se[k]) || 1; };
const seasonMix = k => { const se = curSeason(); return (se && se.mix[k]) || 1; };
function delivPerHour(h) {
  if (!S.delivery || !S.motos) return 0;
  const ev = curEvent();
  return 0.9 * (0.4 + S.rep / 4) * MARKETING[S.marketing].mult * curWeather().deliv * ((ev && ev.deliv) || 1) * rivalMult() * weekday(S.day).flow * seasonMod('deliv') * peak(h);
}
// Qué tipo de cliente llega según la hora, la noticia del día (y el barrio en la campaña)
function pickType(h) {
  const base = MIX.find(m => h < m.to) || MIX[MIX.length - 1];
  const ev = curEvent(), keys = Object.keys(CTYPES);
  const wd = weekday(S.day).mix || {};
  return keys[wpickIdx(keys.map(k => base.w[k] * ((ev && ev.mix && ev.mix[k]) || 1) * (wd[k] || 1) * chapterMix(k) * seasonMix(k)))];
}
// Elige del menú según los gustos del cliente. null = nada le gusta.
function chooseRecipe(type) {
  const opts = S.menu.map(m => ({ id: m.id, a: appeal(m, type) }));
  if (Math.max(...opts.map(o => o.a)) < -0.3) return null;
  return opts[wpickIdx(opts.map(o => Math.exp(clamp(o.a, -2, 2) * 0.9)))];
}
function willingness(id, a, type, special) {
  const rec = getRecipe(id), ev = curEvent();
  return suggested(rec) * rnd(0.9, 1.5) * (0.9 + S.rep * 0.05) * CTYPES[type].will * (1 + clamp(a, -0.5, 1.5) * 0.08)
    * (S.trend && rec.ing[S.trend] ? 1.15 : 1) * ((ev && ev.will) || 1) * (special ? 1.1 : 1) * chapterMod('will');
}

// ---------- Reputación y dinero ----------
// La reputación es un promedio móvil de la satisfacción (0-1 → 0-5 estrellas)
// Promedio de opiniones, pero un solo día no mueve la reputación más de ±REP_DAY_CAP (los eventos sí)
const REP_DAY_CAP = 0.5;
function repSample(sat) {
  const r0 = R.st.rep0 != null ? R.st.rep0 : S.rep;
  S.rep = clamp(S.rep + (sat * 5 - S.rep) * 0.03, Math.max(0, Math.min(S.rep, r0 - REP_DAY_CAP)), Math.min(5, Math.max(S.rep, r0 + REP_DAY_CAP)));
}
function bumpRep(d) { S.rep = clamp(S.rep + d, 0, 5); }
function pay(amount, x, y) { S.cash += amount; R.st.revenue += amount; floatText(x, y, '+$' + amount, '#f7c548'); addFx(x + 6, y + 8, 'coin'); SFX.coin(); }
function cancelOrder(o) {
  if (o.done || o.cancel) return false;
  o.cancel = true;
  if (o.paid) { S.cash -= o.price; R.st.revenue -= o.price; R.st.refunds += o.price; }
  return true;
}
function countSale(o) {
  S.totalSales += o.price; S.sold++;
  if (getRecipe(o.id).ing.anana) S.anana++;
  checkRank(); checkAch();
}
function satisfaction(o, waitRatio, sits, remote = false) {
  let s = 0.6 + (S.wood ? 0.15 : 0) + (o.willing - o.price) / o.willing * 0.6 - waitRatio * 0.5 + clamp(o.appeal || 0, -1, 1.5) * 0.06;
  if (!remote) {
    const dirty = R.seats.filter(x => x.dirty).length;
    s += S.decor * 0.07 + ambBonus(0.02, 0.2) + (sits ? 0.05 : 0) - Math.min(0.15, dirty * 0.03) + (o.c && o.c.gift ? 0.05 : 0);
    if (o.c && o.c.ctype === 'hincha' && tvMatch()) s += 0.1;
  }
  return clamp(s, 0, 1);
}

// ---------- Clientes ----------
function makeLook(ctype, kind) {
  const look = { skin: pick(SKIN), hair: pick(HAIR), pants: pick(PANTS), shirt: pick(SHIRT), long: Math.random() < 0.4 };
  if (ctype === 'jubilado') look.hair = pick(['#dfe6e9', '#b2bec3', '#f5f6fa']);
  if (ctype === 'oficinista') { look.shirt = pick(['#ecf0f1', '#dfe6e9', '#a4b0be']); look.pants = '#2d3436'; }
  if (ctype === 'hincha') look.shirt = '#74b9ff';
  if (kind === 'critic') look.shirt = '#111111';
  if (kind === 'vip') look.shirt = '#ff6ec7';
  return look;
}
function spawnCustomer(kind = 'normal', force = false, ctype = null) {
  if (!force && R.queue.length >= queueMax()) { R.st.lostFull++; return null; }
  ctype = ctype || (kind === 'vip' ? 'turista' : pickType(hourNow()));
  const patMult = CTYPES[ctype].pat * (1 + S.decor * 0.1) * (1 + ambBonus(0.025, 0.25)) * (curWeather().pat || 1)
    * (S.day <= 3 ? 1.25 : 1) * (kind === 'critic' ? 0.8 : 1);
  const c = {
    id: ++R.id, kind, ctype, x: -12, y: QUEUE_Y, path: [], speed: rnd(28, 36), state: 'queue',
    maxPat: 45 * patMult, pat: 0, look: makeLook(ctype, kind), bubble: null, bubbleT: 0,
    seat: -1, frame: Math.random() * 10, box: false, order: null, gift: false, sat: 0,
  };
  c.pat = c.maxPat;
  if (S.weather === 'lluvia' && ctype !== 'jubilado' && Math.random() < 0.8) c.look.umbrella = pick(['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f1c40f', '#2d3436']);
  R.customers.push(c);
  R.queue.push(c);
  R.st.types[ctype] = (R.st.types[ctype] || 0) + 1;
  if (Math.random() < 0.5) SFX.bell();
  return c;
}
// Segundos que tarda un cliente en pedir y pagar en la caja
let ORDER_TIME = 0.8;
const orderTime = () => ORDER_TIME;
function say(c, b, time = 2) { c.bubble = b; c.bubbleT = time; }
function floatText(x, y, txt, col) { R.floats.push({ x, y, txt, col, t: 1.4 }); }
function addFx(x, y, kind = 'spark') { R.fx.push({ x, y, kind, t: kind === 'spark' ? 0.8 : 1.1 }); }

function exitPath(c) {
  if (c.seat >= 0) return pathFromSeat(c.seat);
  const p = [];
  if (c.x > 6 && Math.abs(c.y - LANE_Y) > 1) p.push({ x: c.x, y: LANE_Y });
  if (c.x > 6) p.push({ x: 6, y: LANE_Y });
  p.push({ x: -14, y: QUEUE_Y + 2 });
  return p;
}
function verdict(c, sat) {
  if (c.kind === 'critic') {
    const ok = sat >= 0.7;
    bumpRep(ok ? 0.5 : -0.5);
    toast(ok ? tr('¡El crítico quedó encantado! +reputación') : tr('El crítico se fue disconforme. -reputación'));
    if (ok) { SFX.fanfare(); unlockAch('critico'); } else SFX.bad();
    R.st.events.push(ok ? tr('Crítico contento') : tr('Crítico disconforme'));
  } else if (c.kind === 'vip') {
    const ok = sat >= 0.6;
    bumpRep(ok ? 0.4 : -0.4);
    if (ok) R.boost = 1.25;
    toast(ok ? tr('¡La influencer te recomendó! Vienen más clientes.') : tr('La influencer te dejó una mala reseña...'));
    if (ok) SFX.fanfare(); else SFX.bad();
    R.st.events.push(ok ? tr('Influencer feliz') : tr('Influencer enojada'));
  }
  if (c.reg) regularVerdict(c, sat);
}
// Reseñas: cada cliente deja anotado cómo le fue y qué le pesó (al cierre se muestran 3)
function noteReview(c, sat, reason, o) {
  if (!R.reviews || R.reviews.length >= 60) return;
  const ord = o || (c && c.order) || null;
  R.reviews.push({
    sat, reason, type: c ? c.ctype : pick(Object.keys(CTYPES)), id: c ? c.id : R.reviews.length + 1000, pz: ord ? ord.id : null,
    wait: c ? 1 - clamp(c.pat / c.maxPat, 0, 1) : 0, price: ord ? ord.price / Math.max(1, ord.willing) : 0,
    appeal: ord ? ord.appeal || 0 : 0, dirty: R.seats.filter(x => x.dirty).length,
  });
}
function leave(c, reason) {
  const qi = R.queue.indexOf(c);
  if (qi >= 0) R.queue.splice(qi, 1);
  if (c.order && cancelOrder(c.order)) floatText(c.x - 6, c.y - 26, '-$' + c.order.price, '#e74c3c');
  c.state = 'leaving';
  c.path = exitPath(c);
  if (reason === 'wait') { R.st.lostWait++; say(c, 'angry', 3); addFx(c.x, c.y - 20, 'puff'); repSample(0); SFX.angry(); verdict(c, 0); }
  else if (reason === 'price') { R.st.lostPrice++; say(c, 'price', 3); repSample(0.45); verdict(c, 0.3); }
  else if (reason === 'stock') { R.st.lostStock++; say(c, 'stock', 3); repSample(0.25); SFX.angry(); verdict(c, 0.1); }
  else if (reason === 'menu') { R.st.lostMenu++; say(c, 'meh', 3); repSample(0.35); verdict(c, 0.2); }
  else if (reason === 'closed') { R.st.lostClosed++; say(c, 'sleep', 3); }
  if (reason !== 'closed') noteReview(c, 0, reason);
}
function decide(c) {
  let ch = c.reg ? regularChoice(c) : chooseRecipe(c.ctype);
  if (!ch) return leave(c, 'menu');
  if (!hasStock(ch.id)) {
    noteMiss(ch.id);
    const alts = S.menu.filter(m => m.id !== ch.id && hasStock(m.id)).map(m => ({ id: m.id, a: appeal(m, c.ctype) })).filter(o => o.a > -0.3);
    if (alts.length && Math.random() < 0.65) ch = alts[wpickIdx(alts.map(o => Math.exp(clamp(o.a, -2, 2) * 0.9)))];
    else return leave(c, 'stock');
  }
  const willing = willingness(ch.id, ch.a, c.ctype, c.kind !== 'normal');
  const price = getRecipe(ch.id).price;
  if (price > willing) { R.st.rej[ch.id] = (R.st.rej[ch.id] || 0) + 1; return leave(c, 'price'); }
  consume(ch.id);
  R.st.sold[ch.id] = (R.st.sold[ch.id] || 0) + 1;
  pay(price, c.till ? TILL_SPOT[1].x : TILL_SPOT[0].x, 96);
  const o = { c, id: ch.id, price, willing, appeal: ch.a, kind: 'walk', paid: true, state: 'queued', cancel: false, done: false, t0: R.t };
  c.order = o;
  if (c.kind === 'vip') R.orders.unshift(o); else R.orders.push(o);
  c.state = 'waiting';
  c.spot = waitSpot();
  const dst = c.spot >= 0 ? WAIT_SPOTS[c.spot] : { x: Math.round(rnd(196, 312)), y: Math.round(rnd(104, 117)) };
  c.path = c.x > 178 ? [dst] : [{ x: 180, y: 117 }, dst];
  say(c, { pizza: ch.id }, 99);
}
// Lugares para esperar el pedido: dos filas escalonadas para que los globitos no se tapen entre sí
const WAIT_SPOTS = [];
for (let i = 0; i < 8; i++) WAIT_SPOTS.push({ x: 198 + i * 16, y: 105 });
for (let i = 0; i < 7; i++) WAIT_SPOTS.push({ x: 206 + i * 16, y: 116 });
function waitSpot() {
  const used = new Set(R.customers.filter(o => o.state === 'waiting').map(o => o.spot));
  const free = WAIT_SPOTS.map((s, i) => i).filter(i => !used.has(i));
  return free.length ? pick(free) : -1;
}
function freeSeat() {
  const free = R.seats.map((s, i) => (!s.occ && !s.dirty && s.route ? i : -1)).filter(i => i >= 0);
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
  noteReview(c, sat, null, o);
  verdict(c, sat);
  countSale(o);
  say(c, sat >= 0.7 ? 'heart' : sat >= 0.4 ? 'ok' : 'meh', 2.5);
  if (sat >= 0.8) addFx(c.x, c.y - 36, 'heart');
  if (sits) {
    R.seats[seat].occ = c;
    c.seat = seat; c.state = 'toTable'; c.eat = rnd(10, 16);
    c.path = pathToSeat(c, seat);
    if (hasItem('bebidas')) { S.cash += 2; R.st.drinks += 2; floatText(R.seats[seat].x - 4, R.seats[seat].y - 24, '+$2', '#74b9ff'); }
    if (R.seats.length >= 8 && R.seats.every(x => x.occ)) unlockAch('lleno');
  } else {
    c.box = true; c.state = 'leaving'; c.path = exitPath(c);
  }
}
function finishMeal(c) {
  const tip = c.sat > 0.55 ? Math.max(1, Math.round(c.order.price * 0.15 * c.sat * CTYPES[c.ctype].tip)) : 0;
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
  const busyTill = [false, false];
  for (const c of R.customers) if (c.state === 'ordering' || c.state === 'toTill') busyTill[c.till || 0] = true;
  for (const c of R.customers) {
    c.frame += dt * 8;
    if (c.bubbleT > 0 && c.bubbleT < 90) { c.bubbleT -= dt; if (c.bubbleT <= 0) c.bubble = null; }
    if (inLine(c)) {
      c.pat -= dt;
      if (c.pat < c.maxPat * 0.45) hint('patience');
      if (c.pat <= 0) { leave(c, 'wait'); continue; }
    }
    if (c.state === 'queue') {
      const i = R.queue.indexOf(c), s = queueSlot(i);
      if ((c.x !== s.x || c.y !== s.y) && (!c.path.length || c.path[0].x !== s.x)) c.path = [s];
      if (i === 0 && !c.path.length && !busyTill[0]) { c.state = 'ordering'; c.till = 0; c.ot = orderTime(); busyTill[0] = true; say(c, 'think', 99); }
      else if (i === 1 && S.registers > 1 && busyTill[0] && !busyTill[1]) {   // el que sigue va a la segunda caja
        R.queue.splice(i, 1); c.state = 'toTill'; c.till = 1; c.path = [TILL_SPOT[1]]; busyTill[1] = true;
      }
    } else if (c.state === 'toTill') {
      if (!c.path.length) { c.state = 'ordering'; c.ot = orderTime(); say(c, 'think', 99); }
    } else if (c.state === 'ordering') {
      c.ot -= dt;
      if (c.ot <= 0) { const qi = R.queue.indexOf(c); if (qi >= 0) R.queue.splice(qi, 1); busyTill[c.till || 0] = false; c.bubble = null; decide(c); }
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
  if (!R.closing && dirtyTables() > 0) R.st.dirtyT += dt;
  const h = hourNow();
  if (!R.closing) {
    if (R.t >= DAY_LEN) { R.closing = true; toast(tr('Cerramos la puerta. Atendemos a los que quedan.')); }
    else {
      if (Math.random() < flowPerHour(h) / HOUR_LEN * dt) spawnCustomer();
      if (Math.random() < delivPerHour(h) / HOUR_LEN * dt) phoneOrder();
      if (R.criticAt >= 0 && !R.criticSpawned && R.t >= R.criticAt) { R.criticSpawned = true; spawnCustomer('critic', true); }
      if (R.midAt >= 0 && !R.midDone && R.t >= R.midAt) { R.midDone = true; triggerMidday(); }
      maybeRegular();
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
    else if (inLine(c)) leave(c, 'closed');
  });
  R.delivOrders.forEach(o => { if (cancelOrder(o)) R.st.lostClosed++; });
  R.delivOrders = [];
  R.deliv = [];
  if (R.bulk && !R.bulk.over) failBulk();
  R.orders = [];
}

// ---------- Interacción con el mouse / dedo ----------
const tableDirty = ti => R.tables[ti].seats.some(s => R.seats[s].dirty);
const dirtyTables = () => R.tables.reduce((n, tb, ti) => n + (tableDirty(ti) ? 1 : 0), 0);
const canTouch = inLine;
function entityAt(x, y) {
  for (let ti = 0; ti < R.tables.length; ti++) {
    const tb = R.tables[ti];
    if (tableDirty(ti) && x >= tb.px - 17 && x <= tb.px + 17 && y >= tb.py - 9 && y <= tb.py + 10) return { kind: 'table', t: ti };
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
  if (c.pat >= c.maxPat * 0.95) { floatText(c.x - 10, c.y - 28, tr('TRANQUI'), '#dfe6e9'); return; }
  if (R.faina > 0) { floatText(c.x - 8, c.y - 28, tr('ESPERA'), '#dfe6e9'); SFX.bad(); return; }
  if (stockQty('masa') < 1) { toast(tr('No queda masa para hacer fainá.')); SFX.bad(); return; }
  useIng('masa', 1);
  c.pat = Math.min(c.maxPat, c.pat + c.maxPat * 0.4);
  c.gift = true;
  R.faina = FAINA_CD;
  R.st.fainas++;
  questDone('faina');
  if (!c.bubble || !c.bubble.pizza) say(c, 'heart', 1.2);   // no tapar el globito con su pedido
  floatText(c.x - 8, c.y - 30, tr('FAINA'), '#f7c548');
  SFX.pop();
}
function cleanTable(ti, byHand) {
  if (!tableDirty(ti)) return;
  R.tables[ti].seats.forEach(s => { R.seats[s].dirty = false; });
  addFx(R.tables[ti].px, R.tables[ti].py - 4);
  SFX.clean();
  if (byHand) { S.cleaned++; checkAch(); questDone('clean'); }
}
function toggleRest(k) {
  if (k.state === 'rest') return;
  k.rest = !k.rest;
  floatText(k.x - 12, COOK_Y - 32, k.rest ? tr('DESCANSO') : tr('SIGUE'), k.rest ? '#74b9ff' : '#dfe6e9');
  SFX.pop();
}
function useTurbo() {
  if (phase !== 'day' || !R || paused || R.turboCd > 0) return;
  R.turbo = TURBO_LEN;
  R.turboCd = TURBO_CD;
  SFX.whoosh();
  toast(tr('Turbo activado (cansa a los cocineros)'));
}

// Ganchos de la campaña (js/campaign.js los redefine; en modo libre no cambian nada)
function chapterMod(k) { return typeof campaignMod === 'function' ? campaignMod(k) : 1; }
function chapterMix(k) { return typeof campaignMix === 'function' ? campaignMix(k) : 1; }
function maybeRegular() { if (typeof regularTick === 'function') regularTick(); }
function regularChoice(c) { return typeof regularPick === 'function' ? regularPick(c) : chooseRecipe(c.ctype); }
function regularVerdict(c, sat) { if (typeof regularResult === 'function') regularResult(c, sat); }
