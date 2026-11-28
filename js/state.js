'use strict';
/* =========================================================
   Estado de la partida: creación, guardado/migración,
   recetas, insumos, economía, logros
   ========================================================= */

let S = null;            // estado persistente (se guarda)
let R = null;            // runtime de la jornada (no se guarda, salvo un resumen en S.dayRun)
let phase = 'title';     // title | help | options | modes | morning | day | report | win | over | chapter
let tab = 'hoy';
let paused = false, speed = 1;
let overlay = null;      // paneles abiertos sobre la jornada/mañana: null | 'urgent' | 'options' | 'edit'
let modal = null;        // { title, html, buttons: [{ label, fn, cls, dis }] }
let lastReport = null;
let backPhase = 'title';
let gameActive = false;  // false en la pantalla de título (S es solo decorativo)

const DEFAULT_TABLES = [[0, 8], [4, 8], [0, 11], [4, 11], [9, 8], [9, 11], [13, 8], [13, 11]];

function makeCook(taken = []) {
  const speedV = +rnd(0.8, 1.3).toFixed(2), stamina = +rnd(0.8, 1.4).toFixed(2);
  const free = COOK_NAMES.filter(n => !taken.includes(n));
  return {
    name: pick(free.length ? free : COOK_NAMES), owner: false, speed: speedV, stamina,
    wage: Math.round(16 + (speedV - 0.8) * 36 + (stamina - 0.8) * 18), made: 0,
  };
}
const classicRecipe = (id, price) => ({ id, n: PZ[id].n, ing: { ...PZ[id].ing }, price: price != null ? price : PZ[id].base, classic: true });

function newGame() {
  const s = {
    v: SAVE_VERSION, mode: 'free', chapter: -1, day: 1, cash: START_BUDGET, rep: 2.5,
    built: { local: false, mostrador: false },   // terreno vacío: horno, heladera y mesas también se compran
    ovens: 0, wood: false, trained: false, decor: 0, fridge: -1, area: 0, registers: 1,
    layout: [],
    delivery: false, motos: 0, waiters: 0, branches: 0,
    staff: [{ name: 'Vos', owner: true, speed: 1, stamina: 1, wage: 0, made: 0 }],
    candidates: [],
    menu: [classicRecipe('muzza')], learned: ['muzza'], ings: START_INGS.slice(), nextRid: 1, created: 0, anana: 0,
    stock: {}, market: {}, weather: 'sol', nextWeather: null, trend: null, event: null, marketing: 0,
    rival: null, loan: null,
    totalSales: 0, sold: 0, delivered: 0, cleaned: 0, maxRank: 0,
    debtDays: 0, wasInRed: false, won: false,
    bought: 0, spoiled: {}, lastUse: {}, useToday: {}, lastMiss: {}, missToday: {}, demand: [],
    history: [], ach: {}, hints: {}, regulars: {}, flags: {}, yday: { sold: {}, rej: {} }, bestDay: 0, chapterDone: null, chapterStars: 0, dayRun: null,
    contest: null, contestWins: 0, challenge: null,
  };
  for (const k in ING) s.stock[k] = [];
  return s;
}

