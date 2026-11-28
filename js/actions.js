'use strict';
/* =========================================================
   Acciones de los botones del panel
   ========================================================= */

let optPrevPaused = false, urgentPrevPaused = false;

// basic = es parte de lo mínimo para abrir. Mientras falte algo, no se puede gastar la plata que eso necesita
// (si no, alguien podría quedarse sin presupuesto para el local y trabado sin poder abrir).
function spend(cost, basic = false) {
  if (S.cash < cost) { SFX.bad(); toast(tr('No te alcanza la plata.')); return false; }
  if (!basic && gameActive && S.cash - cost < missingCost()) {
    SFX.bad(); toast(tr('Primero reservá la plata para lo básico: te faltan {p} para poder abrir.', { p: fmt(missingCost()) })); return false;
  }
  S.cash -= cost;
  SFX.buy();
  return true;
}
function buyIng(k, n) {
  if (S.fridge < 0) { toast(tr('Necesitás una heladera para guardar insumos.')); SFX.bad(); return; }
  if (spaceLeft() < n) { toast(tr('No hay lugar en la heladera.')); SFX.bad(); return; }
  const cost = packPrice(k, overlay === 'urgent' ? 1.5 : 1) * n / 10;
  if (!spend(cost)) return;
  addStock(k, n);
  S.bought += cost;
  questDone('buy');
}
// Pronóstico de hoy: clientes esperados según hora, clima, noticia, publicidad y barrio,
// y qué piden según los gustos de cada tipo de cliente
function forecast() {
  let cust = 0;
  for (let h = OPEN_H; h < OPEN_H + HOURS; h += 0.5) cust += (flowPerHour(h) + delivPerHour(h)) * 0.5;
  const use = {};
  for (const { k: type, p } of typeShares()) {
    const opts = S.menu.map(m => ({ m, w: Math.exp(clamp(appeal(m, type), -2, 2) * 0.9) }));
    const tot = opts.reduce((a, o) => a + o.w, 0);
    for (const o of opts) for (const [ing, q] of Object.entries(o.m.ing)) use[ing] = (use[ing] || 0) + cust * (p / 100) * (o.w / tot) * q;
  }
  for (const k in use) use[k] = Math.ceil(use[k]);
  return { cust: Math.round(cust), use };
}
// Día de más demanda de los últimos 3 (lo usado + lo que faltó)
const peakDemand = k => Math.max((S.lastUse[k] || 0) + (S.lastMiss[k] || 0), ...(S.demand || []).map(d => d[k] || 0));
// Compra de a 10 hasta cubrir esa demanda (+15%), respetando plata y lugar
function restockPlan() {
  const buys = [], missing = {};
  let n = 0, cost = 0, space = spaceLeft(), cash = S.cash - (gameActive ? missingCost() : 0);
  const fc = forecast().use;
  for (const k of neededIngs()) missing[k] = Math.ceil(Math.max(peakDemand(k), fc[k] || 0) * 1.15) - stockQty(k);
  // de a un paquete, siempre para el insumo al que más le falta (si no alcanza plata o lugar, se reparte bien)
  while (space >= 10) {
    const k = Object.keys(missing).filter(x => missing[x] > 0 && cash >= packPrice(x)).sort((a, b) => missing[b] - missing[a])[0];
    if (!k) break;
    const p = packPrice(k);
    buys.push(k); n += 10; cost += p; cash -= p; space -= 10; missing[k] -= 10;
  }
  return { n, cost, buys };
}
function restock() {
  if (S.fridge < 0) { toast(tr('Necesitás una heladera para guardar insumos.')); SFX.bad(); return; }
  const plan = restockPlan();
  if (!plan.n) return;
  plan.buys.forEach(k => { const p = packPrice(k); S.cash -= p; S.bought += p; addStock(k, 10); });
  SFX.buy();
  toast(tr('Repusiste {n} unidades por {p}.', { n: plan.n, p: fmt(plan.cost) }));
}

