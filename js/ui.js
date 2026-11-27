'use strict';
/* =========================================================
   Interfaz: panel, pantallas, modal, pistas, avisos y HUD
   ========================================================= */

const panel = $('panel'), modalEl = $('modal'), hintEl = $('hint'), toastBox = $('toast');
let modalPrevPaused = false, hintOpen = false, hintPrevPaused = false, panelKey = '';

function btn(a, v, label, dis = false, cls = '', title = '') {
  return `<button data-a="${a}" data-v="${v}" class="${cls}"${dis ? ' disabled' : ''}${title ? ` title="${title}"` : ''}>${label}</button>`;
}
function stars(rep) { const f = clamp(Math.round(rep), 0, 5); return '★'.repeat(f) + '☆'.repeat(5 - f); }
function toast(msg) {
  const d = document.createElement('div');
  d.textContent = msg;
  toastBox.appendChild(d);
  setTimeout(() => d.remove(), 3200);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
}
function hidePanel() { panel.classList.add('hidden'); panel.innerHTML = ''; panelKey = ''; }

function renderPanel() {
  if (phase === 'day' && !overlay) { hidePanel(); updateHud(); return; }
  let h = '';
  if (overlay === 'options' || phase === 'options') h = screenOptions();
  else if (overlay === 'urgent') h = tabInsumos(true);
  else if (phase === 'title') h = screenTitle();
  else if (phase === 'help') h = screenHelp();
  else if (phase === 'morning') h = screenMorning();
  else if (phase === 'report') h = screenReport();
  else if (phase === 'win') h = screenWin();
  else if (phase === 'over') h = screenOver();
  const key = phase + '|' + tab + '|' + overlay;
  const scroll = panel.scrollTop;
  panel.innerHTML = h;
  panel.classList.remove('hidden');
  panel.scrollTop = key === panelKey ? scroll : 0;   // no saltar arriba al comprar
  panelKey = key;
  if (phase === 'morning' && tab === 'stats' && !overlay) drawChart();
  updateHud();
}

// ---------- Pantallas ----------
function screenTitle() {
  const s = loadSave();
  return `<h1>🍕 PIZZERÍA PIXEL 🍕</h1>
    <p class="center muted">Heredaste un localcito con un horno viejo y $300.<br>Convertilo en la mejor pizzería de la ciudad.</p>
    <div class="menu-btns">
      ${s ? btn('continue', '', `▶ Continuar (día ${s.day} · ${fmt(s.cash)})`, false, 'big') : ''}
      ${btn('new', '', '★ Nueva partida', false, s ? '' : 'big')}
      ${btn('help', '', '? Cómo jugar')}
      ${btn('options', '', '⚙ Opciones')}
    </div>
    <p class="center muted" style="margin-top:18px">Meta: juntar <span class="gold">${fmt(GOAL_CASH)}</span> con <span class="gold">${GOAL_REP}★</span> de reputación.</p>`;
}

function screenHelp() {
  return `<h2>Cómo jugar</h2>
    <p>🌅 <b>Mañana:</b> comprás insumos, ponés precios, aprendés recetas, mejorás el local, armás tu equipo, elegís publicidad y manejás el banco. Mirá el clima, la pizza de moda y las noticias.</p>
    <p>🍕 <b>Jornada (11:00 a 23:00):</b> los clientes hacen fila, piden y pagan. Los cocineros arman la pizza y la llevan al horno (cada horno cocina 2 a la vez). Después comen en una mesa o se la llevan.</p>
    <p>👆 <b>Durante el día podés:</b></p>
    <ul>
      <li>Tocar a un cliente impaciente para regalarle <b>fainá</b> (gasta 1 de masa, hay que esperar entre una y otra).</li>
      <li>Tocar una <b>mesa sucia</b> para limpiarla (o contratar mozos que lo hagan solos).</li>
      <li>Tocar a un <b>cocinero cansado</b> para mandarlo a descansar. Cansado trabaja más lento.</li>
      <li>Usar <b>🔥 ¡A full!</b> para acelerar la cocina en la hora pico (cansa al equipo).</li>
      <li>Tomar <b>decisiones</b> cuando pasa algo: pedidos grandes, hornos rotos, cortes de luz, inspecciones...</li>
    </ul>
    <p>📦 <b>Insumos:</b> se vencen (cada uno dura distinto) y la heladera tiene lugar limitado. Se usa primero lo más viejo.</p>
    <p>⭐ <b>Reputación:</b> sube con atención rápida, precios justos, local limpio y lindo, hornos a leña. Más reputación = más clientes que aceptan precios más altos. Ojo con la pizzería rival.</p>
    <p>💸 Al cierre pagás sueldos, alquiler y cuotas. <span class="bad">3 días seguidos en rojo = quiebra.</span> El banco presta plata (con interés).</p>
    <p>🏆 Meta: ${fmt(GOAL_CASH)} y ${GOAL_REP}★. Después: sucursales, logros y rangos.</p>
    <p>⌨️ Espacio = pausa · 1/2/3 = velocidad · T = ¡A full! · 💾 Se guarda solo, incluso a mitad del día.</p>
    <div class="menu-btns">${btn('back', '', '← Volver')}</div>`;
}

