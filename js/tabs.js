'use strict';
/* =========================================================
   Pestañas de la mañana (gestión)
   ========================================================= */

const TABS = [
  ['hoy', 'Hoy'], ['ins', 'Insumos'], ['menu', 'Menú'], ['local', 'Local'], ['equipo', 'Equipo'],
  ['pub', 'Publicidad'], ['banco', 'Banco'], ['stats', 'Números'], ['logros', 'Logros'],
];
const TAB_ICON = { hoy: 'sol', ins: 'crate', menu: 'pizza', local: 'house', equipo: 'chef', pub: 'mega', banco: 'coin', stats: 'chart', logros: 'trophy' };
const DRAFT = { salsa: true, tops: [], name: '' };   // receta que se está inventando

function screenMorning() {
  const body = {
    hoy: tabHoy, ins: () => tabInsumos(false), menu: tabMenu, local: tabLocal, equipo: tabEquipo,
    pub: tabPub, banco: tabBanco, stats: tabStats, logros: tabLogros,
  }[tab] || tabHoy;
  const se = curSeason();
  return `<div class="mhead"><b>${tr('Día {d}', { d: S.day })}</b> <span class="muted">(${tr(weekday(S.day).n)}${se ? ' · ' + tr(se.n) : ''})</span> · <span class="gold">${fmt(S.cash)}</span> · ${tr(curWeather().n)} · <span class="gold">${stars(S.rep)}</span></div>
    <div class="tabs">${TABS.map(([k, n]) => btn('tab', k, ic(TAB_ICON[k]) + ' ' + tr(n), false, k === tab ? 'on' : '')).join('')}${btn('peek', '', tr('Ver el local'), false, 'peekbtn')}</div>
    ${body()}
    <div class="footer-btn">${openHint()}${btn('open', '', tr('Abrir la pizzería'), missingToOpen().length > 0, 'big')}</div>`;
}
const openHint = () => { const m = missingToOpen(); return m.length ? `<p class="muted center">${tr('Para abrir falta: {l}.', { l: m.map(k => tr(MISSING_TXT[k])).join(', ') })}</p>` : ''; };
// Puesta en marcha: lo mínimo para abrir, con botón de compra en cada paso (se muestra hasta completarlo)
function setupCard() {
  if (!missingToOpen().length) return '';
  const L = S.built.local;
  const step = (done, title, desc, action, v, label, cost, needL) => `<div class="row${!done && needL && !L ? ' dim' : ''}"><div class="grow">${ic(done ? 'done' : 'box')} <b>${title}</b><br><span class="muted">${desc}</span></div>
    <div class="btns">${done ? `<span class="good">${tr('Listo')}</span>` : btn(action, v, `${label} ${fmt(cost)}`, (needL && !L) || S.cash < cost)}</div></div>`;
  return `<h3>${tr('Puesta en marcha')}</h3>
    <p class="muted">${tr('Tenés el terreno y {p}. Para abrir necesitás la obra, un mostrador, un horno y una heladera; con lo que sobre comprá insumos y, si alcanza, mesas (sin mesas la gente se lleva la pizza).', { p: fmt(S.cash) })}</p>
    ${step(L, tr(BUILD.local.n), tr(BUILD.local.d), 'build', 'local', tr('Construir'), BUILD.local.cost, false)}
    ${step(S.built.mostrador, tr(BUILD.mostrador.n), tr(BUILD.mostrador.d), 'build', 'mostrador', tr('Comprar'), BUILD.mostrador.cost, true)}
    ${step(S.ovens > 0, tr('Horno eléctrico'), tr('Cocina 2 pizzas a la vez. Después podés sumar más hornos.'), 'oven', '', tr('Comprar'), OVEN_COST[0], true)}
    ${step(S.fridge >= 0, tr(FRIDGE[0].n), tr('{c} lugares para guardar insumos. Después se puede agrandar.', { c: FRIDGE[0].cap }), 'fridge', '', tr('Comprar'), FRIDGE[0].cost, true)}`;
}

