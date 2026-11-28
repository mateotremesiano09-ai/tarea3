'use strict';
/* =========================================================
   Campaña: capítulos por barrio, objetivos, historia,
   vecinos habituales y la guerra contra Don Pepino
   ========================================================= */

const CAMP_KEY = 'pizzeriaPixel_camp';
const CHARS = {
  rosa: { n: 'Doña Rosa', p: 'rosa' }, pepino: { n: 'Don Pepino', p: 'pepino' }, tano: { n: 'El Tano', p: 'tano' },
  profe: { n: 'La profe Silvia', p: 'profe' }, cacho: { n: 'Cacho', p: 'hincha' }, jenny: { n: 'Jenny', p: 'turista' },
  vos: { n: 'Vos', p: 'vos' },
};
const L2 = (who, t) => ({ who, t });

// Vecinos que vuelven: si les servís lo que les gusta 3 veces, te recompensan
const REGULARS = {
  rosa: { who: 'rosa', short: 'ROSA', type: 'jubilado', likes: 'cebolla', look: { skin: '#f5cba7', hair: '#dfe6e9', shirt: '#8e44ad', pants: '#5d4037', long: false },
    happy: '¡Ay, querido! Como la de tu abuela.', miss: '¿No tenés nada con cebolla? Bueno, otro día vengo...',
    reward: 'Te paso el secreto de tu abuela: cebolla, huevo y mucho amor. Ponela en el menú con mi nombre.', give: 'recipe' },
  tano: { who: 'tano', short: 'TANO', type: 'oficinista', likes: 'jamon', look: { skin: '#e0ac69', hair: '#6b3e1e', shirt: '#dfe6e9', pants: '#2d3436', long: false },
    happy: '¡Esto es una pizza, no lo que venden por ahí!', miss: 'Sin jamón no es lo mismo, eh.',
    reward: 'Mi primo tiene un almacén de aceitunas: desde hoy te vende a vos. Y te dejo una propina por las molestias.', give: 'supplier' },
  jenny: { who: 'jenny', short: 'JENNY', type: 'turista', likes: 'palmitos', look: { skin: '#ffdbac', hair: '#d4a017', shirt: '#e67e22', pants: '#1e3799', long: true },
    happy: 'Delicious! ¡Rica, rica!', miss: 'Oh... ¿no hay palmitos? Okay...',
    reward: '¡Voy a poner tu pizzería en mi blog de viajes! Miles de turistas lo leen.', give: 'rep' },
  cacho: { who: 'cacho', short: 'CACHO', type: 'hincha', likes: 'panceta', look: { skin: '#f5cba7', hair: '#6b3e1e', shirt: '#74b9ff', pants: '#2c3e50', long: false },
    happy: '¡Golazo de pizza, maestro!', miss: '¿Sin panceta? Esto es un penal errado, eh.',
    reward: '¡Los muchachos de la hinchada van a venir todos los partidos! Y te traje la tele del club.', give: 'tele' },
  profe: { who: 'profe', short: 'PROFE', type: 'oficinista', likes: 'rucula', look: { skin: '#c68642', hair: '#2c1b0e', shirt: '#16a085', pants: '#34495e', long: true },
    happy: 'Esto es un diez. Felicitado.', miss: 'Hoy no tenés rúcula... te pongo un "regular".',
    reward: 'Les recomendé el lugar a todos mis colegas. Tomá, por la cena de fin de curso.', give: 'cash' },
};

