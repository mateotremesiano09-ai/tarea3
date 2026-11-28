'use strict';
/* =========================================================
   Interfaz: panel, pantallas, modal, pistas, avisos, HUD e idioma
   ========================================================= */

const panel = $('panel'), modalEl = $('modal'), hintEl = $('hint'), toastBox = $('toast');
let modalPrevPaused = false, hintOpen = false, hintPrevPaused = false, panelKey = '';

function btn(a, v, label, dis = false, cls = '', title = '') {
  return `<button data-a="${a}" data-v="${v}" class="${cls}"${dis ? ' disabled' : ''}${title ? ` title="${esc(title)}"` : ''}>${label}</button>`;
}
const stars = rep => starIcons(clamp(Math.round(rep), 0, 5));   // HTML con íconos
function toast(msg) {
  const d = document.createElement('div');
  d.textContent = msg;
  toastBox.appendChild(d);
  setTimeout(() => d.remove(), 3200);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
}
function hidePanel() { panel.classList.add('hidden'); panel.innerHTML = ''; panelKey = ''; }

// ---------- Idioma ----------
function setLang(l) {
  LANG = LANGS[l] || l === 'es' ? l : 'es';
  CFG.lang = LANG;
  saveCfg();
  document.documentElement.lang = LANG;
  applyStaticTexts();
  if (overlay === 'edit') renderEditBar();
  if (modal) renderModal();
  renderPanel();
}
// Textos fijos del HTML (botones del HUD, pistas)
function applyStaticTexts() {
  const set = (id, title, text) => { const el = $(id); el.title = tr(title); el.setAttribute('aria-label', tr(title)); if (text) el.textContent = tr(text); };
  set('bPause', 'Pausa (Espacio)');
  set('bTurbo', 'Turbo: acelera la cocina un rato (tecla T)');
  set('bUrgent', 'Pedido urgente de insumos (+50%)');
  set('bOpts', 'Opciones');
  set('bMusic', 'Música');
  set('bMute', 'Sonido');
  set('hintOk', 'Entendido', 'Entendido');
  set('hintSkip', 'Saltar tutorial', 'Saltar tutorial');
  document.querySelectorAll('.spd').forEach(b => { b.title = tr('Velocidad x{n} (tecla {n})', { n: b.dataset.spd }); });
  cv.setAttribute('aria-label', tr('Pizzería: tocá clientes, mesas y cocineros'));
  document.title = tr('Pizzería Pixel — Tycoon');
}
const langButtons = () => `<div class="center lang">${btn('lang', 'es', 'Español', false, LANG === 'es' ? 'on' : '')}${btn('lang', 'en', 'English', false, LANG === 'en' ? 'on' : '')}</div>`;

function renderPanel() {
  // la barra del editor solo vive mientras el editor está abierto (p. ej. al importar o empezar otra partida)
  if (overlay !== 'edit' && !$('editbar').classList.contains('hidden')) renderEditBar();
  if ((phase === 'day' && !overlay) || overlay === 'edit' || overlay === 'peek') { hidePanel(); updateHud(); return; }
  let h = '';
  if (overlay === 'options' || phase === 'options') h = screenOptions();
  else if (overlay === 'urgent') h = tabInsumos(true);
  else if (phase === 'title') h = screenTitle();
  else if (phase === 'help') h = screenHelp();
  else if (phase === 'modes' && typeof screenModes === 'function') h = screenModes();
  else if (phase === 'chapter' && typeof screenChapterEnd === 'function') h = screenChapterEnd();
  else if (phase === 'demoEnd' && typeof screenDemoEnd === 'function') h = screenDemoEnd();
  else if (phase === 'challengeEnd') h = screenChallengeEnd();
  else if (phase === 'morning') h = screenMorning();
  else if (phase === 'report') h = screenReport();
  else if (phase === 'win') h = screenWin();
  else if (phase === 'over') h = screenOver();
  const key = phase + '|' + tab + '|' + overlay;
  const scroll = panel.scrollTop;
  panel.innerHTML = h;
  panel.classList.remove('hidden');
  panel.classList.toggle('titlecard', phase === 'title' && !overlay);
  panel.classList.toggle('side', phase === 'morning' && !overlay);   // a la mañana se ve el salón al costado
  panel.scrollTop = key === panelKey ? scroll : 0;   // no saltar arriba al comprar
  panelKey = key;
  if (phase === 'morning' && tab === 'stats' && !overlay) drawChart();
  updateHud();
}