const bars = (v, lo, hi) => meter(clamp(Math.round((v - lo) / (hi - lo) * 4) + 1, 1, 5), 5);
function upRow(title, desc, action, label, cost, done, extraDis = false) {
  return `<div class="row"><div class="grow"><b>${title}</b><br><span class="muted">${desc}</span></div>
    <div class="btns">${done ? `<span class="good">${tr('Listo')}</span>` : btn(action, '', `${label} ${fmt(cost)}`, S.cash < cost || extraDis)}</div></div>`;
}
const ingList = rec => Object.entries(rec.ing).map(([k, q]) => (q > 1 ? q + ' ' : '') + tr(ING[k].n)).join(', ');
const typeName = k => tr(CTYPES[k].n);
// Gustos: una tira con cada tipo de cliente coloreado según cuánto le gusta la receta
const faces = rec => `<span class="prefs">${Object.keys(CTYPES).map(k => { const lv = appealLevel(appeal(rec, k)); return `<span class="pref p${lv}" title="${esc(typeName(k) + ': ' + tr(APPEAL_TXT[lv]))}">${esc(tr(CTYPES[k].s))}</span>`; }).join('')}</span>`;
const prefLegend = () => `<span class="prefs legend">${[4, 3, 2, 1].map(lv => `<span class="pref p${lv}">${tr(APPEAL_TXT[lv])}</span>`).join('')}</span>`;
// Quién viene hoy (promedio del día según noticia y barrio)
function typeShares() {
  const ev = curEvent(), tot = {}, wd = weekday(S.day).mix || {};
  for (const m of MIX) for (const k in CTYPES) tot[k] = (tot[k] || 0) + m.w[k] * ((ev && ev.mix && ev.mix[k]) || 1) * (wd[k] || 1) * chapterMix(k) * seasonMix(k);
  const sum = Object.values(tot).reduce((a, b) => a + b, 0);
  return Object.keys(tot).sort((a, b) => tot[b] - tot[a]).map(k => ({ k, p: Math.round(tot[k] / sum * 100) }));
}

function tabHoy() {
  const ev = curEvent(), w = curWeather(), nw = weatherById(S.nextWeather);
  const pc = clamp(S.cash / GOAL_CASH, 0, 1) * 100, pr = clamp(S.rep / GOAL_REP, 0, 1) * 100;
  const spoiled = Object.entries(S.spoiled || {}).map(([k, q]) => `${q} ${tr('de')} ${tr(ING[k].n)}`).join(', ');
  let rival = '';
  if (S.rival) {
    const diff = S.rep - S.rival.rep;
    rival = `<div class="card"><b>${esc(S.rival.name)}</b> (${tr('la competencia')}): <span class="gold">${stars(S.rival.rep)}</span> ${S.rival.rep.toFixed(1)} —
      ${diff >= 0.3 ? `<span class="good">${tr('le ganás: te viene más gente')}</span>` : diff <= -0.3 ? `<span class="bad">${tr('te está sacando clientes')}</span>` : tr('están parejos')}</div>`;
  }
  const trend = S.trend ? `<div class="card"><b>${tr('De moda hoy: {i}.', { i: tr(ING[S.trend].n) })}</b> ${tr('Las pizzas que lo llevan se piden más y se pagan hasta un 15% más.')}
    ${S.ings.includes(S.trend) ? '' : `<span class="bad">${tr('Todavía no tenés ese proveedor.')}</span>`}</div>` : '';
  const goal = S.mode === 'campaign' && typeof campaignCard === 'function' ? campaignCard() : S.mode === 'challenge' ? challengeCard() : `<h3>${tr('Meta')}</h3>
    <p>${tr('Caja')} ${fmt(S.cash)} / ${fmt(GOAL_CASH)}</p><div class="bar"><div style="width:${pc}%"></div></div>
    <p>${tr('Reputación')} ${S.rep.toFixed(2)} / ${GOAL_REP} ${ic('star')}</p><div class="bar"><div style="width:${pr}%"></div></div>`;
  return `<h2>${rankOf(S.totalSales)}</h2>
    ${setupCard()}
    <div class="card"><b>${tr(w.n)}</b> <span class="muted">— ${tr(w.d)}</span><br><span class="muted">${tr('Mañana, {d}', { d: tr(weekday(S.day + 1).n) })}: ${tr(nw.n)}${weekday(S.day + 1).flow > 1 ? ' · ' + tr('viene más gente') : ''}</span></div>
    ${ev ? `<div class="card"><b>${tr(ev.n)}</b><br><span class="muted">${tr(ev.d)}</span></div>` : `<div class="card muted">${tr('Sin noticias importantes hoy.')}</div>`}
    ${seasonCard()}${contestCard()}${trend}${rival}
    <div class="card"><b>${tr(weekday(S.day).n)}</b>${weekday(S.day).flow !== 1 ? ` <span class="${weekday(S.day).flow > 1 ? 'good' : 'muted'}">(${weekday(S.day).flow > 1 ? '+' : ''}${Math.round((weekday(S.day).flow - 1) * 100)}% ${tr('de gente')})</span>` : ''}<br>${tr('Hoy vienen')}: ${typeShares().slice(0, 4).map(x => `${typeName(x.k)} ${x.p}%`).join(' · ')}</div>
    ${spoiled ? `<div class="card"><span class="bad">${tr('Anoche se venció')}: ${spoiled}.</span></div>` : ''}
    ${goal}
    <h3>${tr('Hoy')}</h3>
    <p>${tr('Gastos fijos al cierre')}: <span class="bad">${fmt(fixedCosts())}</span>
      <span class="muted">(${tr('sueldos')} ${fmt(wagesTotal())} · ${tr('servicios')} ${fmt(rentCost())}${S.loan ? ' · ' + tr('cuota') + ' ' + fmt(S.loan.pay) : ''})</span>
      ${S.branches ? ` · ${tr('sucursales')} <span class="good">+${fmt(branchIncome())}</span>` : ''}</p>
    <p>${tr('Te alcanza el stock para')}: ${S.menu.map(m => { const n = maxPizzas(m.id); return `${esc(recName(m))} <span class="${n < 10 ? 'bad' : 'good'}">${n}</span>`; }).join(' · ')}</p>
    ${S.debtDays > 0 ? `<p class="bad">${tr('Llevás {n} día(s) en rojo. Si llegás a 3, quebrás.', { n: S.debtDays })}</p>` : ''}`;
}