const cleanName = v => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 22);
// Para leer partidas guardadas (o importadas a mano): todo lo que no sea un número válido se descarta
const finite = (v, def) => (typeof v === 'number' && isFinite(v) ? v : def);
function numMap(v, keys = null) {   // keys: solo esas claves (p. ej. ingredientes que existen)
  const out = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, x] of Object.entries(v)) if (typeof x === 'number' && isFinite(x) && (!keys || keys.includes(k))) out[k] = x;
  return out;
}
const ingMap = v => numMap(v, Object.keys(ING));
const cleanCook = c => ({
  name: cleanName(c.name) || 'Cocinero', owner: false,
  speed: clamp(finite(c.speed, 1), 0.5, 2), stamina: clamp(finite(c.stamina, 1), 0.5, 2),
  wage: Math.max(0, Math.round(finite(c.wage, 30))), made: Math.max(0, Math.floor(finite(c.made, 0))),
});
// Jornada que quedó a medias: solo se aceptan números válidos (si no, se arranca la mañana de nuevo)
function cleanDayRun(r) {
  if (!r || typeof r !== 'object' || !(finite(r.t, -1) >= 0) || !r.st || typeof r.st !== 'object') return null;
  const st = {};
  for (const [k, v] of Object.entries(r.st)) {
    if (typeof v === 'number') { if (isFinite(v)) st[k] = v; }
    else if (k === 'events') st.events = Array.isArray(v) ? v.filter(x => typeof x === 'string').map(x => x.slice(0, 80)).slice(0, 20) : [];
    else if (k === 'sold' || k === 'rej' || k === 'types') st[k] = numMap(v);
  }
  const plan = Array.isArray(r.regPlan) ? r.regPlan.filter(x => x && typeof x.id === 'string' && isFinite(x.at)).map(x => ({ id: x.id, at: x.at, done: !!x.done })) : null;
  return {
    t: Math.min(finite(r.t, 0), DAY_LEN + 60), st, pending: Math.max(0, finite(r.pending, 0)),
    criticAt: finite(r.criticAt, -1), criticSpawned: !!r.criticSpawned, midAt: finite(r.midAt, -1), midDone: !!r.midDone, bulkFail: !!r.bulkFail, regPlan: plan,
  };
}