const CHAPTERS = [
  {
    id: 'cordon', n: 'El local de la abuela', barrio: 'Cordón', days: 7, stars: [5, 6],
    goals: [{ k: 'sold', v: 80 }, { k: 'cash', v: 700 }],
    mix: { estudiante: 1.5, jubilado: 1.5, familia: 1.2 }, regulars: ['rosa'],
    intro: [
      L2('rosa', '¡Llegaste! Soy Rosa, la vecina. Tu abuela tuvo esta pizzería cuarenta años... y te la dejó a vos.'),
      L2('rosa', 'El horno es viejo pero anda. Hacé buenas pizzas, atendé rápido y el barrio va a volver.'),
      L2('vos', 'Voy a hacer que la Pizzería Pixel vuelva a ser la mejor del barrio.'),
      L2('rosa', 'Así me gusta. Y ojo con Don Pepino, el de la cadena de pizzerías: hace años que quiere este local.'),
    ],
    outro: [
      L2('rosa', '¡Tu abuela estaría orgullosa! Todo el barrio habla de tus pizzas.'),
      L2('pepino', 'Hmm... así que vos sos el nieto. Disfrutalo mientras dure, pibe.'),
    ],
  },
  {
    id: 'centro', n: 'Mediodía en el Centro', barrio: 'Centro', days: 10, stars: [7, 9],
    goals: [{ k: 'day', v: 40 }, { k: 'cash', v: 1500 }],
    mix: { oficinista: 3 }, mods: { will: 1.1 }, regulars: ['tano'],
    start: { cash: 600, learn: ['fuga'], cooks: 1, stock: { cebolla: 20 } },
    intro: [
      L2('tano', '¡Bienvenido al Centro! Al mediodía los oficinistas comen rápido y pagan bien. Si los hacés esperar, se van.'),
      L2('vos', 'Un local nuevo en pleno Centro... ¡a meterle!'),
    ],
    beats: [{ day: 5, id: 'pepinoCentro', lines: [L2('pepino', 'Abrí una sucursal a dos cuadras. Que gane el mejor... o sea, yo.')], rival: 2.6 }],
    outro: [L2('tano', '¡Les ganaste a todos en el Centro! Hasta mis compañeros de la oficina piden acá.')],
  },
  {
    id: 'pocitos', n: 'Verano en la rambla', barrio: 'Pocitos', days: 12, stars: [9, 11],
    goals: [{ k: 'amb', v: 8 }, { k: 'cash', v: 2500 }],
    mix: { turista: 3, familia: 1.5 }, mods: { flow: 1.1 }, regulars: ['jenny'],
    start: { cash: 1000, learn: ['fuga', 'pepe'], fridge: 1, ovens: 2, cooks: 1, area: 1, tables: 4, rival: 2.8, stock: { pepperoni: 20, cebolla: 20 } },
    intro: [
      L2('jenny', 'Hello! Soy Jenny, vengo en el crucero todos los veranos. ¡Me encantan la rambla y las pizzas con palmitos!'),
      L2('vos', 'Turistas y familias de playa... El salón tiene que estar lindo: hay que poner ambiente.'),
    ],
    beats: [{ day: 4, id: 'pepinoCopia', lines: [L2('pepino', 'Me encantó tu receta más vendida... así que la copié y la vendo más barata. ¡Negocios son negocios!')], rivalUp: 0.4 }],
    outro: [L2('jenny', 'Amazing! Tu pizzería ya sale en las guías de turismo.')],
  },
  {
    id: 'estadio', n: 'Noche de clásico', barrio: 'La Blanqueada', days: 12, stars: [9, 11],
    goals: [{ k: 'sold', v: 400 }, { k: 'rep', v: 3.4 }],
    mix: { hincha: 3, estudiante: 1.3 }, news: { partido: 4 }, regulars: ['cacho'],
    start: { cash: 1200, learn: ['pepe'], fridge: 1, ovens: 2, cooks: 1, delivery: true, rival: 3.0, stock: { pepperoni: 30 } },
    intro: [
      L2('cacho', '¡Ehhh, maestro! Soy Cacho. Acá cuando juega la celeste el barrio explota. Panceta, eso queremos.'),
      L2('vos', 'Días de partido = mucha gente de golpe. Va a haber que tener la cocina a full.'),
    ],
    outro: [L2('cacho', '¡Dale campeón! Tu pizzería es la oficial de la hinchada.')],
  },
  {
    id: 'ciudadvieja', n: 'La guerra de las pizzas', barrio: 'Ciudad Vieja', days: 15, stars: [11, 13],
    goals: [{ k: 'rival' }, { k: 'cash', v: 4000 }],
    mix: { turista: 2, oficinista: 1.5 }, regulars: ['profe', 'rosa'],
    start: { cash: 2000, learn: ['fuga', 'pepe', 'jym'], fridge: 1, ovens: 2, cooks: 2, area: 1, tables: 4, decor: 1, rival: 3.4, stock: { jamon: 20, morron: 20, pepperoni: 20, cebolla: 20 } },
    intro: [
      L2('pepino', 'Así que te atreviste a venir a la Ciudad Vieja. Acá está mi pizzería principal, pibe.'),
      L2('rosa', 'No le hagas caso. Hacé lo que sabés: buenas pizzas, buen trato y precios justos.'),
      L2('vos', 'Vamos a ganarle a Don Pepino en su propia cancha.'),
    ],
    outro: [
      L2('pepino', 'Está bien... lo reconozco. La mejor pizza de la ciudad es la tuya.'),
      L2('rosa', '¡Lo lograste! La Pizzería Pixel es la reina de Montevideo.'),
    ],
  },
];
const chapterName = i => (CHAPTERS[i] ? tr('Cap. {n} · {t}', { n: i + 1, t: tr(CHAPTERS[i].n) }) : '');
const curChapter = () => (S && S.mode === 'campaign' ? CHAPTERS[S.chapter] : null);