// Fundido rápido al cambiar de momento del día
function flash() {
  const f = $('fade');
  f.classList.remove('on');
  void f.offsetWidth;   // reinicia la animación
  f.classList.add('on');
}

// ---------- Pantallas ----------
function screenTitle() {
  const s = loadSave(), ch = DEMO ? null : loadSave(CHAL_KEY), chOk = ch && ch.challenge && ch.challenge.date === dateKey();
  const where = s ? (s.mode === 'campaign' && typeof chapterName === 'function' ? chapterName(s.chapter) + ' · ' : '') + tr('día {d}', { d: s.day }) + ' · ' + fmt(s.cash) : '';
  return `<div class="tcard"><img class="logo" src="${logoURL()}" alt="Pizzería Pixel">
    <p class="center gold">${tr('Construí y gestioná tu propia pizzería')}${DEMO ? ' · <b>DEMO</b>' : ''}</p>
    <p class="center muted">${tr('Empezás con un terreno vacío y un presupuesto. El resto depende de vos.')}</p>
    <div class="menu-btns">
      ${s ? btn('continue', '', `${tr('Continuar')} (${where})`, false, 'big') : ''}
      ${chOk ? btn('continue', 'chal', tr('Seguir el desafío del día (día {d})', { d: ch.day }), false, s ? '' : 'big') : ''}
      ${btn('new', '', tr('Nueva partida'), false, s || chOk ? '' : 'big')}
      ${btn('help', '', tr('Cómo jugar'))}
      ${btn('options', '', tr('Opciones'))}
    </div>
    ${langButtons()}
    <p class="center muted ver">v${VERSION}${ITCH_URL ? ` · <a href="${esc(ITCH_URL)}" target="_blank" rel="noopener">itch.io</a>` : ''}</p></div>`;
}

function screenHelp() {
  const li = s => `<li>${tr(s)}</li>`;
  return `<h2>${tr('Cómo jugar')}</h2>
    <p><b>${tr('Arranque')}:</b> ${tr('empezás con un terreno vacío y un presupuesto. Hacé la obra del local, instalá mostrador, horno y heladera, comprá insumos y abrí. Lo que ganes lo reinvertís para crecer.')}</p>
    <p><b>${tr('Mañana')}:</b> ${tr('comprás insumos, armás el menú (¡con recetas propias!), amueblás el salón, armás tu equipo, elegís publicidad y manejás el banco. Mirá el clima, el ingrediente de moda, las noticias y quién viene hoy.')}</p>
    <p><b>${tr('Jornada (11:00 a 23:00)')}:</b> ${tr('los clientes hacen fila, piden y pagan. Los cocineros arman la pizza y la llevan al horno (2 por horno). Después comen en una mesa o se la llevan.')}</p>
    <p><b>${tr('Cada cliente es distinto')}:</b> ${tr('oficinistas apurados al mediodía, familias a la noche, hinchas los días de partido, turistas que pagan bien. Cada tipo tiene sus gustos: fijate en la tira de colores de cada receta.')}</p>
    <p><b>${tr('Semana')}:</b> ${tr('el lunes es tranquilo y el viernes y el finde viene más gente (más familias y turistas). Prepará stock y equipo para el finde.')}</p>
    <p><b>${tr('Durante el día podés')}:</b></p>
    <ul>
      ${li('Tocar a un cliente impaciente para regalarle fainá (gasta 1 de masa, hay que esperar entre una y otra).')}
      ${li('Tocar una mesa sucia para limpiarla (o contratar mozos que lo hagan solos).')}
      ${li('Tocar a un cocinero cansado para mandarlo a descansar.')}
      ${li('Usar el turbo para acelerar la cocina en la hora pico (cansa al equipo).')}
      ${li('Decidir qué hacer cuando pasa algo: pedidos grandes, hornos rotos, cortes de luz, inspecciones...')}
    </ul>
    <p><b>${tr('Salón')}:</b> ${tr('en Local › Editar salón ubicás mesas y decoración. La decoración suma ambiente: más clientes, más paciencia y más propina.')}</p>
    <p><b>${tr('Insumos')}:</b> ${tr('se vencen y la heladera tiene lugar limitado. Se usa primero lo más viejo.')}</p>
    <p><b>${tr('Reputación')}:</b> ${tr('sube con atención rápida, precios justos, recetas que gusten, un local limpio y lindo. Ojo con Don Pepino, la pizzería rival.')}</p>
    <p>${tr('Al cierre pagás sueldos, servicios y cuotas.')} <span class="bad">${tr('3 días seguidos en rojo = quiebra.')}</span></p>
    <p>${tr('Espacio = pausa · 1/2/3 = velocidad · T = turbo · Se guarda solo, incluso a mitad del día.')}</p>
    <div class="menu-btns">${btn('back', '', tr('Volver'))}</div>`;
}

