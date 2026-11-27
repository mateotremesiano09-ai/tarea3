'use strict';
/* =========================================================
   Acciones de los botones del panel
   ========================================================= */

let optPrevPaused = false, urgentPrevPaused = false;

function spend(cost) {
  if (S.cash < cost) { SFX.bad(); toast('💸 No te alcanza la plata.'); return false; }
  S.cash -= cost;
  SFX.buy();
  return true;
}
function buyIng(k, n) {
  if (spaceLeft() < n) { toast('🧊 No hay lugar en la heladera.'); SFX.bad(); return; }
  const cost = packPrice(k, overlay === 'urgent' ? 1.5 : 1) * n / 10;
  if (!spend(cost)) return;
  addStock(k, n);
  S.bought += cost;
}
// Día de más demanda de los últimos 3 (lo usado + lo que faltó)
const peakDemand = k => Math.max((S.lastUse[k] || 0) + (S.lastMiss[k] || 0), ...(S.demand || []).map(d => d[k] || 0));
// Compra de a 10 hasta cubrir esa demanda (+15%), respetando plata y lugar
function restockPlan() {
  const buys = [], missing = {};
  let n = 0, cost = 0, space = spaceLeft(), cash = S.cash;
  for (const k of neededIngs()) missing[k] = Math.ceil(peakDemand(k) * 1.15) - stockQty(k);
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
  const plan = restockPlan();
  if (!plan.n) return;
  plan.buys.forEach(k => { const p = packPrice(k); S.cash -= p; S.bought += p; addStock(k, 10); });
  SFX.buy();
  toast(`🔁 Repusiste ${plan.n} unidades por ${fmt(plan.cost)}.`);
}

function openUrgent() {
  if (phase !== 'day' || modal || overlay) return;
  urgentPrevPaused = paused;
  overlay = 'urgent';
  paused = true;
  renderPanel();
}
function openOptions() {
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
function wipeGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nada */ }
  gameActive = false; overlay = null; paused = false;
  S = newGame(); rollMorning(true); buildRuntime();
  phase = 'title';
  renderPanel();
  toast('🗑 Partida borrada.');
}

function act(a, v) {
  ac();
  switch (a) {
    case 'new':
      if (loadSave()) {
        openModal({
          title: '¿Empezar de cero?', html: 'Se va a borrar la partida guardada.',
          buttons: [{ label: 'Sí, empezar de nuevo', cls: 'danger', fn: newGameStart }, { label: 'Cancelar' }],
        });
      } else newGameStart();
      return;
    case 'continue': {
      const s = loadSave();
      if (s) startFromSave(s); else { toast('⚠ No se pudo cargar la partida.'); renderPanel(); }
      return;
    }
    case 'help': phase = 'help'; break;
    case 'back': phase = 'title'; break;
    case 'title': phase = 'title'; break;
    case 'options': openOptions(); return;
    case 'optBack':
      if (overlay === 'options') { overlay = null; paused = optPrevPaused; }
      else phase = backPhase || 'title';
      break;
    case 'tab': tab = v; if (v === 'ins') hint('insumos'); break;
    case 'ing': { const [k, n] = v.split(':'); buyIng(k, Number(n)); break; }
    case 'restock': restock(); break;
    case 'price': {
      const [id, d] = v.split(':');
      if (S.prices[id] != null) S.prices[id] = clamp(S.prices[id] + Number(d), 1, PZ[id].base * 3);
      break;
    }
    case 'unlock':
      if (PZ[v] && !S.unlocked.includes(v) && spend(PZ[v].unlock)) {
        S.unlocked.push(v); S.prices[v] = PZ[v].base;
        toast('📜 Nueva receta: ' + PZ[v].n);
        checkAch();
      }
      break;
    case 'oven': if (S.ovens < 4 && spend(OVEN_COST[S.ovens])) { S.ovens++; buildRuntime(); } break;
    case 'wood': if (!S.wood && spend(WOOD_COST)) { S.wood = true; toast('🔥 ¡Hornos a leña instalados!'); } break;
    case 'tables': if (S.tables < MAX_TABLES && spend(TABLE_COST)) { S.tables += 2; buildRuntime(); } break;
    case 'decor': if (S.decor < 3 && spend(DECOR[S.decor].cost)) S.decor++; break;
    case 'fridge': if (S.fridge < 2 && spend(FRIDGE[S.fridge + 1].cost)) S.fridge++; break;
    case 'train': if (!S.trained && spend(TRAIN_COST)) S.trained = true; break;
    case 'delivery':
      if (!S.delivery && spend(DELIVERY_COST)) { S.delivery = true; S.motos = 1; buildRuntime(); toast('🛵 ¡Delivery activado!'); }
      break;
    case 'moto': if (S.delivery && S.motos < MAX_MOTOS && spend(MOTO_COST)) { S.motos++; buildRuntime(); } break;
    case 'hire': {
      const i = Number(v), c = S.candidates[i];
      if (c && S.staff.length < MAX_COOKS) {
        S.staff.push(c); S.candidates.splice(i, 1); buildRuntime();
        SFX.buy(); toast(`👨‍🍳 ${c.name} se suma al equipo.`);
      }
      break;
    }
    case 'fire': {
      const c = S.staff[Number(v)];
      if (!c || c.owner) return;
      openModal({
        title: `¿Despedir a ${c.name}?`, html: `Hizo ${c.made} pizzas con vos. Si lo despedís, no vuelve.`,
        buttons: [{ label: 'Despedir', cls: 'danger', fn: () => { S.staff.splice(S.staff.indexOf(c), 1); buildRuntime(); save(); } }, { label: 'Cancelar' }],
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
        S.cash += amt; SFX.coin(); toast('🏦 Préstamo otorgado: +' + fmt(amt));
      }
      break;
    case 'payLoan': if (S.loan && spend(S.loan.pay * S.loan.left)) { S.loan = null; toast('🏦 Préstamo cancelado.'); } break;
    case 'branch':
      if (S.branches < MAX_BRANCHES && S.rep >= BRANCH_REP && spend(BRANCH_COST[S.branches])) {
        S.branches++; checkAch(); toast('🏪 ¡Abriste una sucursal!'); SFX.fanfare();
      }
      break;
    case 'open': openShop(); return;
    case 'next':
      goMorning();
      if (lastReport && lastReport.justWon) { phase = 'win'; renderPanel(); }
      return;
    case 'winok': phase = 'morning'; break;
    case 'urgentClose': overlay = null; paused = urgentPrevPaused; renderPanel(); return;
    case 'export': if (gameActive) { exportSave(); toast('💾 Partida exportada.'); } return;
    case 'import': $('importFile').click(); return;
    case 'resetHints': S.hints = {}; CFG.tutorial = true; saveCfg(); toast('Las pistas se van a volver a mostrar.'); break;
    case 'wipe':
      openModal({
        title: '¿Borrar la partida?', html: 'Se borra el guardado y volvés al menú principal. No se puede deshacer.',
        buttons: [{ label: 'Borrar', cls: 'danger', fn: wipeGame }, { label: 'Cancelar' }],
      });
      return;
  }
  if (phase === 'morning' && gameActive) save();
  renderPanel();
}