// Estación del año (modo libre)
function seasonCard() {
  const se = curSeason();
  if (!se) return '';
  const left = SEASON_LEN - ((S.day - 1) % SEASON_LEN), next = SEASONS[(SEASONS.indexOf(se) + 1) % SEASONS.length];
  return `<div class="card"><b>${tr(se.n)}</b> <span class="muted">— ${tr(se.d)}</span><br>${tr('Ingrediente de la temporada: {i} (las pizzas que lo llevan gustan más).', { i: tr(ING[se.ing].n) })}
    <span class="muted"> · ${left === 1 ? tr('Mañana empieza: {s}.', { s: tr(next.n) }) : tr('Faltan {n} días para: {s}.', { n: left, s: tr(next.n) })}</span>
    ${S.ings.includes(se.ing) ? '' : ` <span class="bad">${tr('Todavía no tenés ese proveedor.')}</span>`}</div>`;
}

function tabInsumos(urgent) {
  const mult = urgent ? 1.5 : 1, need = neededIngs(), used = totalStock(), cap = capacity(), space = spaceLeft(), FC = forecast();
  let h = urgent
    ? `<h2>${tr('Delivery urgente')}</h2><p class="muted">${tr('El juego está en pausa. El pedido urgente cobra +50%.')}</p>`
    : `<p class="muted">${tr('Los precios cambian cada día. Se usa primero lo más viejo y lo vencido se tira a la noche.')}</p>`;
  if (S.fridge < 0) return h + `<div class="card"><span class="bad">${tr('Necesitás una heladera para guardar insumos.')}</span> ${tr('Comprala en Hoy o en Local.')}</div>`;
  h += `<p>${tr(FRIDGE[S.fridge].n)}: <b>${used}/${cap}</b> ${tr('lugares')}</p>
    <div class="bar"><div style="width:${used / cap * 100}%;background:${used / cap > 0.9 ? '#e74c3c' : '#74b9ff'}"></div></div>`;
  if (!urgent) {
    const plan = restockPlan();
    const fcTotal = Object.values(FC.use).reduce((a, b) => a + b, 0);
    h += `<div class="card">${tr('Pronóstico para hoy: unos <b>{n}</b> clientes (local y delivery).', { n: FC.cust })}${fcTotal > cap ? `<br><span class="bad">${tr('La heladera no alcanza para lo que se va a pedir hoy ({n} unidades): mejorala en Local.', { n: fcTotal })}</span>` : ''}</div>`;
    h += `<div class="row"><div class="grow"><b>${tr('Reponer según el pronóstico y la demanda de los últimos días')}</b><br><span class="muted">${plan.n ? tr('{n} unidades por ~{p}', { n: plan.n, p: fmt(plan.cost) }) : tr('No hace falta (o no hay datos todavía)')}</span></div>
      ${btn('restock', '', tr('Reponer'), !plan.n)}</div>`;
  }
  for (const k in ING) {
    const q = stockQty(k);
    if (!S.ings.includes(k) && !q) continue;
    if (!need.has(k) && !q) { h += `<div class="row dim"><div class="grow">${tr(ING[k].n)} <span class="muted">— ${tr('ninguna receta del menú lo usa')}</span></div>${btn('ing', k + ':10', '+10', S.cash < packPrice(k, mult) || space < 10)}</div>`; continue; }
    const p = packPrice(k, mult), dl = daysLeft(k), m = S.market[k];
    const trend = m > 1.1 ? `<span class="bad">${tr('caro')}</span>` : m < 0.92 ? `<span class="good">${tr('barato')}</span>` : '';
    const exp = dl === null ? '' : dl === 0 ? ` · <span class="bad">${tr('una parte se vence esta noche')}</span>` : ' · ' + tr('lo más viejo vence en {n} día(s)', { n: dl });
    const usedY = (FC.use[k] ? ' · ' + tr('hoy se estiman {n}', { n: FC.use[k] }) : '') + (S.lastUse[k] ? ' · ' + tr('ayer usaste {n}', { n: S.lastUse[k] }) : '') + (S.lastMiss[k] ? ` <span class="bad">(${tr('faltaron {n}', { n: S.lastMiss[k] })})</span>` : '');
    h += `<div class="row"><div class="grow">${tr(ING[k].n)}: <b class="${need.has(k) && q < 10 ? 'bad' : ''}">${q}</b>
      <span class="muted">(${tr('dura {n} día(s)', { n: shelfLife(k) })}${exp}${usedY})</span><br><span class="muted">${tr('{p} cada 10', { p: fmt(p) })}</span> ${trend}</div>
      <div class="btns">${btn('ing', k + ':10', '+10', S.cash < p || space < 10)}${btn('ing', k + ':50', `+50 (${fmt(p * 5)})`, S.cash < p * 5 || space < 50)}</div></div>`;
  }
  if (urgent) return h + `<div class="footer-btn">${btn('urgentClose', '', tr('Volver a la cocina'), false, 'big')}</div>`;
  const locked = TOPS.filter(k => !S.ings.includes(k));
  if (locked.length) {
    h += `<h3>${tr('Proveedores nuevos')}</h3><p class="muted">${tr('Conseguí ingredientes nuevos para inventar recetas.')}</p>`;
    for (const k of locked) {
      const fans = Object.keys(CTYPES).filter(t => ING[k].like[t] >= 2).map(typeName).join(', ');
      h += `<div class="row"><div class="grow"><b>${tr(ING[k].n)}</b>${S.trend === k ? ` <span class="pill gold">${tr('de moda')}</span>` : ''}<br><span class="muted">${fans ? tr('Les encanta a: {t}', { t: fans }) : ''}</span></div>
        ${btn('supplier', k, tr('Conseguir {p}', { p: fmt(ING[k].sup) }), S.cash < ING[k].sup)}</div>`;
    }
  }
  return h;
}

