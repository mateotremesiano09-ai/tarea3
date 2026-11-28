'use strict';
/* =========================================================
   Cocina: cocineros, hornos, delivery, mozos y pedidos grandes
   ========================================================= */

const ovenWorks = o => !o.broken && (R.powerCut <= 0 || S.wood);
function cookRate(k) {
  return k.c.speed * (1 + cookLevel(k.c) * 0.05) * (R.turbo > 0 ? 1.6 : 1) * (k.energy < 25 ? 0.6 : 1);
}
// Mueve al cocinero en X. Devuelve true mientras no haya llegado.
function stepX(k, tx, dt) {
  const d = tx - k.x;
  if (Math.abs(d) < 0.01) { k.x = tx; return false; }
  k.x += Math.sign(d) * Math.min(Math.abs(d), 60 * dt);
  return Math.abs(tx - k.x) > 0.01;
}

function updateCooks(dt) {
  const prepBase = S.trained ? 2 : 3;
  for (const k of R.cooks) {
    k.anim += dt * 10;
    const working = k.state === 'prep' || k.state === 'toOven' || k.state === 'needOven';
    if (working) k.energy = Math.max(0, k.energy - dt * 1.3 / k.c.stamina * (R.turbo > 0 ? 2 : 1));
    else if (k.state === 'idle') k.energy = Math.min(100, k.energy + dt * 2);
    if (k.energy < 25) hint('tired');
    if (k.order && k.order.cancel && (k.state === 'prep' || k.state === 'needOven')) { k.order = null; k.state = 'idle'; }

    if (k.state === 'idle') {
      if (k.rest) { k.rest = false; k.state = 'rest'; k.t = 6; continue; }
      const o = R.orders.find(x => x.state === 'queued' && !x.cancel);
      if (o) { o.state = 'prep'; k.order = o; k.state = 'prep'; k.t = prepBase; }
      else stepX(k, k.home, dt);
    } else if (k.state === 'rest') {
      stepX(k, k.home, dt);
      k.energy = Math.min(100, k.energy + dt * 12);
      k.t -= dt;
      if (k.t <= 0 || k.energy >= 100) k.state = 'idle';
    } else if (k.state === 'prep') {
      if (!stepX(k, k.home, dt)) k.t -= dt * cookRate(k);
      if (k.t <= 0) k.state = 'needOven';
    } else if (k.state === 'needOven') {
      const ov = R.ovens.filter(o => ovenWorks(o) && o.slots.length + o.reserved < OVEN_SLOTS)
        .sort((a, b) => Math.abs(a.x + 15 - k.x) - Math.abs(b.x + 15 - k.x))[0];
      if (ov) { ov.reserved++; k.oven = ov; k.state = 'toOven'; }
    } else if (k.state === 'toOven') {
      if (!stepX(k, k.oven.x + 15, dt)) {
        k.oven.reserved--;
        if (!ovenWorks(k.oven)) { k.oven = null; k.state = 'needOven'; continue; }
        if (!k.order.cancel) {
          k.oven.slots.push({ order: k.order, t: 0, total: cookTime(getRecipe(k.order.id)) / (S.wood ? 1.35 : 1) });
          k.order.state = 'baking';
          k.c.made++;
        }
        k.order = null; k.oven = null; k.state = 'idle';
      }
    }
  }
}

function updateOvens(dt) {
  const rate = R.turbo > 0 ? 1.6 : 1;
  for (const ov of R.ovens) {
    if (!ovenWorks(ov)) continue;   // sin luz o roto: la cocción se frena
    for (const s of ov.slots) s.t += dt * rate;
    const done = ov.slots.filter(s => s.t >= s.total);
    if (done.length) {
      ov.slots = ov.slots.filter(s => s.t < s.total);
      done.forEach(s => finishPizza(s.order));
    }
  }
}
function finishPizza(o) {
  if (o.cancel) return;
  SFX.ding();
  if (o.kind === 'walk') serveWalk(o);
  else if (o.kind === 'deliv') { o.state = 'ready'; R.deliv.push(o); }
  else if (o.kind === 'bulk') bulkProgress(o);
}
function breakOven(ov) {
  ov.broken = true;
  // las pizzas que estaban adentro se rehacen (los insumos ya se usaron)
  ov.slots.forEach(s => { if (!s.order.cancel) { s.order.state = 'queued'; R.orders.unshift(s.order); } });
  ov.slots = [];
  R.st.events.push('Horno fuera de servicio');
}

