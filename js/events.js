'use strict';
/* =========================================================
   Eventos del mediodía (decisiones) y transiciones de fase
   ========================================================= */

const MIDDAY = [
  {
    id: 'grande', ok: () => R.t < 90,
    open() {
      const rec = pick(S.menu), id = rec.id, n = rint(4, 5 + S.ovens);
      const payAmt = Math.round(rec.price * n * 1.3);
      const due = R.t + 35;
      const can = hasStock(id, n);
      openModal({
        title: '🎂 ' + tr('Pedido grande'),
        html: tr('Llaman de un cumpleaños: quieren <b>{n} {pz}</b> para las <b>{h}</b>.', { n, pz: esc(tr(rec.n)), h: clockStr(due) }) + '<br>'
          + tr('Pagan <b class="gold">{p}</b> al entregar.', { p: fmt(payAmt) }) + '<br>'
          + `<span class="muted">${tr('Tienen prioridad en la cocina, así que tus clientes del local van a esperar más. Si no llegás, no pagan y baja la reputación.')}</span>`
          + (can ? '' : `<br><span class="bad">${tr('No tenés insumos suficientes.')}</span>`),
        buttons: [
          { label: tr('Aceptar'), dis: !can, fn: () => startBulk(id, n, payAmt, due) },
          { label: tr('Rechazar') },
        ],
      });
    },
  },
  {
    id: 'horno', ok: () => R.ovens.some(o => !o.broken),
    open() {
      const idx = R.ovens.map((o, i) => (o.broken ? -1 : i)).filter(i => i >= 0);
      const i = pick(idx), cost = 60 + 20 * S.ovens;
      openModal({
        title: '🔧 ¡Se rompió un horno!',
        html: `El horno ${i + 1} dejó de andar. El técnico puede venir ya por <b>${fmt(cost)}</b>.<br>
          <span class="muted">Si no, queda fuera de servicio hasta mañana y las pizzas que tenía adentro vuelven a la cola.</span>`,
        buttons: [
          { label: 'Llamar al técnico ' + fmt(cost), dis: S.cash < cost, fn: () => { S.cash -= cost; R.st.extraCost += cost; toast('🔧 Horno arreglado.'); } },
          { label: 'Dejarlo roto', cls: 'danger', fn: () => breakOven(R.ovens[i]) },
        ],
      });
    },
  },
  {
    id: 'luz', ok: () => true,
    open() {
      if (S.wood) {
        toast('⚡ Corte de luz en el barrio... ¡pero tus hornos a leña siguen andando!');
        R.st.events.push('⚡ Corte de luz (los hornos a leña zafaron)');
        return;
      }
      const cost = 45;
      openModal({
        title: '⚡ Corte de luz',
        html: `Se cortó la luz en el barrio. Los hornos eléctricos se apagan unas 2 horas.<br>
          Podés alquilar un generador por <b>${fmt(cost)}</b>.<br><span class="muted">Los hornos a leña no tienen este problema.</span>`,
        buttons: [
          { label: 'Alquilar generador ' + fmt(cost), dis: S.cash < cost, fn: () => { S.cash -= cost; R.st.extraCost += cost; } },
          { label: 'Aguantar sin hornos', cls: 'danger', fn: () => { R.powerCut = 20; R.st.events.push('⚡ Corte de luz'); } },
        ],
      });
    },
  },
  {
    id: 'inspeccion', ok: () => S.day >= 3,
    open() {
      const dirty = dirtyTables();
      if (dirty >= 2) {
        const fine = 80;
        S.cash -= fine; R.st.extraCost += fine; bumpRep(-0.3);
        R.st.events.push('📋 Multa de inspección');
        openModal({ title: '📋 Inspección sanitaria', html: `El inspector encontró <b>${dirty} mesas sucias</b>.<br><span class="bad">Multa de ${fmt(fine)} y baja la reputación.</span><br><span class="muted">Un mozo mantiene las mesas limpias solo.</span>`, buttons: [{ label: 'Uf... entendido' }] });
      } else {
        bumpRep(0.2);
        R.st.events.push('📋 Inspección aprobada');
        openModal({ title: '📋 Inspección sanitaria', html: 'El inspector revisó todo: <span class="good">¡local impecable!</span> Sube la reputación.', buttons: [{ label: '¡Genial!' }] });
      }
    },
  },
  {
    id: 'influencer', ok: () => R.t < 95,
    open() {
      openModal({
        title: '📸 Llegó una influencer',
        html: `Una influencer con 200 mil seguidores está entrando. Si queda contenta te recomienda (más reputación y más clientes hoy). Si la hacés esperar, te destroza.<br>
          ¿La hacés pasar primero? <span class="muted">Los demás de la fila se van a enojar un poco.</span>`,
        buttons: [
          { label: 'Que pase primero', fn: () => spawnVip(true) },
          { label: 'Que haga la fila', fn: () => spawnVip(false) },
        ],
      });
    },
  },
  {
    id: 'proveedor', ok: () => true,
    open() {
      const k = pick([...neededIngs()]), q = 30;
      const cost = Math.max(1, Math.round(packPrice(k) * 3 * 0.5));
      const fits = spaceLeft() >= q;
      openModal({
        title: '🚚 Oferta de un proveedor',
        html: `Un proveedor te ofrece <b>${q} de ${ING[k].n}</b> por <b>${fmt(cost)}</b> (mitad de precio).<br>
          <span class="muted">Dura ${shelfLife(k)} día(s). Tenés ${stockQty(k)} en stock.</span>
          ${fits ? '' : '<br><span class="bad">No tenés lugar en la heladera.</span>'}`,
        buttons: [
          { label: 'Comprar ' + fmt(cost), dis: !fits || S.cash < cost, fn: () => { S.cash -= cost; S.bought += cost; addStock(k, q); SFX.buy(); } },
          { label: 'No, gracias' },
        ],
      });
    },
  },
];