function draftRecipe() {
  const ing = { masa: 1, queso: 1 };
  if (DRAFT.salsa) ing.salsa = 1;
  DRAFT.tops.forEach(k => { ing[k] = 1; });
  const auto = DRAFT.tops.length
    ? tr('Muzza con {l}', { l: DRAFT.tops.map(k => tr(ING[k].n).toLowerCase()).join(DRAFT.tops.length > 1 ? ', ' : '').replace(/, ([^,]*)$/, ' ' + tr('y') + ' $1') })
    : (DRAFT.salsa ? tr('Muzza de la casa') : tr('Muzza blanca'));
  return { id: 'draft', n: cleanName(DRAFT.name) || auto, ing, price: 0, classic: false };
}
// Ventas de ayer por receta y cuántos dijeron "¡caro!"
function ydayLine(id) {
  const sold = (S.yday && S.yday.sold[id]) || 0, rej = (S.yday && S.yday.rej[id]) || 0;
  if (!S.history.length) return '';
  return `<br><span class="muted">${tr('Ayer: vendiste {n}', { n: sold })}</span>${rej ? ` · <span class="${rej > sold * 0.25 ? 'bad' : 'muted'}">${tr('{n} dijeron "¡caro!"', { n: rej })}</span>` : ''}`;
}
function tabMenu() {
  const full = S.menu.length >= MENU_MAX;
  let h = `<p class="muted">${tr('Cada tipo de cliente tiene sus gustos. Precio alto = más ganancia, pero más gente lo encuentra caro.')}</p>
    <p class="muted">${tr('Gustos')}: ${prefLegend()}</p>
    <h3>${tr('Tu menú')} (${S.menu.length}/${MENU_MAX})</h3>`;
  for (const m of S.menu) {
    const c = ingCostOf(m), pr = m.price, sug = suggested(m);
    h += `<div class="row"><div class="grow"><b>${esc(recName(m))}</b>${m.classic ? '' : ` <span class="pill">${tr('propia')}</span>`}${S.trend && m.ing[S.trend] ? ` <span class="pill gold">${tr('de moda')}</span>` : ''}
        <span class="muted">(${ingList(m)})</span><br>
        <span class="muted">${tr('Sugerido {s} · costo ~{c} · horno {t}s · ganancia', { s: fmt(sug), c: fmt(c), t: Math.round(cookTime(m)) })}</span> <span class="${pr - c > 0 ? 'good' : 'bad'}">${fmt(pr - c)}</span>${ydayLine(m.id)}<br>${faces(m)}</div>
      <div class="btns">${btn('price', m.id + ':-1', '−', pr <= 1, '', tr('Bajar precio'))}<span class="gold price">${fmt(pr)}</span>${btn('price', m.id + ':1', '+', pr >= sug * 3, '', tr('Subir precio'))}${btn('price', m.id + ':sug', '=', pr === sug, '', tr('Usar el precio sugerido ({p})', { p: fmt(sug) }))}
        ${btn('menuRemove', m.id, tr('Sacar'), S.menu.length <= 1, 'danger')}</div></div>`;
  }
  h += `<h3>${tr('Recetas clásicas')}</h3>`;
  for (const p of PIZZAS) {
    if (S.menu.some(m => m.id === p.id)) continue;
    const learned = S.learned.includes(p.id);
    h += `<div class="row"><div class="grow"><b>${learned ? '' : ic('lock') + ' '}${tr(p.n)}</b><br><span class="muted">${tr('Sugerido {s} · usa {l}', { s: fmt(p.base), l: ingList(p) })}</span><br>${faces({ ...p, classic: true })}</div>
      <div class="btns">${learned ? btn('menuAdd', p.id, tr('Agregar al menú'), full) : btn('learn', p.id, tr('Aprender receta {p}', { p: fmt(p.unlock) }), S.cash < p.unlock)}</div></div>`;
  }
  const d = draftRecipe(), avail = TOPS.filter(k => S.ings.includes(k));
  h += `<h3>${tr('Inventar una receta')}</h3>
    <div class="card"><p>${tr('Base: masa y queso.')} ${btn('draftSalsa', '', DRAFT.salsa ? tr('Con salsa') : tr('Blanca (sin salsa)'), false, DRAFT.salsa ? 'on' : '')}</p>
      <p>${tr('Elegí hasta {n} ingredientes:', { n: MAX_TOPS })}</p>
      <div class="chips">${avail.map(k => btn('draftTop', k, tr(ING[k].n), !DRAFT.tops.includes(k) && DRAFT.tops.length >= MAX_TOPS, DRAFT.tops.includes(k) ? 'on' : '')).join('')}</div>
      <p><label>${tr('Nombre')}: <input type="text" maxlength="22" data-draft="name" value="${esc(DRAFT.name)}" placeholder="${esc(d.n)}"></label></p>
      <p class="muted">${tr('Sugerido {s} · costo ~{c} · horno {t}s', { s: fmt(suggested(d)), c: fmt(ingCostOf(d)), t: Math.round(cookTime(d)) })}</p>
      <p>${faces(d)}</p>
      ${btn('createRecipe', '', tr('Agregar al menú'), full)} ${full ? `<span class="muted">${tr('El menú está lleno: sacá una receta primero.')}</span>` : ''}</div>`;
  return h;
}

