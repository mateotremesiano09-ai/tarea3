'use strict';
/* =========================================================
   Desafío del día: 5 jornadas con el mismo escenario para todos los que
   juegan esa fecha (giro, estación, clima, noticias y tema del concurso
   salen de una semilla con la fecha). Se guarda aparte de la partida.
   ========================================================= */

const challengeSeed = (date = dateKey()) => Number(date.replace(/-/g, '')) % 2147483647;
const todayTwist = () => CHAL_TWISTS[Math.floor(seededRng(challengeSeed())() * CHAL_TWISTS.length)];
const numStr = n => Math.round(n).toLocaleString(LANG === 'es' ? 'es-UY' : 'en-US');

function challengeSetup(s) {
  const date = dateKey(), seed = challengeSeed(date), rng = seededRng(seed);
  const pickS = a => a[Math.floor(rng() * a.length)];
  const twist = pickS(CHAL_TWISTS), season = Math.floor(rng() * SEASONS.length), theme = pickS(CONTEST_THEMES);
  s.mode = 'challenge'; s.chapter = -1;
  s.challenge = { seed, date, twist: twist.id, season, theme: theme.id, plan: [], cash0: 0 };
  // arranca con lo básico armado: el desafío es atender bien, no construir
  s.built = { local: true, mostrador: true }; s.ovens = 1; s.fridge = 0; s.cash = 1500;
  s.layout = DEFAULT_TABLES.slice(0, 2).map(([c, r]) => ({ t: 'mesa', c, r }));
  s.learned.push('fuga'); s.menu.push(classicRecipe('fuga'));
  if (twist.id === 'lluvia') { s.delivery = true; s.motos = 1; }
  if (twist.id === 'copa') { const it = autoPlace('tele'); if (it) s.layout.push(it); }
  if (twist.id === 'pepino') s.rival = { name: 'Don Pepino', rep: 3.8 };
  if (twist.id === 'chico') { s.cash = 900; s.layout = s.layout.slice(0, 1); }
  // el plan de los 5 días (igual para todos): clima según la estación, noticia e ingrediente de moda
  const fixed = { cruceros: 'crucero', criticos: 'critico', copa: 'partido' }[twist.id], pool = NEWS.filter(e => !e.rival || s.rival);
  for (let d = 0; d < CHAL_DAYS; d++) {
    const weather = twist.id === 'lluvia' ? 'lluvia' : rollWeather(d + 1, rng);
    const event = fixed || (d > 0 && rng() < 0.45 ? pickS(pool).id : null);
    s.challenge.plan.push({ weather, event, trend: rng() < 0.7 ? pickS(TOPS) : null });
  }
  s.challenge.cash0 = s.cash;
}
function cleanChallenge(c) {
  if (!c || typeof c !== 'object' || !Number.isFinite(c.seed) || !CHAL_TWISTS.some(t => t.id === c.twist) || !Array.isArray(c.plan) || c.plan.length < CHAL_DAYS) return null;
  const plan = c.plan.slice(0, CHAL_DAYS).map(p => ({
    weather: WEATHER.some(w => w.id === (p && p.weather)) ? p.weather : 'sol',
    event: NEWS.some(e => e.id === (p && p.event)) ? p.event : null,
    trend: TOPS.includes(p && p.trend) ? p.trend : null,
  }));
  return {
    seed: Math.floor(c.seed), date: String(c.date || '').slice(0, 10), twist: c.twist, season: clamp(Math.floor(finite(c.season, 0)), 0, SEASONS.length - 1),
    theme: CONTEST_THEMES.some(t => t.id === c.theme) ? c.theme : CONTEST_THEMES[0].id, plan, cash0: finite(c.cash0, 1500),
  };
}
// Puntaje: lo que ganaste en las 5 jornadas + la reputación + las pizzas vendidas
function challengeScore() {
  const profit = Math.round(S.cash - S.challenge.cash0), rep = Math.round(S.rep * 300), sold = S.sold * 2;
  return { profit, rep, sold, total: Math.max(0, profit + rep + sold) };
}
function finishChallenge() {
  const sc = challengeScore(), rec = dailyRecord(), date = S.challenge.date, same = rec.date === date, prevBest = same ? rec.best || 0 : 0;
  const out = { date, best: Math.max(prevBest, sc.total), plays: (same ? rec.plays || 0 : 0) + 1, allBest: Math.max(rec.allBest || 0, sc.total), done: true };
  try { localStorage.setItem(DAILY_KEY, JSON.stringify(out)); } catch (e) { /* sin almacenamiento: el puntaje igual se muestra */ }
  S.challenge.score = sc; S.challenge.best = out.best; S.challenge.newBest = sc.total > prevBest;
  checkAch();
  dropSave(CHAL_KEY);
  gameActive = false;
  phase = 'challengeEnd';
  flash();
  SFX.fanfare();
  renderPanel();
}
function screenChallengeEnd() {
  const c = S.challenge, sc = c.score, tw = CHAL_TWISTS.find(t => t.id === c.twist);
  return `<h1>${tr('Desafío terminado')}</h1>
    <p class="center muted">${tr('Desafío del {d}', { d: c.date })} · ${tr(tw.n)}</p>
    <table class="rep">
      ${lastReport ? `<tr><td>${tr('Resultado del último día')}</td><td class="${lastReport.net >= 0 ? 'good' : 'bad'}">${fmt(lastReport.net)}</td></tr>` : ''}
      <tr><td>${tr('Ganancia en {n} días', { n: CHAL_DAYS })}</td><td class="${sc.profit >= 0 ? 'good' : 'bad'}">${fmt(sc.profit)}</td></tr>
      <tr><td>${tr('Reputación ({r} estrellas x 300)', { r: S.rep.toFixed(2) })}</td><td class="good">+${numStr(sc.rep)}</td></tr>
      <tr><td>${tr('Pizzas vendidas ({n} x 2)', { n: S.sold })}</td><td class="good">+${numStr(sc.sold)}</td></tr>
      <tr><td><b>${tr('Puntaje')}</b></td><td class="gold"><b>${numStr(sc.total)}</b></td></tr>
    </table>
    <p class="center ${c.newBest ? 'gold' : 'muted'}">${c.newBest ? tr('¡Nuevo récord del día!') : tr('Tu mejor puntaje de hoy: {p}', { p: numStr(c.best) })}</p>
    <p class="center muted">${tr('Mañana hay un desafío nuevo. Compartí tu puntaje en los comentarios del juego.')}</p>
    <div class="menu-btns">${btn('copyResult', '', tr('Copiar resultado'), false, 'big')}${btn('playChallenge', '', tr('Jugarlo de nuevo'))}${btn('title', '', tr('Menú principal'))}</div>`;
}
// Fila del desafío en la pantalla de modos
function challengeRow() {
  const tw = todayTwist(), rec = dailyRecord(), today = rec.date === dateKey(), saved = loadSave(CHAL_KEY);
  const going = saved && saved.challenge && saved.challenge.date === dateKey();
  return `<h2>${tr('Desafío del día')}</h2>
    <div class="row"><div class="grow"><b>${tr(tw.n)}</b> <span class="muted">— ${tr(tw.d)}</span><br>
      <span class="muted">${tr('{n} jornadas con el mismo escenario para todos los que juegan hoy. No toca tu partida guardada.', { n: CHAL_DAYS })}${today ? ' · ' + tr('Tu mejor puntaje de hoy: {p}', { p: numStr(rec.best || 0) }) : ''}</span></div>
      <div class="btns">${going ? btn('continue', 'chal', tr('Continuar (día {d})', { d: saved.day }), false, 'on') : ''}${btn('playChallenge', '', going ? tr('Empezar de nuevo') : tr('Jugar'), false, going ? '' : 'on')}</div></div>`;
}
// Tarjeta de la pestaña Hoy durante el desafío (en lugar de la meta del modo libre)
function challengeCard() {
  const c = S.challenge, tw = CHAL_TWISTS.find(t => t.id === c.twist), sc = challengeScore();
  return `<h3>${tr('Desafío del día')}</h3>
    <div class="card"><b>${tr(tw.n)}</b> <span class="muted">— ${tr(tw.d)}</span><br>
      ${tr('Día {d} de {t}', { d: S.day, t: CHAL_DAYS })} · ${tr('Puntaje hasta ahora: {p}', { p: numStr(sc.total) })}
      <br><span class="muted">${tr('El puntaje suma la ganancia, la reputación (x 300) y las pizzas vendidas (x 2). El último día hay concurso de pizzas.')}</span></div>`;
}
// Copia al portapapeles; si el navegador no deja (por ejemplo dentro de un iframe), usa el método viejo
function copyText(text) {
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    toast(ok ? tr('Copiado.') : tr('No se pudo copiar.'));
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast(tr('Copiado.')), fallback);
  else fallback();
}
// Acciones del desafío (las llama act())
function challengeAct(a) {
  if (a === 'playChallenge') {
    const saved = loadSave(CHAL_KEY), going = saved && saved.challenge && saved.challenge.date === dateKey() && phase !== 'challengeEnd';
    const go = () => newGameStart('challenge');
    if (going) openModal({ title: tr('¿Empezar de nuevo?'), html: tr('Se pierde el desafío que tenés empezado (día {d}).', { d: saved.day }), buttons: [{ label: tr('Sí, empezar de nuevo'), cls: 'danger', fn: go }, { label: tr('Cancelar') }] });
    else go();
    return true;
  }
  if (a === 'copyResult') {
    const c = S && S.challenge;
    if (c && c.score) copyText(tr('Pizzería Pixel · Desafío del {d} ({t}): {p} puntos', { d: c.date, t: tr(CHAL_TWISTS.find(x => x.id === c.twist).n), p: numStr(c.score.total) }) + (ITCH_URL ? ' · ' + ITCH_URL : ''));
    return true;
  }
  return false;
}