// Valida y migra datos guardados (v1, v2 o v3). Devuelve un estado sano o null.
function normalize(d) {
  if (!d || typeof d !== 'object' || typeof d.day !== 'number' || typeof d.cash !== 'number' || !isFinite(d.cash)) return null;
  const s = newGame();
  const num = (v, def) => (typeof v === 'number' && isFinite(v) ? v : def);
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const int = (v, def, a, b) => clamp(Math.floor(num(v, def)), a, b);
  for (const k of ['day', 'cash', 'rep', 'totalSales', 'sold', 'delivered', 'cleaned', 'maxRank', 'bought', 'nextRid', 'created', 'anana', 'contestWins']) s[k] = num(d[k], s[k]);
  s.contest = cleanContest(d.contest);
  for (const k of ['wood', 'trained', 'delivery', 'won', 'wasInRed']) s[k] = !!d[k];
  s.day = Math.max(1, Math.floor(s.day));
  s.rep = clamp(s.rep, 0, 5);
  // Partidas de antes del terreno (v1-v3): ya tenían el local, el mostrador, un horno y la heladera
  const legacy = !d.built || typeof d.built !== 'object';
  s.built = { local: legacy || !!d.built.local, mostrador: legacy || !!d.built.mostrador };
  s.ovens = int(d.ovens, legacy ? 1 : 0, legacy ? 1 : 0, 4);
  s.decor = int(d.decor, 0, 0, 3);
  s.registers = int(d.registers, 1, 1, 2);
  s.fridge = int(d.fridge, legacy ? 0 : -1, legacy ? 0 : -1, 2);
  s.motos = s.delivery ? int(d.motos, 1, 1, MAX_MOTOS) : 0;
  s.waiters = int(d.waiters, 0, 0, MAX_WAITERS);
  s.branches = int(d.branches, 0, 0, MAX_BRANCHES);
  s.marketing = int(d.marketing, 0, 0, MARKETING.length - 1);
  s.debtDays = int(d.debtDays, 0, 0, 2);
  s.mode = d.mode === 'campaign' || d.mode === 'challenge' ? d.mode : 'free';
  s.chapter = s.mode === 'campaign' ? int(d.chapter, 0, 0, 99) : -1;
  s.challenge = s.mode === 'challenge' ? cleanChallenge(d.challenge) : null;
  if (s.mode === 'challenge' && !s.challenge) return null;

  // Salón: v3 = muebles en grilla; v1/v2 = cantidad de mesas
  const layout = Array.isArray(d.layout)
    ? d.layout.filter(i => i && ITEMS[i.t]).map(i => ({ t: i.t, c: Math.floor(num(i.c, -1)), r: Math.floor(num(i.r, -1)) }))
    : null;
  s.area = int(d.area, 0, 0, AREA.length - 1);
  if (layout && layoutProblem(layout, s.area) === null) s.layout = layout;
  else {
    const n = layout ? layout.filter(i => i.t === 'mesa').length : int(d.tables, 2, 0, 8);
    s.layout = DEFAULT_TABLES.slice(0, n).map(([c, r]) => ({ t: 'mesa', c, r }));
    s.area = Math.max(s.area, n <= 4 ? 0 : n <= 6 ? 1 : 2);
  }

  // Recetas: v3 = menú propio; v1/v2 = clásicas desbloqueadas con precio
  s.menu = [];
  if (Array.isArray(d.menu)) {
    for (const m of d.menu.slice(0, MENU_MAX)) {
      if (!m || typeof m !== 'object' || !m.ing || typeof m.ing !== 'object') continue;
      const ing = {};
      for (const k in m.ing) if (ING[k]) ing[k] = clamp(Math.floor(num(m.ing[k], 1)), 1, 3);
      if (!ing.masa || !ing.queso) continue;
      const classic = !!m.classic && !!PZ[m.id];
      const rec = { id: String(m.id).slice(0, 12), n: cleanName(m.n) || 'Pizza', ing, price: 0, classic };
      if (classic) { rec.ing = { ...PZ[m.id].ing }; rec.n = PZ[m.id].n; }
      rec.price = clamp(Math.round(num(m.price, suggested(rec))), 1, suggested(rec) * 3);
      if (!s.menu.some(x => x.id === rec.id)) s.menu.push(rec);
    }
  } else if (Array.isArray(d.unlocked)) {
    for (const id of d.unlocked) if (PZ[id] && !s.menu.some(x => x.id === id)) s.menu.push(classicRecipe(id, clamp(Math.round(num(d.prices && d.prices[id], PZ[id].base)), 1, PZ[id].base * 3)));
  }
  if (!s.menu.length) s.menu = [classicRecipe('muzza')];
  s.learned = [...new Set((Array.isArray(d.learned) ? d.learned : []).concat(s.menu.filter(m => m.classic).map(m => m.id)).filter(id => PZ[id]))];
  if (!s.learned.includes('muzza')) s.learned.unshift('muzza');
  s.ings = [...new Set(START_INGS.concat(Array.isArray(d.ings) ? d.ings.filter(k => ING[k]) : [], ...s.menu.map(m => Object.keys(m.ing))))];
  s.nextRid = Math.max(1, Math.floor(s.nextRid));

  // Stock: v1 = números, v2/v3 = lotes con edad
  for (const k in ING) {
    const v = d.stock && d.stock[k];
    if (typeof v === 'number') s.stock[k] = v > 0 ? [{ q: Math.floor(v), age: 0 }] : [];
    else if (Array.isArray(v)) s.stock[k] = v.map(l => ({ q: Math.floor(num(l && l.q, 0)), age: Math.max(0, Math.floor(num(l && l.age, 0))) })).filter(l => l.q > 0);
    else s.stock[k] = [];
  }

  // Personal: v1 = un número de cocineros
  if (Array.isArray(d.staff) && d.staff.length) {
    s.staff = d.staff.slice(0, MAX_COOKS).filter(c => c && typeof c === 'object').map(c => ({ ...cleanCook(c), owner: !!c.owner }));
    if (!s.staff.length) s.staff = newGame().staff;
  } else if (typeof d.cooks === 'number') {
    for (let i = 1; i < clamp(Math.floor(d.cooks), 1, MAX_COOKS); i++) s.staff.push(makeCook(s.staff.map(c => c.name)));
  }
  s.candidates = Array.isArray(d.candidates) ? d.candidates.filter(c => c && typeof c === 'object').slice(0, 3).map(cleanCook) : [];

  for (const k of ['ach', 'hints', 'flags']) s[k] = obj(d[k]);
  for (const k of ['lastUse', 'useToday', 'spoiled', 'lastMiss', 'missToday']) s[k] = ingMap(d[k]);
  s.regulars = numMap(d.regulars);
  s.yday = { sold: numMap(d.yday && d.yday.sold), rej: numMap(d.yday && d.yday.rej) };
  s.bestDay = Math.max(0, Math.floor(num(d.bestDay, 0)));
  s.chapterDone = d.chapterDone === 'win' || d.chapterDone === 'fail' ? d.chapterDone : null;
  s.chapterStars = clamp(Math.floor(num(d.chapterStars, 0)), 0, 3);
  s.demand = Array.isArray(d.demand) ? d.demand.filter(x => x && typeof x === 'object').slice(-3).map(ingMap) : [];
  s.history = Array.isArray(d.history) ? d.history.filter(h => h && Number.isFinite(h.day)).slice(-60).map(h => ({
    day: Math.floor(h.day), net: num(h.net, 0), rep: clamp(num(h.rep, 0), 0, 5), served: Math.max(0, num(h.served, 0)), lost: Math.max(0, num(h.lost, 0)), cash: num(h.cash, 0),
  })) : [];
  s.loan = d.loan && num(d.loan.left, 0) > 0 ? { amount: Math.max(0, num(d.loan.amount, 0)), pay: Math.max(0, num(d.loan.pay, 0)), left: int(d.loan.left, 1, 1, LOAN_DAYS * 3) } : null;
  s.rival = d.rival && typeof d.rival.rep === 'number' ? { name: cleanName(d.rival.name) || 'Don Pepino', rep: clamp(d.rival.rep, 0, 5) } : null;

  const evId = d.event && typeof d.event === 'object' ? d.event.id : d.event;   // la v1 guardaba el objeto
  s.event = NEWS.some(e => e.id === evId) ? evId : null;
  s.weather = WEATHER.some(w => w.id === d.weather) ? d.weather : 'sol';
  s.nextWeather = WEATHER.some(w => w.id === d.nextWeather) ? d.nextWeather : null;
  s.trend = TOPS.includes(d.trend) ? d.trend : null;   // en la v2 era una receta
  s.maxRank = Math.max(Math.floor(s.maxRank), rankIdx(s.totalSales));

  const mk = obj(d.market);
  if (Object.keys(ING).every(k => typeof mk[k] === 'number' && mk[k] > 0)) s.market = mk; else rollMarket(s);
  if (!s.candidates.length) s.candidates = [makeCook(), makeCook(), makeCook()];
  s.dayRun = cleanDayRun(d.dayRun);
  s.v = SAVE_VERSION;
  return s;
}

