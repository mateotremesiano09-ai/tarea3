'use strict';
/* =========================================================
   Pruebas automáticas en un navegador sin ventana.
   Uso:  node tools/test.js           pruebas rápidas (~2 min)
         node tools/test.js --long    además un bot juega los 5 capítulos (~4 min más)
   Requiere Playwright (npm i -D playwright && npx playwright install chromium).
   Sale con código 1 si algo falla, así sirve antes de subir cambios.
   ========================================================= */
const path = require('path');
const { chromium } = require('playwright');

const URL = lang => 'file://' + path.join(__dirname, '..', 'index.html') + '?debug&lang=' + lang;
const LONG = process.argv.includes('--long');

// ---------- Casos borde: cada uno devuelve datos y una condición que tiene que cumplirse ----------
const EDGE = {
  sinMesas: [() => {
    newGameStart('free'); quickBuild(); S.layout = []; buildRuntime(); act('open');
    let g = 0; while (phase === 'day' && g++ < 40000) { closeModals(); update(0.05); }
    return { phase };
  }, r => r.phase === 'report'],
  menuDeNicho: [() => {
    newGameStart('free'); quickBuild(); S.ings.push('anana', 'rucula');
    S.menu = [{ id: 'c1', n: 'Rara', ing: { masa: 1, queso: 1, anana: 1, rucula: 1 }, price: 12, classic: false }];
    S.stock.anana = [{ q: 50, age: 0 }]; S.stock.rucula = [{ q: 50, age: 0 }];
    act('open'); let g = 0; while (phase === 'day' && g++ < 40000) { closeModals(); update(0.05); }
    return { phase };
  }, r => r.phase === 'report'],
  quiebra: [() => {
    newGameStart('free'); quickBuild(); let d = 0;
    while (phase !== 'over' && d++ < 6) {
      S.cash = -2000; closeModals(); act('open');
      let g = 0; while (phase === 'day' && g++ < 40000) { closeModals(); update(0.05); }
      if (phase === 'report') act('next');
    }
    const fin = phase, saved = !!localStorage.getItem(SAVE_KEY); act('new');
    return { fin, borrado: !saved };
  }, r => r.fin === 'over' && r.borrado],
  prestamo: [() => {
    newGameStart('free'); const c0 = S.cash; act('loan', 1); const c1 = S.cash; act('payLoan');
    return { recibido: c1 - c0, cancelado: S.loan === null };
  }, r => r.recibido > 0 && r.cancelado],
  idiomaEnJornada: [() => {
    newGameStart('free'); quickBuild(); act('open'); for (let i = 0; i < 300; i++) update(0.05);
    setLang('en'); for (let i = 0; i < 300; i++) update(0.05);
    const hud = $('hDay').textContent; setLang('es'); return { hud };
  }, r => r.hud.startsWith('Day')],
  hornoRotoYsinLuz: [() => {
    newGameStart('free'); quickBuild(); act('open'); for (let i = 0; i < 200; i++) update(0.05);
    breakOven(R.ovens[0]); R.powerCut = 30;
    let g = 0; while (phase === 'day' && g++ < 40000) { closeModals(); update(0.05); }
    return { phase };
  }, r => r.phase === 'report'],
  heladeraLlena: [() => {
    newGameStart('free'); quickBuild(); S.cash = 99999; let n = 0; while (spaceLeft() >= 10 && n++ < 100) act('ing', 'masa:10');
    const t0 = totalStock(); act('ing', 'queso:50'); return { igual: totalStock() === t0, total: totalStock(), cap: capacity() };
  }, r => r.igual && r.total <= r.cap],
  guardarYcargar: [() => {
    newGameStart('campaign', 2); closeModals();
    S.ings.push('anana'); DRAFT.tops = ['anana', 'jamon']; DRAFT.name = '<b>Hack</b>'; act('createRecipe');
    const it = autoPlace('rocola'); if (it) S.layout.push(it);
    save(); const s2 = loadSave();
    return { layout: s2.layout.length === S.layout.length, chapter: s2.chapter, limpio: !/[<>]/.test(s2.menu[s2.menu.length - 1].n) };
  }, r => r.layout && r.chapter === 2 && r.limpio],
  capituloPerdido: [() => {
    newGameStart('campaign', 0); closeModals(); quickBuild(); let d = 0;
    while (phase !== 'chapter' && d++ < 10) {
      S.menu.forEach(m => { m.price = 99; }); act('open');
      let g = 0; while (phase === 'day' && g++ < 40000) { closeModals(); update(0.05); }
      if (phase === 'report') act('next');
    }
    const res = S.chapterDone; act('chapterRetry'); closeModals();
    return { res, phase, day: S.day, chapter: S.chapter };
  }, r => r.res === 'fail' && r.phase === 'morning' && r.day === 1 && r.chapter === 0],
  retomarJornada: [() => {
    newGameStart('campaign', 4); closeModals(); quickBuild(); act('open');
    for (let i = 0; i < 900; i++) { closeModals(); update(0.05); }
    persist(); startFromSave(loadSave());
    return { phase, paused, t: Math.round(R.t) };
  }, r => r.phase === 'day' && r.paused && r.t > 30],
  terrenoVacio: [() => {
    newGameStart('free');
    const c0 = S.cash, falta = missingToOpen().length; act('open'); const fase = phase;
    act('learn', 'esp'); const especial = S.learned.includes('esp');   // la plata de lo básico está reservada
    act('ing', 'masa:10'); act('oven');
    quickBuild();
    return { c0, budget: START_BUDGET, falta, fase, especial, listo: missingToOpen().length, abre: (act('open'), phase) };
  }, r => r.c0 === r.budget && r.falta === 4 && r.fase === 'morning' && !r.especial && r.listo === 0 && r.abre === 'day'],
  partidaVieja: [() => {
    const s = normalize({ v: 3, day: 9, cash: 800, rep: 3, ovens: 2, fridge: 1, layout: [{ t: 'mesa', c: 0, r: 8 }] });
    return { built: s.built, ovens: s.ovens, fridge: s.fridge };
  }, r => r.built.local && r.built.mostrador && r.ovens === 2 && r.fridge === 1],
  editorReglas: [() => {
    newGameStart('free'); openEditor();
    const res = {
      afuera: layoutProblem([{ t: 'mesa', c: 12, r: 8 }], 0),
      encima: layoutProblem([{ t: 'mesa', c: 0, r: 8 }, { t: 'planta', c: 1, r: 8 }], 0),
      pasillo: layoutProblem([{ t: 'mesa', c: 0, r: 8 }, { t: 'planta', c: 0, r: 7 }], 0),
      silla: layoutProblem([{ t: 'mesa', c: 0, r: 11 }, { t: 'mesa', c: 0, r: 8 }, { t: 'planta', c: 4, r: 11 }, { t: 'planta', c: 4, r: 10 }, { t: 'planta', c: 3, r: 10 }], 0),
      valido: layoutProblem([{ t: 'mesa', c: 0, r: 8 }], 0),
    };
    closeEditor(); return res;
  }, r => r.afuera && r.encima && r.pasillo && r.silla && !r.valido],
  // Estaciones: van en orden, cambian el clima (sin frío en verano ni calor en invierno) y no tocan la campaña
  estaciones: [() => {
    newGameStart('free');
    const ids = [1, 7, 8, 15, 22, 29].map(d => seasonOf(d).id);
    let frioVerano = 0, calorInvierno = 0;
    for (let i = 0; i < 400; i++) { if (rollWeather(10) === 'frio') frioVerano++; if (rollWeather(25) === 'calor') calorInvierno++; }
    newGameStart('campaign', 0); closeModals();
    return { ids, frioVerano, calorInvierno, camp: curSeason() };
  }, r => r.ids.join() === 'primavera,primavera,verano,otono,invierno,primavera' && r.frioVerano === 0 && r.calorInvierno === 0 && r.camp === null],
  // Desafío del día: no toca la partida guardada, el escenario es el mismo si se repite y al final da puntaje y récord
  desafio: [() => {
    localStorage.clear();
    newGameStart('free'); quickBuild(); save();
    const main0 = localStorage.getItem(SAVE_KEY);
    newGameStart('challenge');
    const plan1 = JSON.stringify(S.challenge.plan), twist = S.challenge.twist, enChal = !!localStorage.getItem(CHAL_KEY);
    goTitle(); const enTitulo = !!panel.querySelector('[data-a="continue"][data-v="chal"]');   // el título ofrece seguir el desafío
    act('continue', 'chal'); const retoma = S.mode === 'challenge';
    newGameStart('challenge');
    const same = JSON.stringify(S.challenge.plan) === plan1 && S.challenge.twist === twist;
    let g = 0;
    while (phase !== 'challengeEnd' && phase !== 'over' && g++ < 10) {
      if (phase === 'report') act('next');
      closeModals(); act('restock');
      if (S.contest && !S.contest.result) { presentContest(S.menu[0].id); closeModals(); }
      act('open'); let t = 0; while (phase === 'day' && t++ < 40000) { closeModals(); update(0.05); }
      closeModals();
    }
    const rec = dailyRecord();
    return { enChal, enTitulo, retoma, same, fin: phase, dias: S.day, puntaje: S.challenge.score ? S.challenge.score.total : -1,
      borrado: !localStorage.getItem(CHAL_KEY), rec: !!rec.done && rec.best === S.challenge.score.total, mainSigue: localStorage.getItem(SAVE_KEY) === main0 };
  }, r => r.enChal && r.enTitulo && r.retoma && r.same && r.fin === 'challengeEnd' && r.dias === 5 && r.puntaje >= 0 && r.borrado && r.rec && r.mainSigue],
  // Concurso: aparece los domingos del modo libre, se presenta una sola vez y el premio cuenta en el cierre
  concurso: [() => {
    newGameStart('free'); quickBuild();
    S.day = 7; rollMorning(); goMorning();
    const hay = !!S.contest, c0 = S.cash;
    presentContest(S.menu[0].id); closeModals();
    const res = S.contest.result, c1 = S.cash;
    presentContest(S.menu[0].id); closeModals();
    const unaVez = S.cash === c1;
    act('open'); let g = 0; while (phase === 'day' && g++ < 40000) { closeModals(); update(0.05); }
    S.day = 8; rollMorning();
    return { hay, premio: res ? res.prize : -1, cobro: c1 - c0, unaVez, reporte: lastReport && lastReport.prize, lunes: S.contest };
  }, r => r.hay && r.premio >= 0 && r.cobro === r.premio && r.unaVez && r.reporte === r.premio && r.lunes === null],
  // Partidas guardadas dañadas (o editadas a mano): cargarlas nunca rompe y lo que queda se puede jugar
  guardadosRotos: [() => {
    let s0 = 7; const rand = () => { s0 = (s0 * 1103515245 + 12345) & 0x7fffffff; return s0 / 0x7fffffff; };
    newGameStart('free'); quickBuild();
    const base = JSON.parse(JSON.stringify(S)), keys = Object.keys(base), out = [];
    const junk = [null, -1, 1e309, 'x', [], {}, true, 99999999, '<b>', { q: 'a', zzz: 3 }, [{ q: -5, age: 'z' }]];
    for (let i = 0; i < 300; i++) {
      const d = JSON.parse(JSON.stringify(base));
      for (let j = 0; j < 4; j++) d[keys[Math.floor(rand() * keys.length)]] = junk[Math.floor(rand() * junk.length)];
      if (rand() < 0.3) d.candidates = [{ speed: 1 }, { speed: 1.2, wage: 'x', stamina: null }];
      if (rand() < 0.3) d.dayRun = { t: 50, st: { served: 'a', sold: { x: 'y' } } };
      if (rand() < 0.3) d.history = [{ day: 1 }, { day: 2, net: 'x' }];
      try {
        const s = normalize(d);
        if (!s) continue;
        startFromSave(s);
        if (phase === 'day') { paused = false; for (let k = 0; k < 200 && phase === 'day'; k++) { closeModals(); update(0.05); } }
        for (const t of TABS) { tab = t[0]; renderPanel(); }
        draw();
        if (![S.cash, S.rep, S.day].every(Number.isFinite) || S.staff.concat(S.candidates).some(c => !Number.isFinite(c.wage + c.speed + c.stamina))) out.push('valores inválidos');
      } catch (e) { out.push(e.message); }
    }
    gameActive = false;
    return { errores: [...new Set(out)] };
  }, r => !r.errores.length],
};