function tabLocal() {
  if (missingToOpen().length) return setupCard() + `<p class="muted">${tr('Las mejoras del local (más hornos, decoración, delivery) se habilitan cuando esté lo básico.')}</p>`;
  const nextArea = AREA[S.area + 1];
  let h = `<div class="row"><div class="grow"><b>${tr('Salón')}</b><br><span class="muted">${tr('{m} mesas · ambiente {a} · {c} de {t} columnas construidas', { m: tablesCount(), a: ambiance(), c: AREA[S.area].cols, t: GC })}</span></div>
    <div class="btns">${btn('editor', '', tr('Editar salón'), false, 'on')}${btn('tables', '', tr('Mesa rápida {p}', { p: fmt(ITEMS.mesa.cost) }), S.cash < ITEMS.mesa.cost)}</div></div>`;
  if (nextArea) h += `<p class="muted">${tr('Ampliación disponible en el editor: {n} ({p}).', { n: tr(nextArea.n), p: fmt(nextArea.cost) })}</p>`;
  h += upRow(tr('Hornos ({n}/4)', { n: S.ovens }), tr('Cada horno cocina 2 pizzas a la vez. +$15 por día de servicios.'), 'oven', tr('Comprar'), OVEN_COST[S.ovens] || 0, S.ovens >= 4);
  h += upRow(tr('Segunda caja'), tr('Otra caja con cajero: en las horas pico la fila avanza mucho más rápido y entran hasta 12 personas esperando. Sueldo {p}/día.', { p: fmt(CASHIER_WAGE) }), 'register', tr('Instalar'), REGISTER_COST, S.registers >= 2);
  h += upRow(tr('Hornos a leña'), tr('Cocinan 35% más rápido, la pizza sale más rica y no les afectan los cortes de luz.'), 'wood', tr('Instalar'), WOOD_COST, S.wood);
  h += upRow(tr('Vidriera y paredes (nivel {n}/3)', { n: S.decor }), S.decor < 3 ? tr('{n}: más clientes, más paciencia y más satisfacción. +$15 por día de servicios.', { n: tr(DECOR[S.decor].n) }) : tr('El local está hermoso.'), 'decor', tr('Mejorar'), S.decor < 3 ? DECOR[S.decor].cost : 0, S.decor >= 3);
  const nf = FRIDGE[S.fridge + 1];
  h += upRow(tr('Heladera: {n} ({c} lugares)', { n: tr(FRIDGE[S.fridge].n), c: capacity() }), nf ? tr('{n}: {c} lugares', { n: tr(nf.n), c: nf.cap }) + (nf.life ? ' ' + tr('y los insumos duran {d} días más', { d: nf.life }) : '') + '. ' + tr('+$10 por día de servicios.') : tr('La mejor cámara de frío del barrio.'), 'fridge', tr('Mejorar'), nf ? nf.cost : 0, !nf);
  h += upRow(tr('Capacitación de cocineros'), tr('Arman cada pizza en 2s en vez de 3s.'), 'train', tr('Pagar curso'), TRAIN_COST, S.trained);
  h += upRow(tr('Servicio de delivery'), tr('Entran pedidos por teléfono (+$3 de envío). Con lluvia o frío explotan. Incluye 1 moto y su repartidor.'), 'delivery', tr('Activar'), DELIVERY_COST, S.delivery);
  if (S.delivery) h += upRow(tr('Motos ({n}/{m})', { n: S.motos, m: MAX_MOTOS }), tr('Otra moto con repartidor ({p}/día).', { p: fmt(MOTO_WAGE) }), 'moto', tr('Comprar'), MOTO_COST, S.motos >= MAX_MOTOS);
  return h;
}