function screenOptions() {
  const inGame = gameActive && !!S;
  return `<h2>${tr('Opciones')}</h2>
    <div class="row"><div class="grow">${tr('Idioma')}</div>${langButtons()}</div>
    <div class="row"><div class="grow">${tr('Volumen de la música')}</div><input type="range" min="0" max="100" value="${Math.round(CFG.music * 100)}" data-cfg="music" aria-label="${esc(tr('Volumen de la música'))}"></div>
    <div class="row"><div class="grow">${tr('Volumen de los efectos')}</div><input type="range" min="0" max="100" value="${Math.round(CFG.sfx * 100)}" data-cfg="sfx" aria-label="${esc(tr('Volumen de los efectos'))}"></div>
    <div class="row"><label class="grow"><input type="checkbox" data-cfg="tutorial"${CFG.tutorial ? ' checked' : ''}> ${tr('Mostrar las pistas del tutorial')}</label>
      ${inGame ? btn('resetHints', '', tr('Volver a ver las pistas')) : ''}</div>
    <h3>${tr('Partida')}</h3>
    <div class="row"><div class="grow">${tr('Guardá tu partida en un archivo o cargá una guardada.')}</div>
      <div class="btns">${btn('export', '', tr('Exportar'), !inGame)}${btn('import', '', tr('Importar'))}</div></div>
    ${inGame ? `<div class="row"><div class="grow">${tr('Abandonar esta partida y borrar el guardado.')}</div>${btn('wipe', '', tr('Borrar partida'), false, 'danger')}</div>` : ''}
    <div class="row"><div class="grow">${tr('Pantalla completa')}</div>${document.fullscreenEnabled ? btn('fullscreen', '', document.fullscreenElement ? tr('Salir') : tr('Activar')) : `<span class="muted">${tr('Usá el botón de pantalla completa de la página.')}</span>`}</div>
    ${ITCH_URL ? `<div class="row"><div class="grow">${tr('¿Te gusta el juego? Dejá tu comentario o calificalo en itch.io.')}</div><a class="btnlink" href="${esc(ITCH_URL)}" target="_blank" rel="noopener">itch.io</a></div>` : ''}
    <p class="center muted ver">Pizzería Pixel v${VERSION}</p>
    <div class="menu-btns">${btn('optBack', '', tr('Volver'), false, 'big')}</div>`;
}

function tipFor(L) {
  if (L.lostStock > 2) {
    const need = Object.values(forecast().use).reduce((a, b) => a + b, 0);
    if (need > capacity() * 0.9 && FRIDGE[S.fridge + 1]) return tr('Te quedaste sin insumos porque la heladera no da para un día entero: mejorala en Local.');
    return tr('Te quedaste sin insumos. Comprá más a la mañana (y mirá cuánto usaste ayer).');
  }
  if (L.lostMenu > 2) return tr('A algunos no les gustó nada del menú. Revisá los gustos en Menú y sumá recetas para ese público.');
  if ((L.dirtyT || 0) > 30 && !S.waiters) return tr('Hubo mesas sucias mucho rato y eso baja la reputación: tocalas para limpiarlas o contratá un mozo.');
  if (L.lostWait > 3) return tr('Mucha espera: contratá cocineros, comprá otro horno o usá la fainá y el turbo.');
  if (L.delivLost > 2) return tr('Se cancelaron deliveries: necesitás más motos o más velocidad en la cocina.');
  if (L.lostPrice > 4) return tr('Muchos dijeron "¡caro!". Bajá precios o subí la reputación.');
  if (L.lostFull > 2) return S.registers < 2 && L.lostWait <= 3 && S.built.local
    ? tr('La fila se llenó pero la cocina daba abasto: la caja es el cuello de botella. Una segunda caja (Local) atiende el doble.')
    : tr('La fila se llenó: necesitás más capacidad de cocina.');
  if (dirtyTables() > 0 && !S.waiters) return tr('Quedaron mesas sucias. Un mozo las limpia solo.');
  if (L.lostPrice === 0 && L.served > 10) return tr('Nadie se quejó del precio... ¿podés cobrar un poco más?');
  return '';
}

