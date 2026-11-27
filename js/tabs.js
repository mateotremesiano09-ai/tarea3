'use strict';
/* =========================================================
   Pestañas de la mañana (gestión)
   ========================================================= */

const TABS = [
  ['hoy', '🌅 Hoy'], ['ins', '📦 Insumos'], ['menu', '🍕 Menú'], ['local', '🔧 Local'], ['equipo', '👨‍🍳 Equipo'],
  ['pub', '📣 Publicidad'], ['banco', '🏦 Banco'], ['stats', '📊 Números'], ['logros', '🏆 Logros'],
];

function screenMorning() {
  const body = {
    hoy: tabHoy, ins: () => tabInsumos(false), menu: tabMenu, local: tabLocal, equipo: tabEquipo,
    pub: tabPub, banco: tabBanco, stats: tabStats, logros: tabLogros,
  }[tab] || tabHoy;
  return `<div class="mhead"><b>Día ${S.day}</b> · <span class="gold">${fmt(S.cash)}</span> · ${curWeather().n} · <span class="gold">${stars(S.rep)}</span></div>
    <div class="tabs">${TABS.map(([k, n]) => btn('tab', k, n, false, k === tab ? 'on' : '')).join('')}</div>
    ${body()}
    <div class="footer-btn">${btn('open', '', '🍕 ¡Abrir la pizzería!', false, 'big')}</div>`;
}

const bars = (v, lo, hi) => { const n = clamp(Math.round((v - lo) / (hi - lo) * 4) + 1, 1, 5); return '▮'.repeat(n) + '▯'.repeat(5 - n); };
function upRow(title, desc, action, label, cost, done, extraDis = false) {
  return `<div class="row"><div class="grow"><b>${title}</b><br><span class="muted">${desc}</span></div>
    <div class="btns">${done ? '<span class="good">✔ Listo</span>' : btn(action, '', `${label} ${fmt(cost)}`, S.cash < cost || extraDis)}</div></div>`;
}

function tabHoy() {
  const ev = curEvent(), w = curWeather(), nw = weatherById(S.nextWeather);
  const pc = clamp(S.cash / GOAL_CASH, 0, 1) * 100, pr = clamp(S.rep / GOAL_REP, 0, 1) * 100;
  const spoiled = Object.entries(S.spoiled || {}).map(([k, q]) => `${q} de ${ING[k].n}`).join(', ');
  let rival = '';
  if (S.rival) {
    const diff = S.rep - S.rival.rep;
    rival = `<div class="card">🍕 <b>${S.rival.name}</b> (la competencia): <span class="gold">${stars(S.rival.rep)}</span> ${S.rival.rep.toFixed(1)} —
      ${diff >= 0.3 ? '<span class="good">le ganás: te viene más gente</span>' : diff <= -0.3 ? '<span class="bad">te está sacando clientes</span>' : 'están parejos'}</div>`;
  }
  return `<h2>${rankOf(S.totalSales)}</h2>
    <div class="card"><b>${w.n}</b> <span class="muted">— ${w.d}</span><br><span class="muted">🔮 Mañana: ${nw.n}</span></div>
    ${ev ? `<div class="card"><b>📰 ${ev.n}</b><br><span class="muted">${ev.d}</span></div>` : '<div class="card muted">📰 Sin noticias importantes hoy.</div>'}
    ${S.trend ? `<div class="card">🔥 <b>De moda hoy:</b> ${PZ[S.trend].n}. La piden mucho más y pagan hasta un 15% más.</div>` : ''}
    ${rival}
    ${spoiled ? `<div class="card"><span class="bad">🗑 Anoche se venció: ${spoiled}.</span></div>` : ''}
    <h3>Meta</h3>
    <p>Caja ${fmt(S.cash)} / ${fmt(GOAL_CASH)}</p><div class="bar"><div style="width:${pc}%"></div></div>
    <p>Reputación ${S.rep.toFixed(2)} / ${GOAL_REP}★</p><div class="bar"><div style="width:${pr}%"></div></div>
    <h3>Hoy</h3>
    <p>Gastos fijos al cierre: <span class="bad">${fmt(fixedCosts())}</span>
      <span class="muted">(sueldos ${fmt(wagesTotal())} · alquiler ${fmt(rentCost())}${S.loan ? ' · cuota ' + fmt(S.loan.pay) : ''})</span>
      ${S.branches ? ` · sucursales <span class="good">+${fmt(branchIncome())}</span>` : ''}</p>
    <p>Te alcanza el stock para: ${S.unlocked.map(id => { const n = maxPizzas(id); return `${PZ[id].n} <span class="${n < 10 ? 'bad' : 'good'}">${n}</span>`; }).join(' · ')}</p>
    ${S.debtDays > 0 ? `<p class="bad">⚠ Llevás ${S.debtDays} día(s) en rojo. Si llegás a 3, quebrás.</p>` : ''}`;
}