// ---------- Progreso guardado (aparte de la partida) ----------
function campProgress() {
  try { const p = JSON.parse(localStorage.getItem(CAMP_KEY)); if (p && typeof p.unlocked === 'number') return { unlocked: p.unlocked, stars: p.stars || {} }; } catch (e) { /* nada */ }
  return { unlocked: 0, stars: {} };
}
function campSave(p) { try { localStorage.setItem(CAMP_KEY, JSON.stringify(p)); } catch (e) { /* nada */ } }

// ---------- Ganchos que usa la simulación ----------
function campaignMix(k) { const ch = curChapter(); return (ch && ch.mix && ch.mix[k]) || 1; }
function campaignMod(k) { const ch = curChapter(); return (ch && ch.mods && ch.mods[k]) || 1; }
function campaignNewsW(id) { const ch = curChapter(); return (ch && ch.news && ch.news[id]) || 1; }

// ---------- Armado del capítulo ----------
function chapterSetup(s, idx) {
  const ch = CHAPTERS[idx], st = ch.start || {};
  s.mode = 'campaign'; s.chapter = idx;
  if (st.cash) s.cash = st.cash;
  if (st.ovens) s.ovens = st.ovens;
  if (st.decor) s.decor = st.decor;
  if (st.fridge) s.fridge = st.fridge;
  if (st.area) s.area = st.area;
  if (st.tables) s.layout = DEFAULT_TABLES.slice(0, st.tables).map(([c, r]) => ({ t: 'mesa', c, r }));
  if (st.delivery) { s.delivery = true; s.motos = 1; }
  if (st.rival) s.rival = { name: 'Don Pepino', rep: st.rival };
  for (let i = 0; i < (st.cooks || 0); i++) s.staff.push(makeCook(s.staff.map(c => c.name)));
  for (const id of st.learn || []) {
    s.learned.push(id);
    if (s.menu.length < MENU_MAX) s.menu.push(classicRecipe(id));
    Object.keys(PZ[id].ing).forEach(k => { if (!s.ings.includes(k)) s.ings.push(k); });
  }
  for (const [k, q] of Object.entries(st.stock || {})) s.stock[k] = [{ q, age: 0 }];
}

// ---------- Diálogos con retrato ----------
function dialog(lines, done) {
  if (!lines || !lines.length) { if (done) done(); return; }
  const [first, ...rest] = lines, ch = CHARS[first.who] || CHARS.vos;
  openModal({
    title: tr(ch.n), portrait: portraitURL(ch.p), html: `<p class="talk">${tr(first.t)}</p>`,
    buttons: [{ label: rest.length ? tr('Seguir') + ' ▸' : tr('¡Vamos!'), fn: () => dialog(rest, done) }],
  });
}
function chapterMorning() {
  const ch = curChapter();
  if (!ch) return;
  const queue = [];
  if (!S.flags.intro) { S.flags.intro = true; queue.push(...ch.intro); }
  for (const b of ch.beats || []) {
    if (S.day < b.day || S.flags[b.id]) continue;
    S.flags[b.id] = true;
    queue.push(...b.lines);
    if (b.rival) S.rival = { name: 'Don Pepino', rep: b.rival };
    if (b.rivalUp && S.rival) S.rival.rep = Math.min(4.6, S.rival.rep + b.rivalUp);
  }
  if (!queue.length) return false;
  save();
  setTimeout(() => dialog(queue, () => { renderPanel(); hint('welcome'); }), 60);
  return true;
}