// ▲/▼ cuánto cambió la reputación en el día
function repDelta(L) {
  if (L.rep0 == null) return '';
  const d = L.rep - L.rep0;
  if (Math.abs(d) < 0.005) return '';
  return ` <span class="${d > 0 ? 'good' : 'bad'}">${d > 0 ? '+' : '−'}${Math.abs(d).toFixed(2)}</span>`;
}
function screenReport() {
  const L = lastReport;
  const row = (label, val, cls = '') => `<tr><td>${tr(label)}</td><td class="${cls}">${val}</td></tr>`;
  const neg = v => (v ? '-' + fmt(v) : fmt(0));
  const spoiled = Object.entries(S.spoiled || {}).map(([k, q]) => `${q} ${tr('de')} ${tr(ING[k].n)}`).join(', ');
  const tip = tipFor(L);
  return `<h2>${tr('Cierre del día {d}', { d: L.day })}</h2>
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
      ${L.prize ? row('Premio del concurso', fmt(L.prize), 'good') : ''}
      ${row('Insumos comprados', neg(L.bought), 'bad')}
      ${row('Publicidad', neg(L.mkt), L.mkt ? 'bad' : '')}
      ${L.extraCost ? row('Imprevistos', neg(L.extraCost), 'bad') : ''}
      ${row('Sueldos', neg(L.wages), L.wages ? 'bad' : '')}
      ${row('Servicios e impuestos', neg(L.rent), 'bad')}
      ${L.loanPay ? row('Cuota del préstamo', neg(L.loanPay), 'bad') : ''}
      ${row('<b>Resultado del día</b>', `<b>${fmt(L.net)}</b>`, L.net >= 0 ? 'good' : 'bad')}
      ${row('Caja', fmt(L.cash), 'gold')}
      ${row('Reputación', `${stars(L.rep)} (${L.rep.toFixed(2)})${repDelta(L)}`, 'gold')}
    </table>
    ${L.events.length ? `<p>${tr('Hoy pasó')}: ${L.events.join(' · ')}</p>` : ''}
    ${L.contest ? `<p>${tr('Concurso de pizzas: puesto {p} con {pz} ({s} puntos).', { p: L.contest.place + 1, pz: esc(L.contest.pz), s: L.contest.you.toFixed(1) })}</p>` : ''}
    ${L.reviews && L.reviews.length ? `<h3>${tr('Reseñas del día')}</h3>${L.reviews.map(rv => `<p class="review">${starIcons(rv.stars)} <b>${esc(rv.who)}</b>: "${esc(tr(rv.key, rv.pz ? { pz: recName(getRecipe(rv.pz)) } : null))}"</p>`).join('')}` : ''}
    ${L.fainas ? `<p class="muted">${tr('Regalaste {n} porción(es) de fainá.', { n: L.fainas })}</p>` : ''}
    ${spoiled ? `<p class="bad">${tr('Esta noche se venció')}: ${spoiled}.</p>` : ''}
    ${L.campaign || ''}
    <p>${tr('Pronóstico para mañana')} (${tr(weekday(S.day).n)}): <b>${tr(curWeather().n)}</b> <span class="muted">— ${tr(curWeather().d)}</span>${weekday(S.day).flow > 1 ? ` <span class="good">${tr('viene más gente')}</span>` : ''}</p>
    ${S.contest ? `<p class="gold">${tr('Mañana hay concurso de pizzas: {t}.', { t: tr(contestTheme().n) })}</p>` : ''}
    ${curSeason() && S.day > 1 && (S.day - 1) % SEASON_LEN === 0 ? `<p class="gold">${tr('Mañana empieza la estación: {s}.', { s: tr(curSeason().n) })}</p>` : ''}
    ${S.debtDays > 0 ? `<p class="bad">${tr('Estás en rojo ({n}/3 días). Si llegás a 3, quebrás. El banco te puede prestar.', { n: S.debtDays })}</p>` : ''}
    ${tip ? `<p class="muted">${tip}</p>` : ''}
    <div class="menu-btns">${btn('next', '', tr('Siguiente día'), false, 'big')}</div>`;
}

