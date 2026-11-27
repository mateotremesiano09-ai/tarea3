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
          k.oven.slots.push({ order: k.order, t: 0, total: PZ[k.order.id].time / (S.wood ? 1.35 : 1) });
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
  R.st.events.push('🔧 Horno fuera de servicio');
}

// ---------- Delivery ----------
function phoneOrder() {
  const id = chooseRecipe();
  if (!hasStock(id)) { noteMiss(id); R.st.delivLost++; repSample(0.2); return; }
  if (S.prices[id] > willingness(id, false)) return;   // le pareció caro: no llama
  consume(id);
  const price = S.prices[id] + 3;                      // + costo de envío
  pay(price, 284, 72);
  const o = { c: null, id, price, willing: PZ[id].base * 1.2, kind: 'deliv', paid: true, state: 'queued', cancel: false, done: false, t0: R.t, pat: 70 };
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
      floatText(270, 70, 'CANCELADO', '#e74c3c');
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
  R.st.deliv++;
  S.delivered++;
  countSale(o);
  floatText(276, 146, 'ENTREGADO', '#2ecc71');
}

// ---------- Mozos ----------
function routeTo(e, ax, y) {
  const p = [];
  if (Math.abs(e.y - LANE_Y) > 1) p.push({ x: e.x, y: LANE_Y });
  p.push({ x: ax, y: LANE_Y }, { x: ax, y });
  return p;
}
function releaseWaiter(w) {
  if (w.table >= 0 && R.tableClaim[w.table] === w) R.tableClaim[w.table] = null;
  w.table = -1;
  w.state = 'idle';
  w.path = Math.abs(w.y - LANE_Y) > 1 ? [{ x: w.x, y: LANE_Y }] : [];
}
function updateWaiters(dt) {
  for (const w of R.waiters) {
    w.frame += dt * 8;
    if (w.state === 'idle') {
      let t = -1;
      for (let i = 0; i < S.tables; i++) if (tableDirty(i) && !R.tableClaim[i]) { t = i; break; }
      if (t >= 0) {
        const p = tablePos(t);
        R.tableClaim[t] = w; w.table = t; w.state = 'go';
        w.path = routeTo(w, p.x - 18, p.y + 4);
      } else if (!w.path.length) {
        const h = waiterHome(w.i);
        if (w.x !== h.x || w.y !== h.y) w.path = [{ x: w.x, y: LANE_Y }, { x: h.x, y: LANE_Y }, h];
      }
    } else if (w.state === 'go') {
      if (!tableDirty(w.table)) releaseWaiter(w);
      else if (!w.path.length) { w.state = 'clean'; w.t = 1.5; }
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
    b.orders.push({ c: null, id, price: S.prices[id], willing: PZ[id].base, kind: 'bulk', paid: false, state: 'queued', cancel: false, done: false, t0: R.t, bulk: b });
  }
  R.bulk = b;
  R.orders.unshift(...b.orders);   // tienen prioridad en la cocina
  R.st.events.push(`🎂 Pedido grande: ${n} ${PZ[id].n}`);
  toast(`🎂 Pedido aceptado: ${n} ${PZ[id].n} para las ${clockStr(due)}`);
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
    toast('🎂 ¡Pedido grande entregado! +' + fmt(b.pay));
    SFX.fanfare();
  }
}
function failBulk() {
  const b = R.bulk;
  if (!b || b.over) return;
  b.over = true;
  b.orders.forEach(o => { o.cancel = true; });
  bumpRep(-0.3);
  toast('🎂 No llegaste con el pedido grande. -reputación');
  SFX.bad();
  R.st.events.push('🎂 Pedido grande fallido');
}

function updateKitchen(dt) {
  updateCooks(dt);
  updateOvens(dt);
  R.orders = R.orders.filter(o => o.state === 'queued' && !o.cancel);
  updateDelivery(dt);
  updateWaiters(dt);
  if (R.bulk && !R.bulk.over && R.t > R.bulk.due) failBulk();
}