// ---------- Objetivos ----------
function goalDone(g) {
  switch (g.k) {
    case 'cash': return S.cash >= g.v;
    case 'rep': return S.rep >= g.v;
    case 'sold': return S.sold >= g.v;
    case 'day': return (S.bestDay || 0) >= g.v;
    case 'amb': return ambiance() >= g.v;
    case 'rival': return !!S.rival && S.rep >= S.rival.rep + 0.2;
  }
  return false;
}
function goalText(g) {
  switch (g.k) {
    case 'cash': return tr('Tener {v} en caja', { v: fmt(g.v) }) + ` (${fmt(S.cash)})`;
    case 'rep': return tr('Llegar a {v}★ de reputación', { v: g.v }) + ` (${S.rep.toFixed(2)})`;
    case 'sold': return tr('Vender {v} pizzas', { v: g.v }) + ` (${S.sold})`;
    case 'day': return tr('Atender {v} clientes en un solo día', { v: g.v }) + ` (${tr('récord')}: ${S.bestDay || 0})`;
    case 'amb': return tr('Llegar a {v} de ambiente en el salón', { v: g.v }) + ` (${ambiance()})`;
    case 'rival': return tr('Superar a Don Pepino por 0,2★') + (S.rival ? ` (${S.rep.toFixed(2)} vs ${S.rival.rep.toFixed(2)})` : '');
  }
  return '';
}
const goalList = () => curChapter().goals.map(g => `<p>${ic(goalDone(g) ? 'done' : 'box')} ${goalText(g)}</p>`).join('');
function friendsLine() {
  const ch = curChapter();
  return (ch.regulars || []).map(id => {
    const n = Math.min(3, S.regulars[id] || 0), done = (S.regulars[id] || 0) >= 99;
    return `${tr(CHARS[REGULARS[id].who].n)} <span class="gold">${done ? tr('amigo de la casa') : '▮'.repeat(n) + '▯'.repeat(3 - n)}</span> <span class="muted">(${tr('le encanta: {i}', { i: tr(ING[REGULARS[id].likes].n) })})</span>`;
  }).join(' · ');
}
// Primeros pasos del capítulo 1: tareas de Doña Rosa ($15 cada una)
const QUESTS = [
  ['menu', 'Revisá el menú y los gustos de cada tipo de cliente (Menú)'],
  ['buy', 'Comprá algún insumo (Insumos)'],
  ['open', 'Abrí la pizzería'],
  ['faina', 'Regalale fainá a un cliente impaciente (tocalo)'],
  ['clean', 'Limpiá una mesa sucia (tocala)'],
  ['fuga', 'Aprendé la fugazzeta para Doña Rosa (Menú)'],
  ['hire', 'Contratá un cocinero para las horas pico (Equipo)'],
];
function questDone(id) {
  if (!S || !gameActive || S.mode !== 'campaign' || S.chapter !== 0 || S.flags['q_' + id]) return;
  if (!QUESTS.some(q => q[0] === id)) return;
  S.flags['q_' + id] = true;
  S.cash += 15;
  if (phase === 'day' && R) floatText(150, 40, '+$15', '#2ecc71');
  toast(tr('Tarea de Doña Rosa: +{p}', { p: fmt(15) }));
  SFX.pop();
}
function questCard() {
  if (S.chapter !== 0 || QUESTS.every(q => S.flags['q_' + q[0]])) return '';
  return `<div class="card"><b>${tr('Primeros pasos (Doña Rosa te da {p} por cada uno)', { p: fmt(15) })}</b>
    ${QUESTS.map(([id, t]) => `<p>${ic(S.flags['q_' + id] ? 'done' : 'box')} ${tr(t)}</p>`).join('')}</div>`;
}
function campaignCard() {
  const ch = curChapter();
  return `${questCard()}<h3>${chapterName(S.chapter)} — ${tr(ch.barrio)}</h3>
    <div class="card">${goalList()}<p class="muted">${tr('Día {d} de {t}', { d: S.day, t: ch.days })}</p>
    ${ch.regulars ? `<p>${friendsLine()}</p>` : ''}</div>`;
}
// Se llama al cerrar cada día: 'win', 'fail' o null (sigue)
function campaignDayEnd(L) {
  const ch = curChapter();
  S.bestDay = Math.max(S.bestDay || 0, L.served + L.deliv);
  if (ch.goals.every(goalDone)) {
    const p = campProgress(), stars = S.day <= ch.stars[0] ? 3 : S.day <= ch.stars[1] ? 2 : 1;
    p.unlocked = Math.max(p.unlocked, S.chapter + 1);
    p.stars[ch.id] = Math.max(p.stars[ch.id] || 0, stars);
    campSave(p);
    S.chapterStars = stars;
    setTimeout(() => dialog(ch.outro), 60);
    return 'win';
  }
  if (S.day >= ch.days) return 'fail';
  L.campaign = `<div class="card"><b>${tr('Objetivos')}</b> <span class="muted">(${tr('quedan {n} día(s)', { n: ch.days - S.day })})</span>${goalList()}</div>`;
  return null;
}