function screenOptions() {
  const inGame = gameActive && !!S;
  return `<h2>⚙ Opciones</h2>
    <div class="row"><div class="grow">🎵 Volumen de la música</div><input type="range" min="0" max="100" value="${Math.round(CFG.music * 100)}" data-cfg="music" aria-label="Volumen de la música"></div>
    <div class="row"><div class="grow">🔊 Volumen de los efectos</div><input type="range" min="0" max="100" value="${Math.round(CFG.sfx * 100)}" data-cfg="sfx" aria-label="Volumen de los efectos"></div>
    <div class="row"><label class="grow"><input type="checkbox" data-cfg="tutorial"${CFG.tutorial ? ' checked' : ''}> Mostrar las pistas del tutorial</label>
      ${inGame ? btn('resetHints', '', 'Volver a ver las pistas') : ''}</div>
    <h3>Partida</h3>
    <div class="row"><div class="grow">Guardá tu partida en un archivo o cargá una guardada.</div>
      <div class="btns">${btn('export', '', '💾 Exportar', !inGame)}${btn('import', '', '📂 Importar')}</div></div>
    ${inGame ? `<div class="row"><div class="grow">Abandonar esta partida y borrar el guardado.</div>${btn('wipe', '', '🗑 Borrar partida', false, 'danger')}</div>` : ''}
    <div class="menu-btns">${btn('optBack', '', '← Volver', false, 'big')}</div>`;
}

function tipFor(L) {
  if (L.lostStock > 2) return '💡 Te quedaste sin insumos. Comprá más a la mañana (y mirá cuánto usaste ayer).';
  if (L.lostMenu > 2) return '💡 A algunos no les gustó nada del menú. Mirá las caritas en 🍕 Menú y sumá recetas para ese público.';
  if (L.lostWait > 3) return '💡 Mucha espera: contratá cocineros, comprá otro horno o usá la fainá y el 🔥.';
  if (L.delivLost > 2) return '💡 Se cancelaron deliveries: necesitás más motos o más velocidad en la cocina.';
  if (L.lostPrice > 4) return '💡 Muchos dijeron "¡caro!". Bajá precios o subí la reputación.';
  if (L.lostFull > 2) return '💡 La fila se llenó: necesitás más capacidad de cocina.';
  if (dirtyTables() > 0 && !S.waiters) return '💡 Quedaron mesas sucias. Un mozo las limpia solo.';
  if (L.lostPrice === 0 && L.served > 10) return '💡 Nadie se quejó del precio... ¿podés cobrar un poco más?';
  return '';
}

