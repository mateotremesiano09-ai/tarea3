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
        title: tr('Pedido grande'),
        html: tr('Llaman de un cumpleaños: quieren <b>{n} {pz}</b> para las <b>{h}</b>.', { n, pz: esc(recName(rec)), h: clockStr(due) }) + '<br>'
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
        title: tr('¡Se rompió un horno!'),
        html: tr('El horno {n} dejó de andar. El técnico puede venir ya por <b>{p}</b>.', { n: i + 1, p: fmt(cost) })
          + `<br><span class="muted">${tr('Si no, queda fuera de servicio hasta mañana y las pizzas que tenía adentro vuelven a la cola.')}</span>`,
        buttons: [
          { label: tr('Llamar al técnico {p}', { p: fmt(cost) }), dis: S.cash < cost, fn: () => { S.cash -= cost; R.st.extraCost += cost; toast(tr('Horno arreglado.')); } },
          { label: tr('Dejarlo roto'), cls: 'danger', fn: () => breakOven(R.ovens[i]) },
        ],
      });
    },
  },
  {
    id: 'luz', ok: () => true,
    open() {
      if (S.wood) {
        toast(tr('Corte de luz en el barrio... ¡pero tus hornos a leña siguen andando!'));
        R.st.events.push(tr('Corte de luz (los hornos a leña zafaron)'));
        return;
      }
      const cost = 45;
      openModal({
        title: tr('Corte de luz'),
        html: tr('Se cortó la luz en el barrio. Los hornos eléctricos se apagan unas 2 horas.') + '<br>'
          + tr('Podés alquilar un generador por <b>{p}</b>.', { p: fmt(cost) })
          + `<br><span class="muted">${tr('Los hornos a leña no tienen este problema.')}</span>`,
        buttons: [
          { label: tr('Alquilar generador {p}', { p: fmt(cost) }), dis: S.cash < cost, fn: () => { S.cash -= cost; R.st.extraCost += cost; } },
          { label: tr('Aguantar sin hornos'), cls: 'danger', fn: () => { R.powerCut = 20; R.st.events.push(tr('Corte de luz')); } },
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
        R.st.events.push(tr('Multa de inspección'));
        openModal({
          title: tr('Inspección sanitaria'),
          html: tr('El inspector encontró <b>{n} mesas sucias</b>.', { n: dirty }) + `<br><span class="bad">${tr('Multa de {p} y baja la reputación.', { p: fmt(fine) })}</span><br><span class="muted">${tr('Un mozo mantiene las mesas limpias solo.')}</span>`,
          buttons: [{ label: tr('Uf... entendido') }],
        });
      } else {
        bumpRep(0.2);
        R.st.events.push(tr('Inspección aprobada'));
        openModal({ title: tr('Inspección sanitaria'), html: tr('El inspector revisó todo: <span class="good">¡local impecable!</span> Sube la reputación.'), buttons: [{ label: tr('¡Genial!') }] });
      }
    },
  },
  {
    id: 'influencer', ok: () => R.t < 95,
    open() {
      openModal({
        title: tr('Llegó una influencer'),
        html: tr('Una influencer con 200 mil seguidores está entrando. Si queda contenta te recomienda (más reputación y más clientes hoy). Si la hacés esperar, te destroza.')
          + '<br>' + tr('¿La hacés pasar primero?') + ` <span class="muted">${tr('Los demás de la fila se van a enojar un poco.')}</span>`,
        buttons: [
          { label: tr('Que pase primero'), fn: () => spawnVip(true) },
          { label: tr('Que haga la fila'), fn: () => spawnVip(false) },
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
        title: tr('Oferta de un proveedor'),
        html: tr('Un proveedor te ofrece <b>{q} de {n}</b> por <b>{p}</b> (mitad de precio).', { q, n: tr(ING[k].n), p: fmt(cost) })
          + `<br><span class="muted">${tr('Dura {d} día(s). Tenés {s} en stock.', { d: shelfLife(k), s: stockQty(k) })}</span>`
          + (fits ? '' : `<br><span class="bad">${tr('No tenés lugar en la heladera.')}</span>`),
        buttons: [
          { label: tr('Comprar {p}', { p: fmt(cost) }), dis: !fits || S.cash < cost, fn: () => { S.cash -= cost; S.bought += cost; addStock(k, q); SFX.buy(); } },
          { label: tr('No, gracias') },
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
function newGameStart(mode = 'free', chapter = -1) {
  S = newGame();
  if (mode === 'campaign' && typeof chapterSetup === 'function') chapterSetup(S, chapter);
  if (mode === 'challenge') challengeSetup(S);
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
  if (S.chapterDone && typeof screenChapterEnd === 'function') { buildRuntime(); phase = 'chapter'; renderPanel(); }
  else if (S.dayRun) resumeDay();
  else goMorning();
}
function goMorning() {
  phase = 'morning'; tab = 'hoy'; overlay = null; paused = false;
  flash();
  buildRuntime();
  renderPanel();
  if (S.rival && S.rival.fresh) toast(tr('Abrió "{n}" a dos cuadras. Hay competencia.', { n: S.rival.name }));
  const se = curSeason();
  if (se && S.day > 1 && (S.day - 1) % SEASON_LEN === 0) { toast(tr('Empieza la estación: {s}. {d}', { s: tr(se.n), d: tr(se.d) })); SFX.bell(); }
  const talking = S.mode === 'campaign' && typeof chapterMorning === 'function' && chapterMorning();
  if (!talking && !hint('welcome') && S.contest && !S.contest.result) hint('contest');
}
function openShop() {
  const miss = missingToOpen();
  if (miss.length) { toast(tr('Para abrir falta: {l}.', { l: miss.map(k => tr(MISSING_TXT[k])).join(', ') })); SFX.bad(); return; }
  const mk = MARKETING[S.marketing];
  if (mk.cost > 0 && mk.cost > S.cash) { toast(tr('No te alcanza para la publicidad elegida: elegí otra en Publicidad.')); SFX.bad(); return; }
  S.cash -= mk.cost;
  buildRuntime();
  if (S.event === 'critico') R.criticAt = rnd(15, 85);
  if (S.day >= 2 && Math.random() < 0.6) R.midAt = rnd(25, 90);
  phase = 'day'; paused = false; overlay = null;
  hidePanel();
  questDone('open');
  persist();
  flash();
  R.cardT0 = performance.now();
  toast(tr('¡Abrimos! Día {d}', { d: S.day }));
  SFX.bell();
}
// Retoma una jornada que quedó a medias (se cerró la pestaña o se recargó)
function resumeDay() {
  const d = S.dayRun;
  buildRuntime();
  R.t = d.t;
  Object.assign(R.st, d.st);
  if (!Array.isArray(R.st.events)) R.st.events = [];
  if (!R.st.types || typeof R.st.types !== 'object') R.st.types = {};
  R.criticAt = d.criticAt; R.criticSpawned = d.criticSpawned; R.midAt = d.midAt; R.midDone = d.midDone;
  if (d.regPlan) R.regPlan = d.regPlan.map(x => ({ ...x }));
  if (d.pending > 0) { S.cash -= d.pending; R.st.revenue -= d.pending; R.st.refunds += d.pending; }
  if (d.bulkFail) { bumpRep(-0.3); R.st.events.push(tr('Pedido grande fallido')); }
  phase = 'day'; paused = true; overlay = null;
  hidePanel();
  persist();
  toast(tr('Retomaste la jornada donde quedó. Sacá la pausa para seguir.'));
}

// ---------- Reseñas del cierre: la mejor, la peor y una al azar ----------
const REVIEW_NAMES = {
  familia: ['Flia. Pérez', 'Los Suárez', 'Flia. Correa'], estudiante: ['Fede', 'Sofi', 'Nico', 'Agus'],
  oficinista: ['Inés', 'Gustavo', 'Carla'], jubilado: ['Don Rubén', 'Doña Elsa', 'Doña Marta'],
  turista: ['Anna', 'Mike', 'João'], hincha: ['Pato', 'Gringo', 'Tucu'],
};
// [estrellas, texto en español (se traduce al mostrarlo), receta para {pz}]
function reviewText(rv) {
  const fixed = { wait: [1, 'Esperé una eternidad y me fui sin comer.'], price: [2, '¡Carísimo! Ni loco pago eso.'], stock: [2, 'No tenían lo que quería.'],
    menu: [2, 'No había nada para mí en el menú.'], delivLost: [1, 'Pedí delivery y nunca llegó.'] }[rv.reason];
  if (fixed) return fixed;
  const stars = clamp(Math.round(rv.sat * 5), 1, 5);
  if (rv.reason === 'deliv') return [stars, stars >= 4 ? 'Llegó calentita y rapidísimo.' : stars <= 2 ? 'El delivery tardó un montón.' : 'Delivery correcto, sin sorpresas.'];
  if (stars >= 4) {
    if (rv.appeal >= 1.2 && rv.pz) return [stars, '¡La {pz} es una locura!', rv.pz];
    if (rv.wait < 0.25) return [stars, 'Rapidísimo, me encantó.'];
    if (rv.price < 0.7) return [stars, 'Buenísima y a buen precio.'];
    if (S.wood) return [stars, 'Se nota el horno a leña.'];
    if (ambiance() >= 6 || S.decor >= 2) return [stars, 'Lindo local, volvemos seguro.'];
    return [stars, '¡Muy rica! Volvemos seguro.'];
  }
  if (rv.wait > 0.6) return [stars, 'Rica, pero tardaron una eternidad.'];
  if (rv.price > 0.92) return [stars, 'Un poco cara para lo que es.'];
  if (rv.dirty >= 2) return [stars, 'Las mesas estaban sucias.'];
  if (rv.appeal < 0) return [stars, 'No era lo mío.'];
  return [stars, 'Correcta, nada del otro mundo.'];
}
function pickReviews(list) {
  if (!list.length) return [];
  const sorted = list.slice().sort((a, b) => b.sat - a.sat), out = [], seen = new Set();
  for (const rv of [sorted[0], sorted[sorted.length - 1], pick(list)]) {
    const [stars, key, pz] = reviewText(rv);
    if (seen.has(key)) continue;
    seen.add(key);
    const names = REVIEW_NAMES[rv.type] || ['Cliente'];
    out.push({ stars, key, pz: pz || null, who: names[rv.id % names.length] });
  }
  return out.sort((a, b) => b.stars - a.stars);
}

function endDay() {
  const st = R.st;
  const wages = wagesTotal(), rent = rentCost(), loanPay = S.loan ? S.loan.pay : 0, branches = branchIncome();
  const mkt = MARKETING[S.marketing].cost;
  S.cash += branches - wages - rent - loanPay;
  if (S.loan) {
    S.loan.left--;
    if (S.loan.left <= 0) { S.loan = null; toast(tr('¡Terminaste de pagar el préstamo!')); }
  }
  const prize = S.contest && S.contest.result ? S.contest.result.prize : 0;   // se cobró a la mañana: cuenta en el resultado del día
  const net = st.revenue + st.tips + st.drinks + st.bulkPay + branches + prize - wages - rent - loanPay - S.bought - mkt - st.extraCost;
  const lost = st.lostWait + st.lostPrice + st.lostStock + st.lostMenu + st.lostFull + st.lostClosed + st.delivLost;
  S.yday = { sold: { ...(st.sold || {}) }, rej: { ...(st.rej || {}) } };
  lastReport = { day: S.day, ...st, wages, rent, loanPay, branches, bought: S.bought, mkt, net, lost, cash: S.cash, rep: S.rep, justWon: false, reviews: pickReviews(R.reviews || []),
    prize, contest: S.contest && S.contest.result ? { ...S.contest.result } : null };
  S.history.push({ day: S.day, net: Math.round(net), rep: +S.rep.toFixed(2), served: st.served + st.deliv, lost, cash: Math.round(S.cash) });
  if (S.history.length > 60) S.history.shift();
  if (st.served + st.deliv >= 25 && lost === 0) unlockAch('impecable');

  if (S.mode === 'free' && !S.won && S.cash >= GOAL_CASH && S.rep >= GOAL_REP) { S.won = true; lastReport.justWon = true; }
  if (S.cash < 0) { S.debtDays++; S.wasInRed = true; }
  else { if (S.wasInRed) unlockAch('remontada'); S.wasInRed = false; S.debtDays = 0; }
  checkAch();
  S.dayRun = null;
  if (S.debtDays >= 3) {
    phase = 'over';
    dropSave();
    gameActive = false;
    SFX.bad();
    renderPanel();
    return;
  }
  // Campaña: objetivos del capítulo (gana, pierde o sigue)
  if (S.mode === 'campaign' && typeof campaignDayEnd === 'function') {
    const res = campaignDayEnd(lastReport);
    if (res) { S.chapterDone = res; save(); phase = 'chapter'; renderPanel(); if (res === 'win') SFX.fanfare(); else SFX.bad(); return; }
  }
  // Desafío del día: después de la última jornada se calcula el puntaje
  if (S.mode === 'challenge' && S.day >= CHAL_DAYS) { finishChallenge(); return; }
  // Demo: el modo libre termina después de DEMO_DAYS días
  if (DEMO && S.mode === 'free' && S.day >= DEMO_DAYS) {
    phase = 'demoEnd';
    gameActive = false;
    dropSave();
    renderPanel();
    return;
  }
  S.day++;
  rollMorning();
  save();
  phase = 'report';
  flash();
  renderPanel();
  hint('report');
  if (lastReport.justWon) SFX.fanfare();
}