function tabEquipo() {
  let h = `<h3>${tr('Cocineros')} (${S.staff.length}/${MAX_COOKS})</h3>`;
  S.staff.forEach((c, i) => {
    const lvl = cookLevel(c);
    h += `<div class="row"><div class="grow"><b>${esc(c.owner ? tr(c.name) : c.name)}</b>${c.owner ? ` <span class="pill">${tr('dueño')}</span>` : ''}${lvl ? ` <span class="pill gold">${tr('nivel {n}', { n: lvl })}</span>` : ''}<br>
      <span class="muted">${tr('Velocidad')} ${bars(c.speed, 0.8, 1.3)} · ${tr('Aguante')} ${bars(c.stamina, 0.8, 1.4)} · ${tr('{n} pizzas', { n: c.made })} · ${c.wage ? tr('{p}/día', { p: fmt(c.wage) }) : tr('no cobra sueldo')}</span></div>
      ${c.owner ? '' : btn('fire', i, tr('Despedir'), false, 'danger')}</div>`;
  });
  h += `<h3>${tr('Candidatos de hoy')}</h3>`;
  if (!S.candidates.length) h += `<p class="muted">${tr('No quedan candidatos. Mañana vienen otros.')}</p>`;
  S.candidates.forEach((c, i) => {
    h += `<div class="row"><div class="grow"><b>${esc(c.name)}</b><br><span class="muted">${tr('Velocidad')} ${bars(c.speed, 0.8, 1.3)} · ${tr('Aguante')} ${bars(c.stamina, 0.8, 1.4)} · ${tr('pide {p}/día', { p: fmt(c.wage) })}</span></div>
      ${btn('hire', i, tr('Contratar'), S.staff.length >= MAX_COOKS)}</div>`;
  });
  h += `<p class="muted">${tr('Suben de nivel con la experiencia (+5% de velocidad por nivel). Cansados trabajan más lento: durante el día tocalos para que descansen.')}</p>`;
  h += `<h3>${tr('Mozos')} (${S.waiters}/${MAX_WAITERS})</h3>
    <div class="row"><div class="grow">${tr('Limpian las mesas solos. Sueldo {p}/día cada uno.', { p: fmt(WAITER_WAGE) })}</div>
    <div class="btns">${btn('fireW', '', '− ' + tr('Despedir'), S.waiters <= 0)}${btn('hireW', '', '+ ' + tr('Contratar'), S.waiters >= MAX_WAITERS)}</div></div>`;
  if (S.registers > 1) h += `<p class="muted">${tr('Cajero de la segunda caja: {p}/día.', { p: fmt(CASHIER_WAGE) })}</p>`;
  if (S.delivery) h += `<p class="muted">${tr('Repartidores: {n} (uno por moto, {p}/día cada uno).', { n: S.motos, p: fmt(MOTO_WAGE) })}</p>`;
  return h;
}