function screenReport() {
  const L = lastReport;
  const row = (label, val, cls = '') => `<tr><td>${label}</td><td class="${cls}">${val}</td></tr>`;
  const neg = v => (v ? '-' + fmt(v) : fmt(0));
  const spoiled = Object.entries(S.spoiled || {}).map(([k, q]) => `${q} de ${ING[k].n}`).join(', ');
  const tip = tipFor(L);
  return `<h2>📋 Cierre del día ${L.day}</h2>
    <table class="rep">
      ${row('Clientes atendidos en el local', L.served, 'good')}
      ${S.delivery ? row('Deliveries entregados', L.deliv, 'good') : ''}
      ${row('Se fueron por la espera', L.lostWait, L.lostWait ? 'bad' : '')}
      ${row('Les pareció caro', L.lostPrice, L.lostPrice ? 'bad' : '')}
      ${row('Sin insumos', L.lostStock, L.lostStock ? 'bad' : '')}
      ${row('No les gustó el menú', L.lostMenu || 0, L.lostMenu ? 'bad' : '')}
      ${row('No entraron (fila llena)', L.lostFull, L.lostFull ? 'bad' : '')}
      ${L.lostClosed ? row('Se quedaron sin atender al cerrar', L.lostClosed, 'bad') : ''}
      ${S.delivery ? row('Deliveries perdidos', L.delivLost, L.delivLost ? 'bad' : '') : ''}
      ${row('Ventas (descontando devoluciones)', fmt(L.revenue), 'good')}
      ${row('Propinas', fmt(L.tips), 'good')}
      ${L.drinks ? row('Bebidas', fmt(L.drinks), 'good') : ''}
      ${L.bulkPay ? row('Pedido grande', fmt(L.bulkPay), 'good') : ''}
      ${L.branches ? row('Sucursales', fmt(L.branches), 'good') : ''}
      ${row('Insumos comprados', neg(L.bought), 'bad')}
      ${row('Publicidad', neg(L.mkt), L.mkt ? 'bad' : '')}
      ${L.extraCost ? row('Imprevistos', neg(L.extraCost), 'bad') : ''}
      ${row('Sueldos', neg(L.wages), L.wages ? 'bad' : '')}
      ${row('Alquiler y servicios', neg(L.rent), 'bad')}
      ${L.loanPay ? row('Cuota del préstamo', neg(L.loanPay), 'bad') : ''}
      ${row('<b>Resultado del día</b>', `<b>${fmt(L.net)}</b>`, L.net >= 0 ? 'good' : 'bad')}
      ${row('Caja', fmt(L.cash), 'gold')}
      ${row('Reputación', `${stars(L.rep)} (${L.rep.toFixed(2)})`, 'gold')}
    </table>
    ${L.events.length ? `<p>📰 Hoy pasó: ${L.events.join(' · ')}</p>` : ''}
    ${L.fainas ? `<p class="muted">🫓 Regalaste ${L.fainas} porción(es) de fainá.</p>` : ''}
    ${spoiled ? `<p class="bad">🗑 Esta noche se venció: ${spoiled}.</p>` : ''}
    <p>🔮 Pronóstico para mañana: <b>${curWeather().n}</b> <span class="muted">— ${curWeather().d}</span></p>
    ${S.debtDays > 0 ? `<p class="bad">⚠ Estás en rojo (${S.debtDays}/3 días). Si llegás a 3, quebrás. El banco te puede prestar.</p>` : ''}
    ${tip ? `<p class="muted">${tip}</p>` : ''}
    <div class="menu-btns">${btn('next', '', '🌅 Siguiente día', false, 'big')}</div>`;
}

function screenWin() {
  return `<h1>🏆 ¡LO LOGRASTE! 🏆</h1>
    <p class="center">Tu pizzería es la más famosa de la ciudad: ${fmt(S.cash)} en caja y ${stars(S.rep)}.</p>
    <p class="center muted">Llegaste en ${S.day - 1} días y vendiste ${S.sold} pizzas.</p>
    <p class="center">Ahora podés abrir <b>sucursales</b> desde el banco, completar los logros y llegar al último rango.</p>
    <div class="menu-btns">${btn('winok', '', 'Seguir jugando', false, 'big')}</div>`;
}

function screenOver() {
  return `<h1>💀 QUIEBRA 💀</h1>
    <p class="center">Tres días seguidos en rojo. El banco se quedó con el horno.</p>
    <p class="center muted">Duraste ${S.day} días, vendiste ${S.sold} pizzas y facturaste ${fmt(S.totalSales)}.</p>
    <p class="center muted">Logros conseguidos: ${Object.keys(S.ach).length}/${ACH.length}</p>
    <div class="menu-btns">${btn('new', '', '↻ Intentar de nuevo', false, 'big')}${btn('title', '', 'Menú principal')}</div>`;
}