// ---------- Vecinos habituales ----------
function regularTick() {
  const ch = curChapter();
  if (!ch || !ch.regulars) return;
  if (!R.regPlan) R.regPlan = ch.regulars.filter(() => Math.random() < 0.75).map(id => ({ id, at: rnd(8, 95), done: false }));
  for (const p of R.regPlan) {
    if (p.done || R.t < p.at) continue;
    p.done = true;
    const reg = REGULARS[p.id], c = spawnCustomer('normal', true, reg.type);
    if (!c) continue;
    c.reg = reg;
    c.look = { ...reg.look };
    c.maxPat *= 1.2; c.pat = c.maxPat;
  }
}
function regularPick(c) {
  const fav = S.menu.filter(m => m.ing[c.reg.likes]);
  if (!fav.length) { c.regMiss = true; return chooseRecipe(c.ctype); }
  const m = pick(fav);
  return { id: m.id, a: appeal(m, c.ctype) + 0.5 };
}
function regularResult(c, sat) {
  const id = Object.keys(REGULARS).find(k => REGULARS[k] === c.reg), reg = c.reg;
  if (c.regMiss) { toast(`${tr(CHARS[reg.who].n)}: ${tr(reg.miss)}`); return; }
  if (sat < 0.6) { floatText(c.x - 6, c.y - 30, '...', '#74b9ff'); return; }
  if ((S.regulars[id] || 0) >= 99) return;
  S.regulars[id] = (S.regulars[id] || 0) + 1;
  toast(`${tr(CHARS[reg.who].n)}: ${tr(reg.happy)}`);
  if (S.regulars[id] >= 3) { S.regulars[id] = 99; setTimeout(() => regularReward(reg), 300); }
}
function regularReward(reg) {
  let extra = '';
  if (reg.give === 'recipe') {
    if (!S.ings.includes('huevo')) S.ings.push('huevo');
    if (S.menu.length < MENU_MAX) {
      const rec = { id: 'c' + S.nextRid++, n: tr('Fugazzeta de Doña Rosa'), ing: { masa: 1, queso: 1, cebolla: 1, huevo: 1 }, price: 0, classic: false };
      rec.price = suggested(rec); S.menu.push(rec); extra = tr('Nueva receta en el menú: {n}', { n: rec.n });
    } else { S.cash += 200; extra = tr('El menú estaba lleno: te regala {p}.', { p: fmt(200) }); }
  } else if (reg.give === 'supplier') { if (!S.ings.includes('aceitunas')) S.ings.push('aceitunas'); S.cash += 100; extra = tr('Proveedor de aceitunas gratis y {p} de propina.', { p: fmt(100) }); }
  else if (reg.give === 'rep') { bumpRep(0.4); extra = tr('+0,4★ de reputación.'); }
  else if (reg.give === 'tele') {
    const it = !hasItem('tele') && autoPlace('tele');
    if (it) { S.layout.push(it); extra = tr('Una tele nueva en el salón.'); } else { S.cash += 300; extra = tr('Te regala {p}.', { p: fmt(300) }); }
  } else { S.cash += 300; extra = tr('Te regala {p}.', { p: fmt(300) }); }
  SFX.fanfare();
  confettiT0 = performance.now();
  dialog([{ who: reg.who, t: reg.reward }], () => toast(extra));
}