function tabPub() {
  let h = `<p class="muted">${tr('La publicidad dura solo el día de hoy y se cobra al abrir.')}</p>`;
  for (const m of MARKETING) {
    h += `<div class="row"><div class="grow">${tr(m.n)} ${m.cost ? `<span class="muted">(${fmt(m.cost)}, ${tr('+{p}% clientes y pedidos', { p: Math.round((m.mult - 1) * 100) })})</span>` : ''}</div>
      <div class="btns">${btn('mkt', m.id, S.marketing === m.id ? tr('Elegido') : tr('Elegir'), false, S.marketing === m.id ? 'on' : '')}</div></div>`;
  }
  if (S.rival) h += `<p class="muted">${tr('{n} mejora con el tiempo. Si tu reputación es más alta que la suya, te llevás sus clientes.', { n: esc(S.rival.name) })}</p>`;
  return h;
}

function tabBanco() {
  let h = `<h3>${tr('Préstamos')}</h3>`;
  if (S.loan) {
    const rest = S.loan.pay * S.loan.left;
    h += `<div class="card">${tr('Préstamo de {a}: te quedan <b>{n}</b> cuotas de {p} (se cobran al cierre).', { a: fmt(S.loan.amount), n: S.loan.left, p: fmt(S.loan.pay) })}<br><br>
      ${btn('payLoan', '', tr('Cancelarlo todo ahora {p}', { p: fmt(rest) }), S.cash < rest)}</div>`;
  } else {
    h += `<p class="muted">${tr('Plata ahora, a pagar en cuotas diarias. Sirve para invertir o para no quebrar.')}</p>`;
    LOANS.forEach((a, i) => {
      const pay = Math.round(a * (1 + LOAN_RATE) / LOAN_DAYS);
      h += `<div class="row"><div class="grow">${tr('Pedir <b>{a}</b>', { a: fmt(a) })}<br><span class="muted">${tr('{d} cuotas de {p} (devolvés {t})', { d: LOAN_DAYS, p: fmt(pay), t: fmt(pay * LOAN_DAYS) })}</span></div>${btn('loan', i, tr('Pedir'))}</div>`;
    });
  }
  h += `<h3>${tr('Sucursales')} (${S.branches}/${MAX_BRANCHES})</h3>
    <p class="muted">${tr('Cada sucursal deja una ganancia diaria según tu reputación (hoy: {p} por sucursal). Necesitás {r} estrellas para abrir una.', { p: fmt(Math.round(80 + 50 * S.rep)), r: BRANCH_REP })}</p>`;
  if (S.branches < MAX_BRANCHES) {
    const cost = BRANCH_COST[S.branches];
    h += `<div class="row"><div class="grow">${tr('Abrir la sucursal número {n}', { n: S.branches + 1 })}${S.rep < BRANCH_REP ? ` <span class="bad">(${tr('te falta reputación')})</span>` : ''}</div>
      ${btn('branch', '', tr('Abrir {p}', { p: fmt(cost) }), S.cash < cost || S.rep < BRANCH_REP)}</div>`;
  } else h += `<div class="card good">${tr('¡Tenés todas las sucursales! Sos un imperio de la pizza.')}</div>`;
  return h;
}