// ---------- Guardado ----------
// El desafío del día se guarda aparte: jugarlo no pisa la partida de la campaña o del modo libre
const saveKey = () => (S && S.mode === 'challenge' ? CHAL_KEY : SAVE_KEY);
let saveWarned = false;
function save() {
  if (!gameActive) return false;
  try { localStorage.setItem(saveKey(), JSON.stringify(S)); return true; } catch (e) {
    // navegador sin almacenamiento (modo privado, disco lleno): avisar una vez en vez de perder la partida en silencio
    if (!saveWarned) { saveWarned = true; toast(tr('No se pudo guardar en este navegador. Usá Opciones › Exportar para no perder la partida.')); }
    return false;
  }
}
// Guarda también el progreso de la jornada en curso (evita repetir días recargando la página)
function persist() {
  if (!gameActive || !S) return;
  if (phase === 'day' && R) {
    const pending = R.orders.concat(R.delivOrders).filter(o => o.kind !== 'bulk' && !o.done && !o.cancel);
    const inKitchen = R.cooks.map(k => k.order).concat(...R.ovens.map(o => o.slots.map(s => s.order)))
      .filter(o => o && o.kind === 'walk' && !o.done && !o.cancel);
    const paid = [...new Set(pending.concat(inKitchen))].reduce((a, o) => a + o.price, 0);
    S.dayRun = {
      t: R.t, st: R.st, pending: paid, criticAt: R.criticAt, criticSpawned: R.criticSpawned,
      midAt: R.midAt, midDone: R.midDone, bulkFail: !!(R.bulk && !R.bulk.over), regPlan: R.regPlan || null,
    };
  } else S.dayRun = null;
  save();
}
function loadSave(key = SAVE_KEY) {
  try { const raw = localStorage.getItem(key); return raw ? normalize(JSON.parse(raw)) : null; } catch (e) { return null; }
}
function dropSave(key = saveKey()) { try { localStorage.removeItem(key); } catch (e) { /* almacenamiento bloqueado */ } }
function exportSave() {
  persist();
  const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `pizzeria-pixel-dia-${S.day}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function importSave(file, done) {
  const fr = new FileReader();
  fr.onload = () => { let s = null; try { s = normalize(JSON.parse(fr.result)); } catch (e) { s = null; } done(s); };
  fr.onerror = () => done(null);
  fr.readAsText(file);
}

// ---------- Recetas ----------
const recName = m => (m.classic ? tr(m.n) : m.n);   // los nombres propios no se traducen
const recTops = rec => Object.keys(rec.ing).filter(k => !ING[k].base);
const getRecipe = id => (S && S.menu.find(x => x.id === id)) || PZ[id] || PZ.muzza;
const ingCostOf = rec => Object.entries(rec.ing).reduce((a, [k, q]) => a + ING[k].p * q, 0);
const ingCost = id => ingCostOf(getRecipe(id));
const suggested = rec => (rec.classic && PZ[rec.id] ? PZ[rec.id].base : Math.round(3 + ingCostOf(rec) * 2.4 + recTops(rec).length * 0.5));
const cookTime = rec => (rec.classic && PZ[rec.id] ? PZ[rec.id].time : 5 + recTops(rec).length * 0.7);
// Cuánto le gusta una receta a un tipo de cliente (≈ -2 a 3)
function appeal(rec, type) {
  const tops = recTops(rec);
  let a = 0.3 + ((rec.classic && PZ[rec.id] && PZ[rec.id].bonus) || 0);
  for (const k of tops) a += (ING[k].like[type] || 0) * 0.45;
  if (tops.length > 3) a -= (tops.length - 3) * 0.3;   // demasiadas cosas arriba
  if (S.trend && rec.ing[S.trend]) a += 0.4;
  const se = curSeason();
  if (se && rec.ing[se.ing]) a += 0.25;   // lo que pide la estación
  return a;
}
// Cuánto le gusta una receta a un tipo de cliente: 4 = le encanta, 3 = le gusta, 2 = le da igual, 1 = no le gusta
const appealLevel = a => (a >= 1.2 ? 4 : a >= 0.6 ? 3 : a >= 0 ? 2 : 1);
const APPEAL_TXT = ['', 'No le gusta', 'Le da igual', 'Le gusta', 'Le encanta'];

// ---------- Salón ----------
const tablesCount = () => S.layout.filter(i => i.t === 'mesa').length;
const ambiance = () => S.layout.reduce((a, i) => a + ITEMS[i.t].amb, 0);
const hasItem = t => S.layout.some(i => i.t === t);

// ---------- Clima, noticias y mercado ----------
const curWeather = () => WEATHER.find(w => w.id === S.weather) || WEATHER[0];
const curEvent = () => NEWS.find(e => e.id === S.event) || null;
const weatherById = id => WEATHER.find(w => w.id === id) || WEATHER[0];
// Estación del año: solo en el modo libre (la campaña tiene su barrio y su clima)
const seasonOf = day => (!S ? null : S.mode === 'challenge' && S.challenge ? SEASONS[S.challenge.season]
  : S.mode === 'free' ? SEASONS[Math.floor((Math.max(1, day) - 1) / SEASON_LEN) % SEASONS.length] : null);
const curSeason = () => (S ? seasonOf(S.day) : null);
const rollWeather = (day = S.day, rand = Math.random) => {
  const se = seasonOf(day);
  return WEATHER[wpickIdx(WEATHER.map(w => w.w * (se && se.weather[w.id] != null ? se.weather[w.id] : 1)), rand)].id;
};

function rollMarket(s) {
  const ev = NEWS.find(e => e.id === s.event), twist = s.challenge && s.challenge.twist === 'queso' ? { queso: 2 } : {};
  s.market = {};
  for (const k in ING) s.market[k] = rnd(0.85, 1.2) * ((ev && ev.price && ev.price[k]) || 1) * (twist[k] || 1);
}

// Se llama al empezar cada día (fresh = partida nueva, no envejece insumos)
function rollMorning(fresh = false) {
  S.spoiled = fresh ? {} : ageStock();
  const plan = S.challenge && S.challenge.plan[S.day - 1], planNext = S.challenge && S.challenge.plan[S.day];   // desafío: día ya decidido
  S.weather = plan ? plan.weather : S.nextWeather || rollWeather();
  S.nextWeather = planNext ? planNext.weather : rollWeather(S.day + 1);
  S.trend = plan ? plan.trend : Math.random() < 0.7 ? pick(TOPS) : null;
  S.contest = contestToday();
  if (!S.rival && S.day >= 8 && S.mode === 'free') S.rival = { name: 'Don Pepino', rep: 2.2, fresh: true };
  else if (S.rival) { S.rival.fresh = false; S.rival.rep = clamp(S.rival.rep + rnd(-0.02, 0.07) * (S.mode === 'campaign' ? 0.5 : 1), 0, 4.6); }
  const pool = NEWS.filter(e => !e.rival || S.rival);
  const newsW = id => (S.mode === 'campaign' && typeof campaignNewsW === 'function' ? campaignNewsW(id) : 1);
  S.event = plan ? plan.event : S.day > 1 && Math.random() < 0.45 ? pool[wpickIdx(pool.map(e => newsW(e.id)))].id : null;
  S.marketing = 0;
  S.bought = 0;
  S.lastUse = S.useToday || {};
  S.useToday = {};
  S.lastMiss = S.missToday || {};
  S.missToday = {};
  if (!fresh) {   // demanda de los últimos 3 días (usado + faltante) para estimar compras
    const dem = {};
    for (const k in ING) { const v = (S.lastUse[k] || 0) + (S.lastMiss[k] || 0); if (v) dem[k] = v; }
    S.demand = (S.demand || []).concat([dem]).slice(-3);
  }
  rollMarket(S);
  const taken = S.staff.map(c => c.name);
  S.candidates = [0, 1, 2].map(() => { const c = makeCook(taken); taken.push(c.name); return c; });
}

// ---------- Insumos (lotes con vencimiento, FIFO) ----------
const stockQty = k => S.stock[k].reduce((a, l) => a + l.q, 0);
const totalStock = () => Object.keys(ING).reduce((a, k) => a + stockQty(k), 0);
const capacity = () => (S.fridge < 0 ? 0 : FRIDGE[S.fridge].cap);
const spaceLeft = () => Math.max(0, capacity() - totalStock());
const shelfLife = k => ING[k].life + (S.fridge < 0 ? 0 : FRIDGE[S.fridge].life);
function daysLeft(k) {   // días que le quedan al lote más viejo (null si no hay)
  if (!S.stock[k].length) return null;
  return shelfLife(k) - Math.max(...S.stock[k].map(l => l.age));
}
function addStock(k, q) {
  const l = S.stock[k].find(x => x.age === 0);
  if (l) l.q += q; else S.stock[k].push({ q, age: 0 });
}
function takeStock(k, q) {
  S.stock[k].sort((a, b) => b.age - a.age);   // primero lo más viejo
  for (const l of S.stock[k]) { const n = Math.min(l.q, q); l.q -= n; q -= n; if (q <= 0) break; }
  S.stock[k] = S.stock[k].filter(l => l.q > 0);
  return q <= 0;
}
function ageStock() {
  const lost = {};
  for (const k in ING) {
    S.stock[k].forEach(l => l.age++);
    const life = shelfLife(k);
    const bad = S.stock[k].filter(l => l.age > life).reduce((a, l) => a + l.q, 0);
    if (bad) lost[k] = bad;
    S.stock[k] = S.stock[k].filter(l => l.age <= life);
  }
  return lost;
}
const hasStock = (id, n = 1) => Object.entries(getRecipe(id).ing).every(([k, q]) => stockQty(k) >= q * n);
function useIng(k, q) { takeStock(k, q); S.useToday[k] = (S.useToday[k] || 0) + q; }
function consume(id, n = 1) { for (const [k, q] of Object.entries(getRecipe(id).ing)) useIng(k, q * n); }
// Lo que pidieron y no había: sirve para calcular cuánto reponer (solo lo que de verdad faltaba)
function noteMiss(id) {
  for (const [k, q] of Object.entries(getRecipe(id).ing)) if (stockQty(k) < q) S.missToday[k] = (S.missToday[k] || 0) + q;
}
function neededIngs() {
  const set = new Set();
  S.menu.forEach(m => Object.keys(m.ing).forEach(k => set.add(k)));
  return set;
}
const maxPizzas = id => Math.min(...Object.entries(getRecipe(id).ing).map(([k, q]) => Math.floor(stockQty(k) / q)));

// ---------- Economía ----------
const packPrice = (k, mult = 1) => Math.max(1, Math.round(ING[k].p * 10 * S.market[k] * mult));
// Servicios e impuestos por día (el terreno solo paga impuestos; el local, luz, gas y agua)
const rentCost = () => (S.built.local ? 30 : 10) + 15 * Math.max(0, S.ovens - 1) + 5 * Math.max(0, tablesCount() - 2) + AREA[S.area].rent + 15 * S.decor + 10 * Math.max(0, S.fridge);
// Lo mínimo para abrir y cuánto cuesta lo que falta
function missingToOpen() {
  const m = [];
  if (!S.built.local) m.push('local');
  if (!S.built.mostrador) m.push('mostrador');
  if (S.ovens < 1) m.push('horno');
  if (S.fridge < 0) m.push('heladera');
  return m;
}
const MISSING_TXT = { local: 'la obra del local', mostrador: 'el mostrador', horno: 'un horno', heladera: 'una heladera' };
const MISSING_COST = { local: () => BUILD.local.cost, mostrador: () => BUILD.mostrador.cost, horno: () => OVEN_COST[0], heladera: () => FRIDGE[0].cost };
const missingCost = () => missingToOpen().reduce((a, k) => a + MISSING_COST[k](), 0);
const wagesTotal = () => S.staff.reduce((a, c) => a + c.wage, 0) + S.waiters * WAITER_WAGE + S.motos * MOTO_WAGE + (S.registers - 1) * CASHIER_WAGE;
const branchIncome = () => S.branches * Math.round(80 + 50 * S.rep);
const fixedCosts = () => rentCost() + wagesTotal() + (S.loan ? S.loan.pay : 0);
function rankIdx(sales) { let i = 0; RANKS.forEach(([v], j) => { if (sales >= v) i = j; }); return i; }
const rankOf = sales => tr(RANKS[rankIdx(sales)][1]);
const cookLevel = c => Math.min(5, Math.floor(c.made / 50));

// ---------- Logros, rangos y pistas ----------
function unlockAch(id) {
  if (!S || !gameActive || S.ach[id]) return;
  S.ach[id] = S.day;
  const a = ACH.find(x => x.id === id);
  if (a) { toast(tr('Logro: {n}', { n: tr(a.n) })); SFX.fanfare(); confettiT0 = performance.now(); }
}
function checkAch() {
  if (S.sold >= 1) unlockAch('primera');
  if (S.sold >= 100) unlockAch('cien');
  if (S.sold >= 1000) unlockAch('mil');
  if (PIZZAS.every(p => S.learned.includes(p.id))) unlockAch('recetario');
  if (S.created >= 3) unlockAch('chef');
  if (S.anana >= 20) unlockAch('anana');
  if (ambiance() >= 10) unlockAch('ambiente');
  if (S.rep >= 4) unlockAch('estrella4');
  if (S.rep >= 4.8) unlockAch('estrella5');
  if (S.delivered >= 50) unlockAch('delivery');
  if (S.cleaned >= 30) unlockAch('limpieza');
  if (S.cash >= 10000) unlockAch('rico');
  if (S.branches >= 1) unlockAch('sucursal');
  if (S.branches >= 3) unlockAch('imperio');
  if (S.contestWins >= 1) unlockAch('concurso');
  if (S.contestWins >= 3) unlockAch('tricampeon');
  if (S.mode === 'free' && S.day >= 29) unlockAch('estaciones');
  const daily = dailyRecord();   // los del desafío se guardan aparte y se anotan en cualquier partida
  if (daily.done) unlockAch('desafio');
  if ((daily.allBest || 0) >= 2500) unlockAch('record');
}
function dailyRecord() {
  try { const d = JSON.parse(localStorage.getItem(DAILY_KEY)); if (d && typeof d === 'object') return d; } catch (e) { /* nada */ }
  return {};
}
function checkRank() {
  if (!gameActive) return;
  const i = rankIdx(S.totalSales);
  if (i > S.maxRank) { S.maxRank = i; toast(tr('¡Nuevo rango: {n}!', { n: tr(RANKS[i][1]) })); SFX.fanfare(); }
}
function hint(id) {
  if (!CFG.tutorial || !S || !gameActive || S.hints[id] || !HINTS[id]) return false;
  S.hints[id] = true;
  showHint(tr(HINTS[id]));
  return true;
}