function screenWin() {
  return `<h1>${tr('¡LO LOGRASTE!')}</h1>
    <p class="center">${tr('Tu pizzería es la más famosa de la ciudad: {c} en caja y {s}.', { c: fmt(S.cash), s: stars(S.rep) })}</p>
    <p class="center muted">${tr('Llegaste en {d} días y vendiste {n} pizzas.', { d: S.day - 1, n: S.sold })}</p>
    <p class="center">${tr('Ahora podés abrir sucursales desde el banco, completar los logros y llegar al último rango.')}</p>
    <div class="menu-btns">${btn('winok', '', tr('Seguir jugando'), false, 'big')}</div>`;
}

function screenOver() {
  return `<h1>${tr('QUIEBRA')}</h1>
    <p class="center">${tr('Tres días seguidos en rojo. El banco se quedó con el horno.')}</p>
    <p class="center muted">${tr('Duraste {d} días, vendiste {n} pizzas y facturaste {p}.', { d: S.day, n: S.sold, p: fmt(S.totalSales) })}</p>
    <p class="center muted">${tr('Logros conseguidos: {n}/{t}', { n: Object.keys(S.ach).length, t: ACH.length })}</p>
    <div class="menu-btns">${btn('new', '', tr('Intentar de nuevo'), false, 'big')}${btn('title', '', tr('Menú principal'))}</div>`;
}

// ---------- Modal propio (reemplaza confirm/alert) ----------
const modalQueue = [];
function openModal(m) {
  if (modal) { modalQueue.push(m); return; }   // hay otro abierto: se muestra cuando se cierre
  modalPrevPaused = paused;
  modal = m;
  paused = true;
  renderModal();
}
function renderModal() {
  if (!modal) { modalEl.classList.add('hidden'); modalEl.innerHTML = ''; return; }
  modalEl.innerHTML = `<div class="mbox" role="dialog" aria-modal="true">${modal.portrait ? `<img class="portrait" alt="" src="${modal.portrait}">` : ''}<h2>${modal.title}</h2><div>${modal.html}</div>
    <div class="mbtns">${modal.buttons.map((b, i) => `<button data-m="${i}" class="${b.cls || ''}"${b.dis ? ' disabled' : ''}>${b.label}</button>`).join('')}</div></div>`;
  modalEl.classList.remove('hidden');
  modalEl.classList.toggle('story', !!modal.portrait);   // diálogo con personaje: caja de texto abajo, estilo RPG
  const talk = modal.portrait && modalEl.querySelector('.talk');
  if (talk) typewrite(talk);
  const first = modalEl.querySelector('button:not([disabled])');
  if (first) first.focus();
}
// Texto que se escribe solo, letra por letra (un toque lo completa)
let typing = null, typingEl = null, typingFull = '';
function typewrite(el) {
  clearInterval(typing);
  typingEl = el; typingFull = el.textContent; el.textContent = '';
  let i = 0;
  typing = setInterval(() => {
    i = Math.min(typingFull.length, i + 2);
    el.textContent = typingFull.slice(0, i);
    if (i % 8 === 0) SFX.type();
    if (i >= typingFull.length) finishTyping();
  }, 24);
}
function finishTyping() {
  if (!typingEl) return false;
  clearInterval(typing); typing = null;
  typingEl.textContent = typingFull; typingEl = null;
  return true;
}
// En un diálogo: el primer toque completa el texto; el siguiente (en cualquier parte de la caja) avanza
function advanceStory() {
  if (!modal || !modal.portrait) return false;
  if (!finishTyping()) { const b = modalEl.querySelector('[data-m]:not([disabled])'); if (b) b.click(); }
  return true;
}
modalEl.addEventListener('click', e => {
  if (modal && modal.portrait && typingEl) { finishTyping(); return; }
  const b = e.target.closest('[data-m]');
  if (!b && modal && modal.portrait && e.target.closest('.mbox')) { advanceStory(); return; }
  if (!b || b.disabled || !modal) return;
  const fn = modal.buttons[Number(b.dataset.m)].fn;
  modal = null;
  paused = modalPrevPaused;
  renderModal();
  ac();
  if (fn) fn();
  if (!modal && modalQueue.length) openModal(modalQueue.shift());
  if (phase !== 'day' || overlay) { if (overlay === 'edit') renderEditBar(); else renderPanel(); }
});