function tabInsumos(urgent) {
  const mult = urgent ? 1.5 : 1, need = neededIngs(), used = totalStock(), cap = capacity(), space = spaceLeft();
  let h = urgent
    ? '<h2>📦 Delivery urgente</h2><p class="muted">El juego está en pausa. El pedido urgente cobra +50%.</p>'
    : '<p class="muted">Los precios cambian cada día. Se usa primero lo más viejo y lo vencido se tira a la noche.</p>';
  h += `<p>🧊 ${FRIDGE[S.fridge].n}: <b>${used}/${cap}</b> lugares</p>
    <div class="bar"><div style="width:${used / cap * 100}%;background:${used / cap > 0.9 ? '#e74c3c' : '#74b9ff'}"></div></div>`;
  if (!urgent) {
    const plan = restockPlan();
    h += `<div class="row"><div class="grow">🔁 <b>Reponer según la demanda de los últimos días</b><br><span class="muted">${plan.n ? `${plan.n} unidades por ~${fmt(plan.cost)}` : 'No hace falta (o no hay datos de ayer)'}</span></div>
      ${btn('restock', '', 'Reponer', !plan.n)}</div>`;
  }
  for (const k in ING) {
    const q = stockQty(k);
    if (!need.has(k) && !q) { h += `<div class="row dim"><div class="grow">${ING[k].n} <span class="muted">— ninguna receta tuya lo usa todavía</span></div></div>`; continue; }
    const p = packPrice(k, mult), dl = daysLeft(k), m = S.market[k];
    const trend = m > 1.1 ? '<span class="bad">▲ caro</span>' : m < 0.92 ? '<span class="good">▼ barato</span>' : '';
    const exp = dl === null ? '' : dl === 0 ? ' · <span class="bad">una parte se vence esta noche</span>' : ` · lo más viejo vence en ${dl} día(s)`;
    const usedY = (S.lastUse[k] ? ` · ayer usaste ${S.lastUse[k]}` : '') + (S.lastMiss[k] ? ` <span class="bad">(faltaron ${S.lastMiss[k]})</span>` : '');
    h += `<div class="row"><div class="grow">${ING[k].n}: <b class="${need.has(k) && q < 10 ? 'bad' : ''}">${q}</b>
      <span class="muted">(dura ${shelfLife(k)} día(s)${exp}${usedY})</span><br><span class="muted">${fmt(p)} cada 10</span> ${trend}</div>
      <div class="btns">${btn('ing', k + ':10', '+10', S.cash < p || space < 10)}${btn('ing', k + ':50', `+50 (${fmt(p * 5)})`, S.cash < p * 5 || space < 50)}</div></div>`;
  }
  if (urgent) h += `<div class="footer-btn">${btn('urgentClose', '', '▶ Volver a la cocina', false, 'big')}</div>`;
  return h;
}

function tabMenu() {
  let h = '<p class="muted">Precio alto = más ganancia, pero más gente dice "¡caro!". Con más reputación aceptan pagar más. La pizza de moda se vende más.</p>';
  for (const p of PIZZAS) {
    const ings = Object.entries(p.ing).map(([k, q]) => (q > 1 ? q + ' ' : '') + ING[k].n).join(', ');
    if (S.unlocked.includes(p.id)) {
      const c = ingCost(p.id), pr = S.prices[p.id];
      h += `<div class="row"><div class="grow"><b>${p.n}</b>${S.trend === p.id ? ' <span class="pill gold">🔥 de moda</span>' : ''} <span class="muted">(${ings})</span><br>
        <span class="muted">Sugerido ${fmt(p.base)} · costo ~${fmt(c)} · horno ${p.time}s · ganancia</span> <span class="${pr - c > 0 ? 'good' : 'bad'}">${fmt(pr - c)}</span></div>
        <div class="btns">${btn('price', p.id + ':-1', '−', pr <= 1, '', 'Bajar precio')}<span class="gold price">${fmt(pr)}</span>${btn('price', p.id + ':1', '+', pr >= p.base * 3, '', 'Subir precio')}</div></div>`;
    } else {
      h += `<div class="row"><div class="grow"><b>🔒 ${p.n}</b><br><span class="muted">Sugerido ${fmt(p.base)} · usa ${ings}</span></div>
        <div class="btns">${btn('unlock', p.id, 'Aprender receta ' + fmt(p.unlock), S.cash < p.unlock)}</div></div>`;
    }
  }
  return h;
}