// ---------- Modal propio (reemplaza confirm/alert) ----------
function openModal(m) {
  if (!modal) modalPrevPaused = paused;
  modal = m;
  paused = true;
  renderModal();
}
function renderModal() {
  if (!modal) { modalEl.classList.add('hidden'); modalEl.innerHTML = ''; return; }
  modalEl.innerHTML = `<div class="mbox" role="dialog" aria-modal="true"><h2>${modal.title}</h2><div>${modal.html}</div>
    <div class="mbtns">${modal.buttons.map((b, i) => `<button data-m="${i}" class="${b.cls || ''}"${b.dis ? ' disabled' : ''}>${b.label}</button>`).join('')}</div></div>`;
  modalEl.classList.remove('hidden');
  const first = modalEl.querySelector('button:not([disabled])');
  if (first) first.focus();
}
modalEl.addEventListener('click', e => {
  const b = e.target.closest('[data-m]');
  if (!b || b.disabled || !modal) return;
  const fn = modal.buttons[Number(b.dataset.m)].fn;
  modal = null;
  paused = modalPrevPaused;
  renderModal();
  ac();
  if (fn) fn();
  if (phase !== 'day' || overlay) renderPanel();
});

// ---------- Pistas del tutorial ----------
function showHint(text) {
  hintEl.querySelector('span').textContent = text;
  hintEl.classList.remove('hidden');
  if (!hintOpen) { hintOpen = true; hintPrevPaused = paused; }
  if (phase === 'day') paused = true;
}
function closeHint() {
  hintEl.classList.add('hidden');
  if (!hintOpen) return;
  hintOpen = false;
  if (phase === 'day' && !modal) paused = hintPrevPaused;
}

// ---------- HUD ----------
function updateHud() {
  if (!S) return;
  const day = phase === 'day' && !!R;
  const show = gameActive && phase !== 'title' && phase !== 'help';
  $('hDay').textContent = show ? 'Día ' + S.day : 'Pizzería Pixel';
  $('hClock').textContent = !show ? '' : day ? (R.closing ? '23:00 🔒' : clockStr(R.t)) : '🌅 Mañana';
  $('hWeather').textContent = show ? curWeather().n.split(' ')[0] : '';
  $('hWeather').title = show ? curWeather().n : '';
  $('hCash').textContent = show ? fmt(S.cash) : '';
  $('hCash').classList.toggle('neg', S.cash < 0);
  $('hRep').textContent = show ? stars(S.rep) : '';
  $('hRep').title = 'Reputación ' + S.rep.toFixed(2);
  $('hRank').textContent = show ? rankOf(S.totalSales) : '';
  const bP = $('bPause');
  bP.textContent = day && paused ? '▶' : 'II';
  bP.disabled = !day || !!modal || !!overlay;
  const bT = $('bTurbo');
  bT.disabled = !day || R.turboCd > 0 || paused;
  bT.textContent = day && R.turboCd > 0 ? '🔥' + Math.ceil(R.turboCd) : '🔥';
  $('bUrgent').disabled = !day || !!modal;
  $('bMute').textContent = CFG.muted ? '🔇' : '🔊';
  $('bMusic').classList.toggle('off', !CFG.musicOn);

  const parts = [];
  if (show) {
    parts.push(`<span title="Lugar ocupado en la heladera">🧊 ${totalStock()}/${capacity()}</span>`);
    for (const k of neededIngs()) {
      const q = stockQty(k), dl = daysLeft(k);
      parts.push(`<span class="${q < 5 ? 'low' : ''}"${dl === 0 ? ' title="Hay unidades que se vencen esta noche"' : ''}>${ING[k].n} ${q}${dl === 0 ? '⏳' : ''}</span>`);
    }
    if (day) {
      parts.push(`<span class="muted">Fila ${R.queue.length}/${QUEUE_MAX}</span>`);
      parts.push(`<span class="${R.faina > 0 ? 'muted' : 'good'}">🫓 ${R.faina > 0 ? Math.ceil(R.faina) + 's' : 'lista'}</span>`);
      if (S.delivery) parts.push(`<span>🛵 ${R.delivOrders.length} en espera</span>`);
      if (R.bulk && !R.bulk.over) parts.push(`<span class="gold">🎂 ${R.bulk.done}/${R.bulk.n} antes de las ${clockStr(R.bulk.due)}</span>`);
    }
  } else parts.push('<span class="muted">Pizzería Pixel — un tycoon de pizzas en pixel art</span>');
  $('stock').innerHTML = parts.join('');
}