// ---------- Traducciones: recorre pantallas, pistas, eventos y capítulos en inglés ----------
function i18nTour() {
  CFG.tutorial = true;
  renderPanel(); phase = 'help'; renderPanel(); phase = 'title'; openOptions(); act('optBack');
  newGameStart();
  for (const id of Object.keys(HINTS)) { S.hints = {}; hint(id); closeHint(); }
  S.cash = 99999; S.rival = { name: 'Don Pepino', rep: 3 }; S.event = 'partido'; S.trend = 'rucula'; S.loan = { amount: 500, pay: 60, left: 3 }; S.delivery = true; S.motos = 1;
  for (const t of TABS) { tab = t[0]; renderPanel(); }
  act('learn', 'fuga'); DRAFT.tops = ['cebolla', 'jamon']; act('createRecipe'); act('supplier', 'anana');
  tab = 'banco'; S.loan = null; renderPanel();
  openEditor(); renderEditBar(); closeEditor();
  quickBuild(); act('tables'); act('open');   // arranca en el terreno: sin lo básico no abre y no se recorría la jornada
  if (phase !== 'day') throw new Error('el recorrido de traducciones no pudo abrir el local');
  for (let i = 0; i < 2500 && phase === 'day'; i++) { closeModals(); update(0.05); }
  MIDDAY.forEach(m => { if (phase === 'day') { m.open(); closeModals(); } });
  while (phase === 'day') { closeModals(); update(0.05); }
  renderPanel(); act('next');
  for (const th of CONTEST_THEMES) {   // concurso: tarjeta, resultado y cierre en cada tema
    phase = 'morning'; tab = 'hoy'; S.contest = { theme: th.id, result: null }; renderPanel();
    presentContest(S.menu[0].id); closeModals(); renderPanel(); judgeNames(th).forEach(n => tr(n)); tr(th.tip);
  }
  for (const d of [1, 8, 15, 22]) { phase = 'morning'; S.mode = 'free'; S.day = d; S.contest = { theme: 'temporada', result: null }; goMorning(); tab = 'hoy'; renderPanel(); }   // estaciones
  phase = 'report'; S.day = 8; renderPanel();
  [0, 1, 2].forEach(pl => { tr(['¡Ganaste el concurso! Premio de {p} y sube la reputación.', 'Segundo puesto: premio de {p}.', 'Esta vez no hubo premio. La próxima, otra receta.'][pl]); });
  (reviewText.toString().match(/'[^']+'/g) || []).forEach(q => { if (q.includes(' ')) tr(q.slice(1, -1)); });   // todas las frases de las reseñas
  phase = 'win'; renderPanel(); phase = 'over'; renderPanel();
  CFG.tutorial = false;
  act('new'); renderPanel();
  newGameStart('challenge'); closeModals(); tab = 'hoy'; renderPanel(); updateHud();   // desafío del día
  CHAL_TWISTS.forEach(t => { tr(t.n); tr(t.d); });
  S.challenge.score = challengeScore(); S.challenge.best = 100; S.challenge.newBest = false; phase = 'challengeEnd'; renderPanel();
  S.challenge.newBest = true; renderPanel(); act('copyResult'); tr('Copiado.'); tr('No se pudo copiar.');
  phase = 'modes'; renderPanel();
  for (let i = 0; i < CHAPTERS.length; i++) {
    newGameStart('campaign', i);
    const ch = CHAPTERS[i];
    [...ch.intro, ...ch.outro, ...(ch.beats || []).flatMap(b => b.lines)].forEach(l => { tr(l.t); tr(CHARS[l.who].n); });
    tab = 'hoy'; renderPanel();
    for (const id of ch.regulars || []) { const g = REGULARS[id]; tr(g.happy); tr(g.miss); tr(g.reward); regularReward(g); closeModals(); }
    S.chapterDone = 'win'; S.chapterStars = 2; phase = 'chapter'; renderPanel();
    S.chapterDone = 'fail'; renderPanel();
  }
  return [...I18N_MISS];
}

// ---------- Mono loco: botones visibles al azar, toques, teclas e idioma; chequea invariantes ----------
function monkey({ steps, seed }) {
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const pickR = a => a[Math.floor(rand() * a.length)];
  const visible = el => el.offsetParent !== null && !el.disabled;
  localStorage.clear(); CFG.muted = true;
  const bad = [];
  for (let i = 0; i < steps && bad.length === 0; i++) {
    const r = rand(); let what = '';
    try {
      if (r < 0.45) {
        const scope = modal ? modalEl : overlay === 'edit' ? $('editbar') : document;
        const bs = [...scope.querySelectorAll('button')].filter(visible).filter(x => !['export', 'import', 'wipe'].includes(x.dataset.a));
        if (bs.length) { const bt = pickR(bs); what = 'botón ' + (bt.dataset.a || bt.dataset.m || bt.dataset.ed || bt.id); bt.click(); }
      } else if (r < 0.6) {
        const rc = cv.getBoundingClientRect(), x = rc.left + rand() * rc.width, y = rc.top + rand() * rc.height;
        what = 'toque';
        for (const t of ['pointermove', 'pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerType: 'mouse', isPrimary: true }));
      } else if (r < 0.68) {
        const code = pickR(['Space', 'Digit1', 'Digit2', 'Digit3', 'KeyT', 'Escape']);
        what = 'tecla ' + code; document.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
      } else if (r < 0.7) { what = 'idioma'; setLang(pickR(['es', 'en'])); }
      else if (r < 0.73 && phase === 'morning') { what = 'plata'; S.cash += 500; if (missingToOpen().length && rand() < 0.5) { what = 'construir'; quickBuild(); } }
      else if (r < 0.78 && phase === 'morning' && !modal && !overlay) { what = 'abrir'; act('open'); }
      else if (r < 0.8 && phase === 'report' && !modal) { what = 'seguir'; act('next'); }
      else {
        what = 'tiempo';
        if (phase === 'title' && R && !gameActive) attractTick(0.05);
        for (let k = 0; k < 120 && phase === 'day' && !paused; k++) update(0.05 * Math.max(1, speed));
        if (phase === 'day' && paused && !modal && rand() < 0.3) togglePause();
      }
      draw(); updateHud();
    } catch (e) { bad.push(`excepción en el paso ${i} [${what}] (${phase}): ${e.message}`); }
    if (S && gameActive) {
      if (!Number.isFinite(S.cash)) bad.push('caja inválida: ' + S.cash);
      if (!(S.rep >= 0 && S.rep <= 5)) bad.push('reputación fuera de rango: ' + S.rep);
      for (const k in S.stock) if (stockQty(k) < 0) bad.push('stock negativo de ' + k);
    }
    if (R && phase === 'day' && gameActive) {
      if (R.t > DAY_LEN + 400) bad.push('la jornada no termina');
      if (R.queue.some(q => !R.customers.includes(q)) || R.seats.some(s => s.occ && !R.customers.includes(s.occ))) bad.push('cliente fantasma');
      if (R.ovens.some(o => o.reserved < 0 || o.slots.length > OVEN_SLOTS)) bad.push('horno inconsistente');
    }
  }
  return bad;
}

// ---------- Bot de campaña: tiene que ganar los 5 capítulos ----------
function campaignBot() {
  CFG.tutorial = false;
  const out = [];
  function morning() {
    closeModals();
    if (missingToOpen().length) {
      act('build', 'local'); act('build', 'mostrador'); act('oven'); act('fridge'); endPeek();
      act('tables'); act('tables');
    }
    const fc = forecast(), tot = Object.values(fc.use).reduce((x, y) => x + y, 0);
    if (tot > capacity() * 0.9 && S.fridge < 2 && S.cash > FRIDGE[S.fridge + 1].cost + 150) act('fridge');
    act('restock');
    const reserve = 120 + S.staff.reduce((a, c) => a + c.wage, 0), can = c => S.cash - c > reserve, ch = curChapter();
    for (const id of ch.regulars || []) {
      const k = REGULARS[id].likes;
      if (!S.ings.includes(k) && can(ING[k].sup || 0)) act('supplier', k);
      if (S.ings.includes(k) && !S.menu.some(m => m.ing[k]) && S.menu.length < MENU_MAX) { DRAFT.tops = [k]; DRAFT.name = ''; act('createRecipe'); }
    }
    if (!S.learned.includes('fuga') && can(150)) act('learn', 'fuga');
    if (S.staff.length < 2 && S.candidates.length) act('hire', 0);
    if (S.ovens < 2 && can(450)) act('oven');
    if (S.waiters < 1 && can(100)) act('hireW');
    if (ch.goals.some(g => g.k === 'amb')) for (const t of ['planta', 'farol', 'rocola', 'planta', 'farol']) if (ambiance() < 8 && can(ITEMS[t].cost + 150)) { const it = autoPlace(t); if (it && spend(ITEMS[t].cost)) S.layout.push(it); }
    if (S.decor < 1 && can(350)) act('decor');
    if (!S.wood && S.cash > 2200) act('wood');
    if (S.staff.length < 3 && S.cash > 1500 && S.candidates.length) act('hire', 0);
    if (S.ovens < 3 && can(500)) act('oven');
    if (S.registers < 2 && S.ovens >= 3 && lastReport && lastReport.lostFull > 5 && can(REGISTER_COST + 400)) act('register');   // solo si la fila se llenó
    for (const k of neededIngs()) { let n = 0; while (stockQty(k) < 30 && S.cash > 40 && n++ < 5) act('ing', k + ':10'); }
    buildRuntime(); act('open');
  }
  for (let chi = 0; chi < CHAPTERS.length; chi++) {
    newGameStart('campaign', chi);
    let guard = 0;
    while (phase !== 'chapter' && phase !== 'over' && guard++ < 30) {
      morning();
      let t = 0;
      while (phase === 'day' && t++ < 40000) {
        closeModals(); update(0.05);
        if (t % 20 === 0 && phase === 'day') {
          for (let ti = 0; ti < R.tables.length; ti++) if (tableDirty(ti) && !S.waiters) cleanTable(ti, true);
          const c = R.customers.filter(canTouch).sort((a, z) => a.pat / a.maxPat - z.pat / z.maxPat)[0];
          if (c && c.pat / c.maxPat < 0.3 && R.faina <= 0) giveFaina(c);
        }
      }
      closeModals(); if (phase === 'report') act('next');
    }
    out.push({ cap: chi + 1, res: S.chapterDone || phase, day: S.day, stars: S.chapterStars });
    closeModals();
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();
  const fails = [];
  const page = async lang => {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(URL(lang));
    await p.waitForTimeout(300);
    // ayudante común: cerrar diálogos tocando el primer botón habilitado
    await p.evaluate(() => {
      window.closeModals = () => { let g = 0; while (modal && g++ < 30) modalEl.querySelector('button:not([disabled])').click(); };
      // arma lo básico con los mismos botones que usa el jugador (más plata para que alcance siempre)
      window.quickBuild = () => { S.cash += 2000; act('build', 'local'); act('build', 'mostrador'); act('oven'); act('fridge'); endPeek(); act('restock'); };
      CFG.muted = true; CFG.tutorial = false;
    });
    return p;
  };
  const check = (name, ok, detail) => { console.log(`${ok ? '✔' : '✘'} ${name}${detail ? ' — ' + detail : ''}`); if (!ok) fails.push(name); };

  let p = await page('es');
  for (const [name, [fn, cond]] of Object.entries(EDGE)) {
    const r = await p.evaluate(`(() => { try { CFG.tutorial = false; return (${fn.toString()})(); } catch (e) { return { excepcion: e.message }; } })()`);
    check('borde: ' + name, !r.excepcion && cond(r), r.excepcion || '');
  }
  check('borde: sin errores en la página', !p.errs.length, p.errs.slice(0, 3).join(' | '));
  await p.close();

  p = await page('en');
  const miss = await p.evaluate(i18nTour);
  check('traducciones al inglés completas', !miss.length && !p.errs.length, miss.slice(0, 5).join(' | ') + p.errs.slice(0, 3).join(' | '));
  await p.close();

  for (const [lang, seed] of [['es', 1], ['en', 2]]) {
    p = await page(lang);
    const bad = await p.evaluate(monkey, { steps: 1500, seed });
    check(`mono loco (${lang}, semilla ${seed})`, !bad.length && !p.errs.length, bad.slice(0, 3).concat(p.errs.slice(0, 3)).join(' | '));
    await p.close();
  }

  if (LONG) {
    p = await page('es');
    const res = await p.evaluate(campaignBot);
    for (const c of res) check(`campaña: capítulo ${c.cap}`, c.res === 'win', `${c.res} en el día ${c.day}, ★${c.stars || 0}`);
    await p.close();
  }

  await browser.close();
  console.log(fails.length ? `\n${fails.length} prueba(s) fallaron.` : '\nTodo OK.');
  process.exit(fails.length ? 1 : 0);
})();