// ---------- Pantallas ----------
function screenModes() {
  const p = campProgress();
  const cards = CHAPTERS.map((ch, i) => {
    const demoLock = DEMO && i >= DEMO_CHAPTERS, locked = i > p.unlocked || demoLock, st = p.stars[ch.id] || 0;
    return `<div class="row${locked ? ' dim' : ''}"><div class="grow"><b>${locked ? ic('lock') + ' ' : ''}${chapterName(i)}</b> <span class="gold">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span><br>
      <span class="muted">${tr(ch.barrio)} · ${tr('{d} días', { d: ch.days })} · ${ch.goals.map(g => goalText(g).replace(/ \(.*\)$/, '')).join(' · ')}</span></div>
      ${btn('playChapter', i, demoLock ? tr('Juego completo') : locked ? tr('Bloqueado') : tr('Jugar'), locked, locked ? '' : 'on')}</div>`;
  }).join('');
  return `<h2>${tr('Campaña')}</h2>
    <p class="muted">${tr('Cinco barrios de Montevideo, cada uno con su público y sus objetivos. Terminá rápido para ganar más estrellas.')}</p>
    ${cards}
    <h2>${tr('Modo libre')}</h2>
    <div class="row"><div class="grow">${tr('Sin límite de días. Meta: {c} y {r}★, después sucursales y logros.', { c: fmt(GOAL_CASH), r: GOAL_REP })}</div>${btn('playFree', '', tr('Jugar'), false, 'on')}</div>
    <div class="menu-btns">${btn('back', '', '← ' + tr('Volver'))}</div>`;
}
function screenChapterEnd() {
  const ch = curChapter(), win = S.chapterDone === 'win', next = CHAPTERS[S.chapter + 1];
  const st = S.chapterStars || 1;
  return win
    ? `<h1>${tr('¡Capítulo completo!')}</h1>
      <p class="center gold" style="font-size:28px">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</p>
      <p class="center">${chapterName(S.chapter)} — ${tr('lo terminaste en {d} días.', { d: S.day })}</p>
      <div class="card">${goalList()}</div>
      <div class="menu-btns">${next ? btn('chapterNext', '', chapterName(S.chapter + 1), false, 'big') : `<p class="center gold">${tr('¡Terminaste la campaña! Sos la leyenda del barrio.')}</p>`}
        ${btn('chapterRetry', '', tr('Jugarlo de nuevo (más estrellas)'))}${btn('playFree', '', tr('Modo libre'))}${btn('title', '', tr('Menú principal'))}</div>`
    : `<h1>${tr('Se acabó el tiempo')}</h1>
      <p class="center">${tr('No llegaste a cumplir los objetivos de {n} en {d} días.', { n: chapterName(S.chapter), d: ch.days })}</p>
      <div class="card">${goalList()}</div>
      <div class="menu-btns">${btn('chapterRetry', '', tr('Reintentar capítulo'), false, 'big')}${btn('title', '', tr('Menú principal'))}</div>`;
}
// Fin de la demo: invita a sumar el juego a la lista de deseos
function screenDemoEnd() {
  return `<h1>${tr('¡Gracias por jugar la demo!')}</h1>
    <p class="center">${tr('En el juego completo te esperan los 5 barrios de la campaña, el modo libre sin límite, sucursales, delivery y todos los logros.')}</p>
    ${S ? `<p class="center muted">${tr('Vendiste {n} pizzas y llegaste a {r}★.', { n: S.sold, r: S.rep.toFixed(1) })}</p>` : ''}
    <div class="menu-btns">${STORE_URL ? `<a class="btnlink" href="${esc(STORE_URL)}" target="_blank" rel="noopener">${tr('Agregalo a tu lista de deseos')}</a>` : `<p class="center gold">${tr('Agregalo a tu lista de deseos en la tienda')}</p>`}
      ${btn('title', '', tr('Menú principal'))}</div>`;
}
// Acciones de la campaña (las llama act())
function campaignAct(a, v) {
  if (a === 'playChapter') { const i = Number(v); if (i <= campProgress().unlocked && !(DEMO && i >= DEMO_CHAPTERS)) confirmNew(() => newGameStart('campaign', i)); return true; }
  if (a === 'playFree') { confirmNew(() => newGameStart('free')); return true; }
  if (a === 'chapterNext') { if (DEMO && S.chapter + 1 >= DEMO_CHAPTERS) { phase = 'demoEnd'; renderPanel(); } else newGameStart('campaign', S.chapter + 1); return true; }
  if (a === 'chapterRetry') { newGameStart('campaign', S.chapter); return true; }
  return false;
}