function tabLocal() {
  let h = upRow(`Hornos (${S.ovens}/4)`, 'Cada horno cocina 2 pizzas a la vez. +$15 de alquiler por día.', 'oven', 'Comprar', OVEN_COST[S.ovens] || 0, S.ovens >= 4);
  h += upRow('Hornos a leña', 'Cocinan 35% más rápido, la pizza sale más rica y no les afectan los cortes de luz.', 'wood', 'Instalar', WOOD_COST, S.wood);
  h += upRow(`Mesas (${S.tables}/${MAX_TABLES})`, '+2 mesas (4 sillas). Los que se sientan dejan propina y atraen gente. +$10 de alquiler.', 'tables', 'Comprar', TABLE_COST, S.tables >= MAX_TABLES);
  h += upRow(`Decoración (nivel ${S.decor}/3)`, S.decor < 3 ? DECOR[S.decor].n + ': más clientes, más paciencia y más satisfacción. +$15 de alquiler.' : 'El local está hermoso.', 'decor', 'Mejorar', S.decor < 3 ? DECOR[S.decor].cost : 0, S.decor >= 3);
  const nf = FRIDGE[S.fridge + 1];
  h += upRow(`Heladera: ${FRIDGE[S.fridge].n} (${capacity()} lugares)`, nf ? `${nf.n}: ${nf.cap} lugares${nf.life ? ` y los insumos duran ${nf.life} días más` : ''}. +$10 de alquiler.` : 'La mejor cámara de frío del barrio.', 'fridge', 'Mejorar', nf ? nf.cost : 0, !nf);
  h += upRow('Capacitación de cocineros', 'Arman cada pizza en 2s en vez de 3s.', 'train', 'Pagar curso', TRAIN_COST, S.trained);
  h += upRow('Servicio de delivery', 'Entran pedidos por teléfono (+$3 de envío). Con lluvia o frío explotan. Incluye 1 moto y su repartidor.', 'delivery', 'Activar', DELIVERY_COST, S.delivery);
  if (S.delivery) h += upRow(`Motos (${S.motos}/${MAX_MOTOS})`, `Otra moto con repartidor (${fmt(MOTO_WAGE)}/día).`, 'moto', 'Comprar', MOTO_COST, S.motos >= MAX_MOTOS);
  return h;
}

function tabEquipo() {
  let h = `<h3>👨‍🍳 Cocineros (${S.staff.length}/${MAX_COOKS})</h3>`;
  S.staff.forEach((c, i) => {
    const lvl = cookLevel(c);
    h += `<div class="row"><div class="grow"><b>${c.name}</b>${c.owner ? ' <span class="pill">dueño</span>' : ''}${lvl ? ` <span class="pill gold">nivel ${lvl}</span>` : ''}<br>
      <span class="muted">Velocidad ${bars(c.speed, 0.8, 1.3)} · Aguante ${bars(c.stamina, 0.8, 1.4)} · ${c.made} pizzas · ${c.wage ? fmt(c.wage) + '/día' : 'no cobra sueldo'}</span></div>
      ${c.owner ? '' : btn('fire', i, 'Despedir', false, 'danger')}</div>`;
  });
  h += '<h3>🧑‍🍳 Candidatos de hoy</h3>';
  if (!S.candidates.length) h += '<p class="muted">No quedan candidatos. Mañana vienen otros.</p>';
  S.candidates.forEach((c, i) => {
    h += `<div class="row"><div class="grow"><b>${c.name}</b><br><span class="muted">Velocidad ${bars(c.speed, 0.8, 1.3)} · Aguante ${bars(c.stamina, 0.8, 1.4)} · pide ${fmt(c.wage)}/día</span></div>
      ${btn('hire', i, 'Contratar', S.staff.length >= MAX_COOKS)}</div>`;
  });
  h += '<p class="muted">Suben de nivel con la experiencia (+5% de velocidad por nivel). Cansados trabajan más lento: durante el día tocalos para que descansen.</p>';
  h += `<h3>🤵 Mozos (${S.waiters}/${MAX_WAITERS})</h3>
    <div class="row"><div class="grow">Limpian las mesas solos. Sueldo ${fmt(WAITER_WAGE)}/día cada uno.</div>
    <div class="btns">${btn('fireW', '', '− Despedir', S.waiters <= 0)}${btn('hireW', '', '+ Contratar', S.waiters >= MAX_WAITERS)}</div></div>`;
  if (S.delivery) h += `<p class="muted">🛵 Repartidores: ${S.motos} (uno por moto, ${fmt(MOTO_WAGE)}/día cada uno).</p>`;
  return h;
}

function tabPub() {
  let h = '<p class="muted">La publicidad dura solo el día de hoy y se cobra al abrir.</p>';
  for (const m of MARKETING) {
    h += `<div class="row"><div class="grow">${m.n} ${m.cost ? `<span class="muted">(${fmt(m.cost)}, +${Math.round((m.mult - 1) * 100)}% clientes y pedidos)</span>` : ''}</div>
      <div class="btns">${btn('mkt', m.id, S.marketing === m.id ? '✔ Elegido' : 'Elegir', false, S.marketing === m.id ? 'on' : '')}</div></div>`;
  }
  if (S.rival) h += `<p class="muted">🍕 ${S.rival.name} mejora con el tiempo. Si tu reputación es más alta que la suya, te llevás sus clientes.</p>`;
  return h;
}