function openUrgent() {
  if (phase !== 'day' || modal || overlay) return;
  urgentPrevPaused = paused;
  overlay = 'urgent';
  paused = true;
  renderPanel();
}
function openOptions() {
  if (overlay === 'edit') closeEditor();
  if (phase === 'day') {
    if (modal || overlay) return;
    optPrevPaused = paused;
    overlay = 'options';
    paused = true;
  } else if (phase !== 'options') {
    backPhase = phase;
    phase = 'options';
  }
  renderPanel();
}
// Pide confirmación si hay una partida guardada que se va a pisar
function confirmNew(fn) {
  if (!loadSave()) { fn(); return; }
  openModal({
    title: tr('¿Empezar de cero?'), html: tr('Se va a borrar la partida guardada.'),
    buttons: [{ label: tr('Sí, empezar de nuevo'), cls: 'danger', fn }, { label: tr('Cancelar') }],
  });
}
function wipeGame() {
  dropSave();
  goTitle();
  toast(tr('Partida borrada.'));
}
// Título con el local funcionando de fondo (vitrina: no guarda nada ni suena)
// Sin la obra del local no se puede instalar nada
function needLocal() {
  if (S.built.local) return false;
  toast(tr('Primero hay que hacer la obra del local.')); SFX.bad();
  return true;
}
// Saca el panel un momento para ver el local (y cómo quedó lo que se construyó)
let peekT = 0;
function peek(ms = 1500) {
  if (phase !== 'morning' || overlay) return;
  overlay = 'peek'; hidePanel(); flash();
  clearTimeout(peekT); peekT = setTimeout(endPeek, ms);
}
function endPeek() {
  clearTimeout(peekT);
  if (overlay !== 'peek') return;
  overlay = null; renderPanel();
}
function goTitle() {
  gameActive = false; overlay = null; paused = false; modal = null; modalQueue.length = 0;
  renderModal();
  S = newGame();
  rollMorning(true);
  S.built = { local: true, mostrador: true };   // la vitrina del título muestra una pizzería ya armada
  S.decor = 2; S.wood = true; S.ovens = 2; S.area = 1; S.waiters = 1; S.fridge = 2;
  S.layout = DEFAULT_TABLES.slice(0, 4).map(([c, r]) => ({ t: 'mesa', c, r }));
  for (const t of ['rocola', 'bebidas', 'planta', 'farol']) { const it = autoPlace(t); if (it) S.layout.push(it); }
  S.staff.push(makeCook(['Vos']));
  for (const id of ['fuga', 'pepe', 'jym']) {
    S.learned.push(id); S.menu.push(classicRecipe(id));
    Object.keys(PZ[id].ing).forEach(k => { if (!S.ings.includes(k)) S.ings.push(k); });
  }
  for (const k of neededIngs()) S.stock[k] = [{ q: 60, age: 0 }];
  buildRuntime();
  R.t = 22;
  phase = 'title';
  renderPanel();
}