// ---------- Pistas del tutorial ----------
function showHint(text) {
  hintEl.querySelector('span').textContent = text;
  hintEl.classList.remove('hidden');
  document.documentElement.style.setProperty('--hintH', hintEl.offsetHeight + 'px');
  if (!hintOpen) { hintOpen = true; hintPrevPaused = paused; }
  if (phase === 'day') paused = true;
}
function closeHint() {
  hintEl.classList.add('hidden');
  document.documentElement.style.setProperty('--hintH', '0px');
  if (!hintOpen) return;
  hintOpen = false;
  if (phase === 'day' && !modal) paused = hintPrevPaused;
}

// ---------- HUD ----------
// Cambia el HTML solo si es distinto (el HUD se actualiza 10 veces por segundo)
function setHTML(el, html) { if (el.__html !== html) { el.__html = html; el.innerHTML = html; } }
function updateHud() {
  if (!S) return;
  const day = phase === 'day' && !!R;
  const show = gameActive && phase !== 'title' && phase !== 'help' && phase !== 'modes' && phase !== 'demoEnd';
  document.body.classList.toggle('nogame', !show);   // sin partida no tiene sentido pausa, velocidad, ni
  $('hDay').textContent = !show ? 'Pizzería Pixel' : S.mode === 'challenge' ? tr('Día {d} de {t}', { d: S.day, t: CHAL_DAYS }) : tr('Día {d}', { d: S.day }) + ' ' + tr(weekday(S.day).s);
  $('hClock').textContent = !show ? '' : day ? (R.closing ? '23:00 ' : clockStr(R.t)) : tr('Mañana');
  setHTML($('hWeather'), show ? ic(S.weather) : '');
  $('hWeather').title = show ? tr(curWeather().n) : '';
  $('hCash').textContent = show ? fmt(S.cash) : '';
  $('hCash').classList.toggle('neg', S.cash < 0);
  setHTML($('hRep'), show ? stars(S.rep) : '');
  $('hRep').title = tr('Reputación') + ' ' + S.rep.toFixed(2);
  $('hRank').textContent = show ? rankOf(S.totalSales) : '';
  const bP = $('bPause');
  setHTML(bP, ic(day && paused ? 'play' : 'pause'));
  bP.disabled = !day || !!modal || !!overlay;
  const bT = $('bTurbo');
  bT.disabled = !day || R.turboCd > 0 || paused;
  setHTML(bT, ic('turbo') + (day && R.turboCd > 0 ? ' ' + Math.ceil(R.turboCd) : ''));
  $('bUrgent').disabled = !day || !!modal;
  setHTML($('bMute'), ic(CFG.muted ? 'mute' : 'sound'));
  $('bMusic').classList.toggle('off', !CFG.musicOn);

  const parts = [];
  if (show) {
    parts.push(`<span title="${esc(tr('Lugar ocupado en la heladera'))}">${tr('Heladera')} ${totalStock()}/${capacity()}</span>`);
    for (const k of neededIngs()) {
      const q = stockQty(k), dl = daysLeft(k);
      parts.push(`<span class="${q < 5 ? 'low' : ''}"${dl === 0 ? ` title="${esc(tr('Hay unidades que se vencen esta noche'))}"` : ''}>${tr(ING[k].n)} ${q}${dl === 0 ? '*' : ''}</span>`);
    }
    if (day) {
      parts.push(`<span class="muted">${tr('Fila')} ${R.queue.length}/${queueMax()}</span>`);
      parts.push(`<span class="${R.faina > 0 ? 'muted' : 'good'}">${tr('Fainá')} ${R.faina > 0 ? Math.ceil(R.faina) + 's' : tr('lista')}</span>`);
      if (S.delivery) parts.push(`<span>${tr('Delivery')}: ${tr('{n} en espera', { n: R.delivOrders.length })}</span>`);
      if (R.bulk && !R.bulk.over) parts.push(`<span class="gold">${tr('Pedido grande')}: ${tr('{d}/{n} antes de las {h}', { d: R.bulk.done, n: R.bulk.n, h: clockStr(R.bulk.due) })}</span>`);
    }
  }
  setHTML($('stock'), parts.join(''));
}