function tabBanco() {
  let h = '<h3>🏦 Préstamos</h3>';
  if (S.loan) {
    const rest = S.loan.pay * S.loan.left;
    h += `<div class="card">Préstamo de ${fmt(S.loan.amount)}: te quedan <b>${S.loan.left}</b> cuotas de ${fmt(S.loan.pay)} (se cobran al cierre).<br><br>
      ${btn('payLoan', '', 'Cancelarlo todo ahora ' + fmt(rest), S.cash < rest)}</div>`;
  } else {
    h += '<p class="muted">Plata ahora, a pagar en cuotas diarias. Sirve para invertir o para no quebrar.</p>';
    LOANS.forEach((a, i) => {
      const pay = Math.round(a * (1 + LOAN_RATE) / LOAN_DAYS);
      h += `<div class="row"><div class="grow">Pedir <b>${fmt(a)}</b><br><span class="muted">${LOAN_DAYS} cuotas de ${fmt(pay)} (devolvés ${fmt(pay * LOAN_DAYS)})</span></div>${btn('loan', i, 'Pedir')}</div>`;
    });
  }
  h += `<h3>🏪 Sucursales (${S.branches}/${MAX_BRANCHES})</h3>
    <p class="muted">Cada sucursal deja una ganancia diaria según tu reputación (hoy: ${fmt(Math.round(80 + 50 * S.rep))} por sucursal). Necesitás ${BRANCH_REP}★ para abrir una.</p>`;
  if (S.branches < MAX_BRANCHES) {
    const cost = BRANCH_COST[S.branches];
    h += `<div class="row"><div class="grow">Abrir la sucursal número ${S.branches + 1}${S.rep < BRANCH_REP ? ' <span class="bad">(te falta reputación)</span>' : ''}</div>
      ${btn('branch', '', 'Abrir ' + fmt(cost), S.cash < cost || S.rep < BRANCH_REP)}</div>`;
  } else h += '<div class="card good">¡Tenés todas las sucursales! Sos un imperio de la pizza.</div>';
  return h;
}

function tabStats() {
  const hs = S.history, last = hs.slice(-7).reverse(), tot = hs.reduce((a, x) => a + x.net, 0);
  return `<h3>📊 Últimos ${Math.min(30, hs.length)} días</h3>
    ${hs.length ? '<canvas id="chart" width="640" height="200"></canvas><p class="muted"><span class="good">■</span> ganancia · <span class="bad">■</span> pérdida · <span class="gold">━</span> reputación</p>' : '<p class="muted">Todavía no cerraste ningún día.</p>'}
    <table class="rep">
      <tr><td>Pizzas vendidas</td><td>${S.sold}</td></tr>
      <tr><td>Facturación total</td><td>${fmt(S.totalSales)}</td></tr>
      <tr><td>Deliveries</td><td>${S.delivered}</td></tr>
      <tr><td>Mesas limpiadas a mano</td><td>${S.cleaned}</td></tr>
      <tr><td>Resultado de los últimos ${hs.length} días</td><td class="${tot >= 0 ? 'good' : 'bad'}">${fmt(tot)}</td></tr>
    </table>
    ${last.length ? `<h3>Día por día</h3><table class="rep"><tr><td><b>Día</b></td><td><b>Atendidos · perdidos · resultado</b></td></tr>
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
  g.fillStyle = '#b9a5b8'; g.font = 'bold 12px monospace';
  g.fillText('+' + fmt(maxAbs), 4, 14); g.fillText('-' + fmt(maxAbs), 4, Hc - 4);
}

function tabLogros() {
  const got = Object.keys(S.ach).length, ri = rankIdx(S.totalSales);
  return `<h3>🏆 Logros (${got}/${ACH.length})</h3>
    <div class="ach">${ACH.map(a => (S.ach[a.id]
      ? `<div class="got"><b>🏆 ${a.n}</b><br><span class="muted">${a.d}</span><br><span class="gold">Día ${S.ach[a.id]}</span></div>`
      : `<div class="no"><b>🔒 ${a.n}</b><br><span class="muted">${a.d}</span></div>`)).join('')}</div>
    <h3>🎖️ Rangos</h3>
    ${RANKS.map(([v, n], i) => `<p class="${i <= ri ? 'gold' : 'muted'}">${i <= ri ? '✔' : '·'} ${n} <span class="muted">(${fmt(v)} facturados)</span></p>`).join('')}`;
}