function act(a, v) {
  ac();
  switch (a) {
    case 'new':
      if (typeof screenModes === 'function') { phase = 'modes'; break; }   // campaña o modo libre
      confirmNew(() => newGameStart());
      return;
    case 'lang': setLang(v); return;
    case 'continue': {
      const s = loadSave(v === 'chal' ? CHAL_KEY : SAVE_KEY);
      if (s) startFromSave(s); else { toast(tr('No se pudo cargar la partida.')); renderPanel(); }
      return;
    }
    case 'help': phase = 'help'; break;
    case 'back': case 'title': goTitle(); return;
    case 'options': openOptions(); return;
    case 'fullscreen':
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => toast(tr('El navegador no dejó pasar a pantalla completa.')));
      return;
    case 'optBack':
      if (overlay === 'options') { overlay = null; paused = optPrevPaused; }
      else phase = backPhase || 'title';
      break;
    case 'tab': tab = v; if (v === 'ins') hint('insumos'); if (v === 'menu') { hint('recetas'); questDone('menu'); } break;
    case 'ing': { const [k, n] = v.split(':'); if (ING[k]) buyIng(k, Number(n)); break; }
    case 'restock': restock(); break;
    case 'price': {
      const [id, d] = v.split(':'), m = S.menu.find(x => x.id === id);
      if (m) m.price = d === 'sug' ? suggested(m) : clamp(m.price + Number(d), 1, suggested(m) * 3);
      break;
    }
    case 'learn':
      if (PZ[v] && !S.learned.includes(v) && spend(PZ[v].unlock)) {
        if (v === 'fuga') questDone('fuga');
        S.learned.push(v);
        Object.keys(PZ[v].ing).forEach(k => { if (!S.ings.includes(k)) S.ings.push(k); });
        if (S.menu.length < MENU_MAX) S.menu.push(classicRecipe(v));
        toast(tr('Nueva receta: {n}', { n: tr(PZ[v].n) }));
        checkAch();
      }
      break;
    case 'menuAdd':
      if (PZ[v] && S.learned.includes(v) && S.menu.length < MENU_MAX && !S.menu.some(m => m.id === v)) { S.menu.push(classicRecipe(v)); SFX.buy(); }
      break;
    case 'menuRemove': {
      const m = S.menu.find(x => x.id === v);
      if (!m || S.menu.length <= 1) return;
      if (m.classic) { S.menu.splice(S.menu.indexOf(m), 1); break; }
      openModal({
        title: tr('¿Borrar "{n}"?', { n: esc(m.n) }), html: tr('Es una receta propia: si la sacás del menú, se pierde.'),
        buttons: [{ label: tr('Borrar'), cls: 'danger', fn: () => { S.menu.splice(S.menu.indexOf(m), 1); save(); } }, { label: tr('Cancelar') }],
      });
      return;
    }
    case 'draftSalsa': DRAFT.salsa = !DRAFT.salsa; break;
    case 'draftTop': {
      const i = DRAFT.tops.indexOf(v);
      if (i >= 0) DRAFT.tops.splice(i, 1);
      else if (S.ings.includes(v) && !ING[v].base && DRAFT.tops.length < MAX_TOPS) DRAFT.tops.push(v);
      break;
    }
    case 'createRecipe': {
      if (S.menu.length >= MENU_MAX) return;
      const d = draftRecipe();
      const rec = { id: 'c' + S.nextRid++, n: d.n, ing: d.ing, price: suggested(d), classic: false };
      S.menu.push(rec);
      S.created++;
      DRAFT.tops = []; DRAFT.name = ''; DRAFT.salsa = true;
      toast(tr('"{n}" ya está en el menú.', { n: rec.n }));
      SFX.fanfare();
      checkAch();
      break;
    }
    case 'supplier':
      if (ING[v] && !ING[v].base && !S.ings.includes(v) && spend(ING[v].sup)) { S.ings.push(v); toast(tr('Nuevo proveedor: {n}', { n: tr(ING[v].n) })); }
      break;
    case 'build':
      if (BUILD[v] && !S.built[v] && (v === 'local' || !needLocal()) && spend(BUILD[v].cost, true)) {
        S.built[v] = true; buildRuntime(); SFX.fanfare();
        toast(tr('{n}: listo.', { n: tr(BUILD[v].n) }));
        questDone(v === 'local' ? 'local' : 'basics');
        peek();
      }
      break;
    case 'peek': peek(2500); return;
    case 'editor': if (needLocal()) break; openEditor(); return;
    case 'oven':
      if (!needLocal() && S.ovens < 4 && spend(OVEN_COST[S.ovens], S.ovens === 0)) {
        S.ovens++; buildRuntime(); questDone('basics');
        if (S.ovens === 1) peek();
      }
      break;
    case 'wood': if (!needLocal() && !S.wood && spend(WOOD_COST)) { S.wood = true; toast(tr('¡Hornos a leña instalados!')); } break;
    case 'tables': {
      if (needLocal()) break;
      const it = autoPlace('mesa');
      if (!it) { toast(tr('No entra otra mesa: ampliá el local o reacomodá en el editor.')); SFX.bad(); }
      else if (spend(ITEMS.mesa.cost)) { S.layout.push(it); buildRuntime(); questDone('mesa'); }
      break;
    }
    case 'decor': if (!needLocal() && S.decor < 3 && spend(DECOR[S.decor].cost)) S.decor++; break;
    case 'fridge':
      if (!needLocal() && S.fridge < 2 && spend(FRIDGE[S.fridge + 1].cost, S.fridge < 0)) {
        S.fridge++; questDone('basics');
        if (S.fridge === 0) peek();
      }
      break;
    case 'train': if (!S.trained && spend(TRAIN_COST)) S.trained = true; break;
    case 'delivery':
      if (!needLocal() && !S.delivery && spend(DELIVERY_COST)) { S.delivery = true; S.motos = 1; buildRuntime(); toast(tr('¡Delivery activado!')); }
      break;
    case 'register':
      if (!needLocal() && S.registers < 2 && spend(REGISTER_COST)) { S.registers = 2; buildRuntime(); SFX.fanfare(); toast(tr('Segunda caja lista: la fila avanza más rápido.')); }
      break;
    case 'moto': if (S.delivery && S.motos < MAX_MOTOS && spend(MOTO_COST)) { S.motos++; buildRuntime(); } break;
    case 'hire': {
      const i = Number(v), c = S.candidates[i];
      if (c && S.staff.length < MAX_COOKS) {
        S.staff.push(c); S.candidates.splice(i, 1); buildRuntime();
        SFX.buy(); toast(tr('{n} se suma al equipo.', { n: c.name }));
        questDone('hire');
      }
      break;
    }
    case 'fire': {
      const c = S.staff[Number(v)];
      if (!c || c.owner) return;
      openModal({
        title: tr('¿Despedir a {n}?', { n: esc(c.name) }), html: tr('Hizo {n} pizzas con vos. Si lo despedís, no vuelve.', { n: c.made }),
        buttons: [{ label: tr('Despedir'), cls: 'danger', fn: () => { S.staff.splice(S.staff.indexOf(c), 1); buildRuntime(); save(); } }, { label: tr('Cancelar') }],
      });
      return;
    }
    case 'hireW': if (S.waiters < MAX_WAITERS) { S.waiters++; buildRuntime(); SFX.buy(); } break;
    case 'fireW': if (S.waiters > 0) { S.waiters--; buildRuntime(); } break;
    case 'mkt': S.marketing = clamp(Number(v), 0, MARKETING.length - 1); SFX.buy(); break;
    case 'loan':
      if (!S.loan && LOANS[Number(v)]) {
        const amt = LOANS[Number(v)];
        S.loan = { amount: amt, left: LOAN_DAYS, pay: Math.round(amt * (1 + LOAN_RATE) / LOAN_DAYS) };
        S.cash += amt; SFX.coin(); toast(tr('Préstamo otorgado: +{p}', { p: fmt(amt) }));
      }
      break;
    case 'payLoan': if (S.loan && spend(S.loan.pay * S.loan.left)) { S.loan = null; toast(tr('Préstamo cancelado.')); } break;
    case 'branch':
      if (S.branches < MAX_BRANCHES && S.rep >= BRANCH_REP && spend(BRANCH_COST[S.branches])) {
        S.branches++; checkAch(); toast(tr('¡Abriste una sucursal!')); SFX.fanfare();
      }
      break;
    case 'open': openShop(); return;
    case 'contest': presentContest(v); break;
    case 'next':
      goMorning();
      if (lastReport && lastReport.justWon) { phase = 'win'; renderPanel(); }
      return;
    case 'winok': phase = 'morning'; break;
    case 'urgentClose': overlay = null; paused = urgentPrevPaused; renderPanel(); return;
    case 'export': if (gameActive) { exportSave(); toast(tr('Partida exportada.')); } return;
    case 'import': $('importFile').click(); return;
    case 'resetHints': S.hints = {}; CFG.tutorial = true; saveCfg(); toast(tr('Las pistas se van a volver a mostrar.')); break;
    case 'wipe':
      openModal({
        title: tr('¿Borrar la partida?'), html: tr('Se borra el guardado y volvés al menú principal. No se puede deshacer.'),
        buttons: [{ label: tr('Borrar'), cls: 'danger', fn: wipeGame }, { label: tr('Cancelar') }],
      });
      return;
    default:
      if (typeof campaignAct === 'function' && campaignAct(a, v)) return;
      if (challengeAct(a)) return;
  }
  if (phase === 'morning' && gameActive) save();
  renderPanel();
}