function tabStats() {
  const hs = S.history, last = hs.slice(-7).reverse(), tot = hs.reduce((a, x) => a + x.net, 0);
  return `<h3>${tr('Últimos {n} días', { n: Math.min(30, hs.length) })}</h3>
    ${hs.length ? `<canvas id="chart" width="640" height="200"></canvas><p class="muted"><span class="sw" style="background:#2ecc71"></span> ${tr('ganancia')} · <span class="sw" style="background:#e74c3c"></span> ${tr('pérdida')} · <span class="sw" style="background:#f7c548;height:4px"></span> ${tr('reputación')}</p>` : `<p class="muted">${tr('Todavía no cerraste ningún día.')}</p>`}
    <table class="rep">
      <tr><td>${tr('Pizzas vendidas')}</td><td>${S.sold}</td></tr>
      <tr><td>${tr('Facturación total')}</td><td>${fmt(S.totalSales)}</td></tr>
      <tr><td>${tr('Deliveries')}</td><td>${S.delivered}</td></tr>
      <tr><td>${tr('Mesas limpiadas a mano')}</td><td>${S.cleaned}</td></tr>
      <tr><td>${tr('Recetas inventadas')}</td><td>${S.created}</td></tr>
      <tr><td>${tr('Resultado de los últimos {n} días', { n: hs.length })}</td><td class="${tot >= 0 ? 'good' : 'bad'}">${fmt(tot)}</td></tr>
    </table>
    ${last.length ? `<h3>${tr('Día por día')}</h3><table class="rep"><tr><td><b>${tr('Día')}</b></td><td><b>${tr('Atendidos · perdidos · resultado')}</b></td></tr>
      ${last.map(x => `<tr><td>${x.day}</td><td>${x.served} · ${x.lost} · <span class="${x.net >= 0 ? 'good' : 'bad'}">${fmt(x.net)}</span></td></tr>`).join('')}</table>` : ''}`;
}
function drawChart() {
  const c = $('chart');
  if (!c) return;
  const g = c.getContext('2d'), hs = S.history.slice(-30), Wc = c.width, Hc = c.height;
  g.fillStyle = '#1b1020'; g.fillRect(0, 0, Wc, Hc);
  const maxAbs = Math.max(50, ...hs.map(x => Math.abs(x.net)));
  const mid = Hc / 2, bw = Wc / Math.max(hs.length, 10);
  g.fillStyle = '#5a3d5c'; g.fillRect(0, mid, Wc, 1);
  hs.forEach((x, i) => {
    const hh = x.net / maxAbs * (mid - 12);
    g.fillStyle = x.net >= 0 ? '#2ecc71' : '#e74c3c';
    g.fillRect(i * bw + 2, hh >= 0 ? mid - hh : mid, Math.max(1, bw - 4), Math.max(1, Math.abs(hh)));
  });
  g.strokeStyle = '#f7c548'; g.lineWidth = 2; g.beginPath();
  hs.forEach((x, i) => { const px = i * bw + bw / 2, py = Hc - 8 - x.rep / 5 * (Hc - 16); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
  g.stroke();
  g.fillStyle = '#f7c548';
  hs.forEach((x, i) => g.fillRect(i * bw + bw / 2 - 3, Hc - 8 - x.rep / 5 * (Hc - 16) - 3, 6, 6));
  g.fillStyle = '#b9a5b8'; g.font = '14px "Pixelify Sans", monospace';
  g.fillText('+' + fmt(maxAbs), 4, 14); g.fillText('-' + fmt(maxAbs), 4, Hc - 4);
}

function tabLogros() {
  const got = Object.keys(S.ach).length, ri = rankIdx(S.totalSales);
  return `<h3>${tr('Logros')} (${got}/${ACH.length})</h3>
    <div class="ach">${ACH.map(a => (S.ach[a.id]
      ? `<div class="got"><b>${tr(a.n)}</b><br><span class="muted">${tr(a.d)}</span><br><span class="gold">${tr('Día {d}', { d: S.ach[a.id] })}</span></div>`
      : `<div class="no"><b>${tr(a.n)}</b><br><span class="muted">${tr(a.d)}</span></div>`)).join('')}</div>
    <h3>${tr('Rangos')}</h3>
    ${RANKS.map(([v, n], i) => `<p class="${i <= ri ? 'gold' : 'muted'}">${i <= ri ? '' : '·'} ${tr(n)} <span class="muted">(${tr('{p} facturados', { p: fmt(v) })})</span></p>`).join('')}`;
}