// ---------- Delivery ----------
function phoneOrder() {
  const type = pickType(hourNow()), ch = chooseRecipe(type);
  if (!ch) return;                                      // nada del menú le gusta: no llama
  const id = ch.id, rec = getRecipe(id);
  // cocina saturada: el teléfono suena y se le dice que no (mejor que aceptarlo y cancelarlo tarde)
  if (R.orders.filter(o => !o.cancel).length >= S.ovens * 3) { R.st.lostFull++; return; }
  if (!hasStock(id)) { noteMiss(id); R.st.delivLost++; repSample(0.2); return; }
  const willing = willingness(id, ch.a, type, false);
  if (rec.price > willing) return;                      // le pareció caro: no llama
  consume(id);
  R.st.sold[id] = (R.st.sold[id] || 0) + 1;
  const price = rec.price + 3;                          // + costo de envío
  pay(price, 284, 72);
  const o = { c: null, id, price, willing: willing + 3, appeal: ch.a, kind: 'deliv', paid: true, state: 'queued', cancel: false, done: false, t0: R.t, pat: 70 };
  R.orders.push(o);
  R.delivOrders.push(o);
  R.phoneT = 1.5;
  SFX.phone();
  hint('delivery');
}
function updateDelivery(dt) {
  for (const o of R.delivOrders) {
    if (!o.cancel && R.t - o.t0 > o.pat && cancelOrder(o)) {
      R.st.delivLost++;
      repSample(0.15);
      noteReview(null, 0, 'delivLost', o);
      floatText(270, 70, tr('CANCELADO'), '#e74c3c');
      SFX.angry();
    }
  }
  R.delivOrders = R.delivOrders.filter(o => !o.cancel && !o.onMoto);
  R.deliv = R.deliv.filter(o => !o.cancel);
  for (const m of R.motos) {
    const park = motoPark(m.i);
    if (m.state === 'park') {
      const o = R.deliv.shift();
      if (o) {
        o.onMoto = true; m.order = o; m.state = 'out';
        R.delivOrders = R.delivOrders.filter(x => x !== o);
        SFX.moto();
      }
    } else if (m.state === 'out') {
      m.x += 70 * dt;
      if (m.x > 336) { m.state = 'away'; m.t = rnd(8, 12); }
    } else if (m.state === 'away') {
      m.t -= dt;
      if (m.t <= 0) { deliverDone(m.order); m.order = null; m.state = 'back'; }
    } else if (m.state === 'back') {
      m.x = Math.max(park.x, m.x - 70 * dt);
      if (m.x <= park.x) m.state = 'park';
    }
  }
}
function deliverDone(o) {
  o.done = true;
  const sat = satisfaction(o, clamp((R.t - o.t0) / (o.pat + 20), 0, 1), false, true);
  repSample(sat);
  noteReview(null, sat, 'deliv', o);
  R.st.deliv++;
  S.delivered++;
  countSale(o);
  floatText(276, 146, tr('ENTREGADO'), '#2ecc71');
}

// ---------- Mozos (van por el pasillo y el camino de la silla hasta la mesa sucia) ----------
const corridorY = () => tileY(GR0);
function releaseWaiter(w) {
  if (w.table >= 0 && R.tableClaim[w.table] === w) R.tableClaim[w.table] = null;
  w.path = w.route ? w.route.slice().reverse() : [];
  w.route = null; w.table = -1; w.state = 'idle';
}
function updateWaiters(dt) {
  for (const w of R.waiters) {
    w.frame += dt * 8;
    if (w.state === 'idle') {
      const ti = R.tables.findIndex((tb, i) => tableDirty(i) && !R.tableClaim[i]);
      const seat = ti >= 0 ? R.tables[ti].seats.map(s => R.seats[s]).find(s => s.route) : null;
      if (seat && !w.path.length) {
        R.tableClaim[ti] = w; w.table = ti; w.state = 'go';
        w.route = seat.route;
        w.path = [{ x: w.x, y: corridorY() }, { x: tileX(seat.c7), y: corridorY() }, ...seat.route];
      } else if (!w.path.length) {
        const h = waiterHome(w.i);
        if (w.x !== h.x || w.y !== h.y) w.path = [{ x: w.x, y: corridorY() }, { x: h.x, y: corridorY() }, h];
      }
    } else if (w.state === 'go') {
      // si la limpiaste vos mientras iba, igual llega y vuelve por el mismo camino (no atraviesa mesas)
      if (!w.path.length) { if (tableDirty(w.table)) { w.state = 'clean'; w.t = 1.5; } else releaseWaiter(w); }
    } else if (w.state === 'clean') {
      w.t -= dt;
      if (w.t <= 0) { cleanTable(w.table, false); releaseWaiter(w); }
    }
    moveAlong(w, dt);
  }
}

// ---------- Pedido grande (evento) ----------
function startBulk(id, n, payAmt, due) {
  consume(id, n);
  const b = { id, n, done: 0, pay: payAmt, due, over: false, orders: [] };
  for (let i = 0; i < n; i++) {
    b.orders.push({ c: null, id, price: getRecipe(id).price, willing: suggested(getRecipe(id)), kind: 'bulk', paid: false, state: 'queued', cancel: false, done: false, t0: R.t, bulk: b });
  }
  R.bulk = b;
  R.orders.unshift(...b.orders);   // tienen prioridad en la cocina
  const pz = recName(getRecipe(id));
  R.st.events.push(tr('Pedido grande: {n} {pz}', { n, pz }));
  toast(tr('Pedido aceptado: {n} {pz} para las {h}', { n, pz, h: clockStr(due) }));
}
function bulkProgress(o) {
  const b = o.bulk;
  o.done = true;
  if (b.over) return;
  b.done++;
  floatText(282, 76, b.done + '/' + b.n, '#f7c548');
  if (b.done >= b.n) {
    b.over = true;
    S.cash += b.pay;
    R.st.bulkPay += b.pay;
    S.totalSales += b.pay;
    S.sold += b.n;
    bumpRep(0.15);
    checkRank(); checkAch();
    unlockAch('cumple');
    toast(tr('¡Pedido grande entregado! +{p}', { p: fmt(b.pay) }));
    SFX.fanfare();
  }
}
function failBulk() {
  const b = R.bulk;
  if (!b || b.over) return;
  b.over = true;
  b.orders.forEach(o => { o.cancel = true; });
  bumpRep(-0.3);
  toast(tr('No llegaste con el pedido grande. -reputación'));
  SFX.bad();
  R.st.events.push(tr('Pedido grande fallido'));
}

function updateKitchen(dt) {
  updateCooks(dt);
  updateOvens(dt);
  R.orders = R.orders.filter(o => o.state === 'queued' && !o.cancel);
  updateDelivery(dt);
  updateWaiters(dt);
  if (R.bulk && !R.bulk.over && R.t > R.bulk.due) failBulk();
}