function triggerMidday() {
  const opts = MIDDAY.filter(e => e.ok());
  if (opts.length) pick(opts).open();
}
function spawnVip(first) {
  const c = spawnCustomer('vip', true);
  if (!first) return;
  R.queue.splice(R.queue.indexOf(c), 1);
  const pos = R.queue[0] && R.queue[0].state === 'ordering' ? 1 : 0;
  R.queue.splice(pos, 0, c);
  R.queue.forEach(q => { if (q !== c) q.pat -= q.maxPat * 0.15; });
}

// ---------- Transiciones ----------
function newGameStart() {
  S = newGame();
  gameActive = true;
  lastReport = null;
  rollMorning(true);
  save();
  goMorning();
}
function startFromSave(s) {
  S = s;
  gameActive = true;
  lastReport = null;
  if (S.dayRun) resumeDay(); else goMorning();
}
function goMorning() {
  phase = 'morning'; tab = 'hoy'; overlay = null; paused = false;
  buildRuntime();
  renderPanel();
  if (S.rival && S.rival.fresh) toast(`🍕 Abrió "${S.rival.name}" a dos cuadras. Hay competencia.`);
  hint('welcome');
}
function openShop() {
  const mk = MARKETING[S.marketing];
  if (mk.cost > 0 && mk.cost > S.cash) { toast('No te alcanza para la publicidad elegida: elegí otra en 📣 Publicidad.'); SFX.bad(); return; }
  S.cash -= mk.cost;
  buildRuntime();
  if (S.event === 'critico') R.criticAt = rnd(15, 85);
  if (S.day >= 2 && Math.random() < 0.6) R.midAt = rnd(25, 90);
  phase = 'day'; paused = false; overlay = null;
  hidePanel();
  persist();
  toast('🍕 ¡Abrimos! Día ' + S.day);
  SFX.bell();
}
// Retoma una jornada que quedó a medias (se cerró la pestaña o se recargó)
function resumeDay() {
  const d = S.dayRun;
  buildRuntime();
  R.t = d.t;
  Object.assign(R.st, d.st);
  if (!Array.isArray(R.st.events)) R.st.events = [];
  R.criticAt = d.criticAt; R.criticSpawned = d.criticSpawned; R.midAt = d.midAt; R.midDone = d.midDone;
  if (d.pending > 0) { S.cash -= d.pending; R.st.revenue -= d.pending; R.st.refunds += d.pending; }
  if (d.bulkFail) { bumpRep(-0.3); R.st.events.push('🎂 Pedido grande fallido'); }
  phase = 'day'; paused = true; overlay = null;
  hidePanel();
  persist();
  toast('▶ Retomaste la jornada donde quedó. Tocá ▶ para seguir.');
}

function endDay() {
  const st = R.st;
  const wages = wagesTotal(), rent = rentCost(), loanPay = S.loan ? S.loan.pay : 0, branches = branchIncome();
  const mkt = MARKETING[S.marketing].cost;
  S.cash += branches - wages - rent - loanPay;
  if (S.loan) {
    S.loan.left--;
    if (S.loan.left <= 0) { S.loan = null; toast('🏦 ¡Terminaste de pagar el préstamo!'); }
  }
  const net = st.revenue + st.tips + st.drinks + st.bulkPay + branches - wages - rent - loanPay - S.bought - mkt - st.extraCost;
  const lost = st.lostWait + st.lostPrice + st.lostStock + st.lostMenu + st.lostFull + st.lostClosed + st.delivLost;
  lastReport = { day: S.day, ...st, wages, rent, loanPay, branches, bought: S.bought, mkt, net, lost, cash: S.cash, rep: S.rep, justWon: false };
  S.history.push({ day: S.day, net: Math.round(net), rep: +S.rep.toFixed(2), served: st.served + st.deliv, lost, cash: Math.round(S.cash) });
  if (S.history.length > 60) S.history.shift();
  if (st.served + st.deliv >= 25 && lost === 0) unlockAch('impecable');

  if (!S.won && S.cash >= GOAL_CASH && S.rep >= GOAL_REP) { S.won = true; lastReport.justWon = true; }
  if (S.cash < 0) { S.debtDays++; S.wasInRed = true; }
  else { if (S.wasInRed) unlockAch('remontada'); S.wasInRed = false; S.debtDays = 0; }
  checkAch();
  S.dayRun = null;
  if (S.debtDays >= 3) {
    phase = 'over';
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nada */ }
    gameActive = false;
    SFX.bad();
    renderPanel();
    return;
  }
  S.day++;
  rollMorning();
  save();
  phase = 'report';
  renderPanel();
  hint('report');
  if (lastReport.justWon) SFX.fanfare();
}
