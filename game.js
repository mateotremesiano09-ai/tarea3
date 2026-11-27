'use strict';
/* =========================================================
   PIZZERÍA PIXEL — Tycoon de pizzería en pixel art
   Canvas lógico 320x180 escalado, UI en HTML.
   ========================================================= */

// ---------- Configuración ----------
const W = 320, H = 180;
const DAY_LEN = 120;            // segundos de juego por jornada (11:00 → 23:00)
const OPEN_H = 11, HOURS = 12;
const SAVE_KEY = 'pizzeriaPixel_v1';
const GOAL_CASH = 5000, GOAL_REP = 4;
const QUEUE_MAX = 9;
const OVEN_SLOTS = 2;

const ING = {
  masa:      { n: 'Masa',      p: 1   },
  salsa:     { n: 'Salsa',     p: 0.5 },
  queso:     { n: 'Queso',     p: 1.5 },
  cebolla:   { n: 'Cebolla',   p: 0.5 },
  pepperoni: { n: 'Pepperoni', p: 2   },
  jamon:     { n: 'Jamón',     p: 2   },
  morron:    { n: 'Morrón',    p: 1   },
};
const PIZZAS = [
  { id: 'muzza', n: 'Muzzarella',          base: 8,  time: 6,  unlock: 0,    ing: { masa: 1, salsa: 1, queso: 1 }, tops: [] },
  { id: 'fuga',  n: 'Fugazzeta',           base: 10, time: 7,  unlock: 150,  ing: { masa: 1, queso: 1, cebolla: 1 }, tops: ['#efe6d2'] },
  { id: 'pepe',  n: 'Pepperoni',           base: 12, time: 7,  unlock: 350,  ing: { masa: 1, salsa: 1, queso: 1, pepperoni: 1 }, tops: ['#a93226'] },
  { id: 'jym',   n: 'Jamón y Morrón',      base: 14, time: 8,  unlock: 700,  ing: { masa: 1, salsa: 1, queso: 1, jamon: 1, morron: 1 }, tops: ['#f1948a', '#27ae60'] },
  { id: 'esp',   n: 'Especial de la Casa', base: 20, time: 10, unlock: 1500, ing: { masa: 1, salsa: 1, queso: 2, cebolla: 1, pepperoni: 1, jamon: 1, morron: 1 }, tops: ['#a93226', '#27ae60', '#efe6d2'] },
];
const PZ = Object.fromEntries(PIZZAS.map(p => [p.id, p]));
const OVEN_COST = [0, 250, 500, 900];
const DECOR_COST = [150, 400, 900];
const DECOR_NAME = ['Plantas y macetas', 'Guirnalda de luces', 'Cartel de neón y cuadros'];
const TABLE_COST = 120, MAX_TABLES = 8, MAX_COOKS = 4, WAGE = 30;
const WOOD_COST = 800, TRAIN_COST = 300;
const MARKETING = [
  { id: 0, n: 'Sin publicidad', cost: 0, mult: 1 },
  { id: 1, n: 'Volantes en el barrio', cost: 25, mult: 1.25 },
  { id: 2, n: 'Aviso en la radio', cost: 90, mult: 1.6 },
];
const RANKS = [[0, 'Puesto callejero'], [500, 'Pizzería de barrio'], [2000, 'Pizzería conocida'], [5000, 'Pizzería famosa'], [12000, 'Leyenda de la muzza']];
const EVENTS = [
  { id: 'lluvia',  n: '🌧 Día de lluvia',       d: 'Viene menos gente (-30% clientes).', flow: 0.7 },
  { id: 'partido', n: '⚽ Partido de fútbol',    d: 'Mucha gente y todos quieren pepperoni (+50% clientes).', flow: 1.5 },
  { id: 'feriado', n: '🎉 Feriado',              d: 'La gente sale a comer (+30% clientes).', flow: 1.3 },
  { id: 'queso',   n: '🧀 Suba del queso',       d: 'El queso cuesta el doble hoy.', flow: 1 },
  { id: 'harina',  n: '🌾 Oferta de harina',     d: 'La masa sale a mitad de precio hoy.', flow: 1 },
  { id: 'critico', n: '🎩 Visita un crítico',    d: 'Un crítico gastronómico viene hoy. Atendelo bien: ±reputación.', flow: 1 },
  { id: 'calor',   n: '🔥 Ola de calor',         d: 'Menos gente y con menos paciencia.', flow: 0.85, pat: 0.8 },
];

// ---------- Utilidades ----------
const cv = document.getElementById('game');
const cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-UY');
function r(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); }

// ---------- Fuente pixel 3x5 (para texto dentro del canvas) ----------
const FONT = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111',
  '$': '011110010011110', '+': '000010111010000', '-': '000000111000000', '!': '010010010000010', '?': '111001011000010',
  '.': '000000000000010', ' ': '000000000000000', '*': '101010101000000',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111',
};
function ptext(str, x, y, col, shadow = '#000') {
  str = String(str).toUpperCase();
  const draw = (ox, oy, c) => {
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT['?'];
      for (let k = 0; k < 15; k++) if (g[k] === '1') r(ox + i * 4 + (k % 3), oy + Math.floor(k / 3), 1, 1, c);
    }
  };
  if (shadow) draw(x + 1, y + 1, shadow);
  draw(x, y, col);
}
const textW = s => String(s).length * 4 - 1;

// ---------- Audio (WebAudio, sin archivos) ----------
let AC = null, muted = false, musicOn = true, musicStep = 0;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function beep(f, d = 0.1, type = 'square', vol = 0.05, when = 0) {
  const a = AC; if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain();
  const t = a.currentTime + when;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
  coin: () => { beep(988, 0.07); beep(1319, 0.14, 'square', 0.05, 0.07); },
  bell: () => beep(1568, 0.3, 'triangle', 0.035),
  angry: () => beep(160, 0.22, 'sawtooth', 0.04),
  buy: () => beep(660, 0.07, 'square', 0.04),
  ding: () => { beep(1047, 0.1, 'triangle', 0.05); beep(1568, 0.25, 'triangle', 0.05, 0.1); },
  bad: () => { beep(200, 0.15, 'square', 0.05); beep(120, 0.3, 'square', 0.05, 0.15); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.2, 'square', 0.05, i * 0.12)),
};
// Tarantela chiptune muy simple (La menor)
const MEL = [440, 523, 659, 523, 440, 523, 659, 880, 784, 659, 587, 659, 523, 494, 440, 0,
             392, 494, 587, 494, 392, 494, 587, 784, 698, 659, 587, 523, 494, 523, 440, 0];
const BASS = [110, 110, 165, 165, 98, 98, 147, 110];
setInterval(() => {
  if (!AC || muted || !musicOn || document.hidden) return;
  const n = MEL[musicStep % MEL.length];
  if (n) beep(n, 0.12, 'triangle', 0.025);
  if (musicStep % 4 === 0) beep(BASS[(musicStep / 4) % BASS.length], 0.25, 'square', 0.012);
  musicStep++;
}, 160);

// ---------- Estado persistente ----------
let S = null;          // estado guardable
let R = null;          // runtime de la jornada (no se guarda)
let phase = 'title';   // title | morning | day | report | over
let tab = 'resumen';
let paused = false, speed = 1, urgent = false;
let lastReport = null;

function newGame() {
  return {
    day: 1, cash: 300, rep: 2.5,
    ovens: 1, wood: false, trained: false, cooks: 1, tables: 2, decor: 0,
    unlocked: ['muzza'], prices: { muzza: 8 },
    stock: { masa: 30, salsa: 30, queso: 30, cebolla: 0, pepperoni: 0, jamon: 0, morron: 0 },
    market: {}, event: null, marketing: 0,
    totalSales: 0, sold: 0, debtDays: 0, won: false, bought: 0,
  };
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* almacenamiento lleno o bloqueado */ } }
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || typeof d.day !== 'number' || typeof d.cash !== 'number') return null;
    const base = newGame();
    const s = Object.assign(base, d);
    s.stock = Object.assign(newGame().stock, d.stock || {});
    s.prices = Object.assign({}, d.prices || {});
    s.unlocked = Array.isArray(d.unlocked) && d.unlocked.length ? d.unlocked.filter(id => PZ[id]) : ['muzza'];
    s.unlocked.forEach(id => { if (typeof s.prices[id] !== 'number') s.prices[id] = PZ[id].base; });
    if (!s.market || !s.market.masa) rollMarket(s);
    return s;
  } catch (e) { return null; }
}

function rollMarket(s) {
  s.market = {};
  for (const k in ING) {
    let m = rnd(0.85, 1.2);
    if (s.event && s.event.id === 'queso' && k === 'queso') m *= 2;
    if (s.event && s.event.id === 'harina' && k === 'masa') m *= 0.5;
    s.market[k] = m;
  }
}
function rollMorning() {
  S.event = S.day > 1 && Math.random() < 0.5 ? pick(EVENTS) : null;
  S.marketing = 0;
  S.bought = 0;
  rollMarket(S);
}
const packPrice = (k, mult = 1) => Math.max(1, Math.round(ING[k].p * 10 * S.market[k] * mult));
const rentCost = () => 30 + 20 * (S.ovens - 1) + 5 * (S.tables - 2) + 15 * S.decor;
const rankOf = sales => { let n = RANKS[0][1]; for (const [v, name] of RANKS) if (sales >= v) n = name; return n; };
const neededIngs = () => { const set = new Set(); S.unlocked.forEach(id => Object.keys(PZ[id].ing).forEach(k => set.add(k))); return set; };
const hasStock = id => Object.entries(PZ[id].ing).every(([k, q]) => S.stock[k] >= q);
const ingCost = id => Object.entries(PZ[id].ing).reduce((a, [k, q]) => a + ING[k].p * q, 0);

// ---------- Layout de la escena ----------
const ovenX = i => 178 + i * 35;
const cookHome = i => 156 + i * 11;
const COOK_Y = 82;
const QUEUE_Y = 112, LANE_Y = 123;
const queueSlot = i => ({ x: 166 - i * 13, y: QUEUE_Y });
const tablePos = i => ({ x: 24 + (i % 4) * 34, y: 141 + Math.floor(i / 4) * 27 });

const SKIN = ['#f5cba7', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
const HAIR = ['#2c1b0e', '#6b3e1e', '#d4a017', '#1a1a1a', '#a0522d', '#7f8c8d', '#c0392b'];
const SHIRT = ['#3498db', '#e67e22', '#9b59b6', '#16a085', '#f1c40f', '#e84393', '#2ecc71', '#34495e', '#d35400'];
const PANTS = ['#2c3e50', '#34495e', '#5d4037', '#1e3799', '#4a4a4a'];

function buildRuntime() {
  R = {
    t: 0, customers: [], queue: [], orders: [], cooks: [], ovens: [], floats: [],
    tablesUsed: new Array(S.tables).fill(null), closing: false, extra: 0, id: 0,
    st: { served: 0, lostWait: 0, lostPrice: 0, lostStock: 0, lostFull: 0, revenue: 0, tips: 0, refunds: 0 },
    criticAt: S.event && S.event.id === 'critico' ? rnd(15, 85) : -1, criticSpawned: false,
  };
  for (let i = 0; i < S.cooks; i++) R.cooks.push({ x: cookHome(i), home: cookHome(i), state: 'idle', t: 0, order: null, oven: null, anim: Math.random() * 10 });
  for (let i = 0; i < S.ovens; i++) R.ovens.push({ x: ovenX(i), slots: [], reserved: 0 });
}

// ---------- Simulación ----------
function peak(h) {
  if (h >= 12 && h < 14) return 1.6;
  if (h >= 20 && h < 22) return 1.7;
  if (h >= 15 && h < 18) return 0.6;
  return 1;
}
function flowPerHour(h) {
  const evt = S.event ? S.event.flow : 1;
  return 2.8 * (0.4 + S.rep / 4) * (1 + S.decor * 0.12) * (1 + S.tables * 0.02) * MARKETING[S.marketing].mult * evt * peak(h);
}
const hourNow = () => OPEN_H + (R.t / DAY_LEN) * HOURS;

function repSample(sat) { S.rep = clamp(S.rep + (sat * 5 - S.rep) * 0.04, 0, 5); }

function spawnCustomer(critic = false) {
  if (R.queue.length >= QUEUE_MAX) { R.st.lostFull++; return; }
  const patMult = (1 + S.decor * 0.1) * (S.event && S.event.pat ? S.event.pat : 1);
  const c = {
    id: ++R.id, x: -12, y: QUEUE_Y, path: [], speed: rnd(28, 36), state: 'queue',
    maxPat: 45 * patMult * (critic ? 0.8 : 1), pat: 0, critic,
    look: { skin: pick(SKIN), hair: pick(HAIR), shirt: critic ? '#111' : pick(SHIRT), pants: pick(PANTS), long: Math.random() < 0.4 },
    bubble: null, bubbleT: 0, table: -1, frame: Math.random() * 10, box: false,
  };
  c.pat = c.maxPat;
  R.customers.push(c);
  R.queue.push(c);
  if (Math.random() < 0.5) SFX.bell();
}

function say(c, b, t = 2) { c.bubble = b; c.bubbleT = t; }
function floatText(x, y, txt, col) { R.floats.push({ x, y, txt, col, t: 1.4 }); }

function leave(c, reason) {
  const qi = R.queue.indexOf(c);
  if (qi >= 0) R.queue.splice(qi, 1);
  if (c.order && !c.order.done) {
    c.order.cancel = true;
    // Devolución: no le cobramos lo que no recibió
    S.cash -= c.order.price; R.st.revenue -= c.order.price; R.st.refunds += c.order.price; S.totalSales -= c.order.price;
    floatText(c.x - 6, c.y - 26, '-$' + c.order.price, '#e74c3c');
  }
  if (c.table >= 0) { R.tablesUsed[c.table] = null; c.table = -1; }
  c.state = 'leaving';
  const pts = [];
  if (Math.abs(c.y - LANE_Y) > 1) pts.push({ x: c.x, y: LANE_Y });
  pts.push({ x: 6, y: LANE_Y }, { x: -14, y: QUEUE_Y + 2 });
  c.path = pts;
  if (reason === 'wait') { R.st.lostWait++; say(c, 'angry', 3); repSample(0); SFX.angry(); criticVerdict(c, 0); }
  if (reason === 'price') { R.st.lostPrice++; say(c, 'price', 3); repSample(0.45); criticVerdict(c, 0.3); }
  if (reason === 'stock') { R.st.lostStock++; say(c, 'stock', 3); repSample(0.1); SFX.angry(); criticVerdict(c, 0.1); }
}

function criticVerdict(c, sat) {
  if (!c.critic) return;
  if (sat >= 0.7) { S.rep = clamp(S.rep + 0.5, 0, 5); toast('🎩 ¡El crítico quedó encantado! +reputación'); SFX.fanfare(); }
  else { S.rep = clamp(S.rep - 0.5, 0, 5); toast('🎩 El crítico se fue disconforme. -reputación'); SFX.bad(); }
}

function decide(c) {
  const weights = S.unlocked.map(id => (S.event && S.event.id === 'partido' && id === 'pepe' ? 4 : 1) + PZ[id].base / 20);
  let total = weights.reduce((a, b) => a + b, 0), roll = Math.random() * total, id = S.unlocked[0];
  for (let i = 0; i < weights.length; i++) { roll -= weights[i]; if (roll <= 0) { id = S.unlocked[i]; break; } }
  if (!hasStock(id)) {
    const alts = S.unlocked.filter(a => a !== id && hasStock(a));
    if (alts.length && Math.random() < 0.65) id = pick(alts);
    else return leave(c, 'stock');
  }
  const willing = PZ[id].base * rnd(0.9, 1.5) * (0.9 + S.rep * 0.05) * (c.critic ? 1.1 : 1);
  const price = S.prices[id];
  if (price > willing) return leave(c, 'price');
  for (const [k, q] of Object.entries(PZ[id].ing)) S.stock[k] -= q;
  S.cash += price; R.st.revenue += price; S.totalSales += price;
  const order = { c, id, price, willing, state: 'queued', cancel: false, done: false };
  c.order = order;
  R.orders.push(order);
  c.state = 'waiting';
  c.path = [{ x: c.x, y: LANE_Y - 4 }, { x: Math.round(rnd(196, 312)), y: Math.round(rnd(106, 117)) }];
  say(c, { pizza: id }, 99);
  floatText(166, 96, '+$' + price, '#f7c548');
  SFX.coin();
  checkRank();
}

function serve(o) {
  const c = o.c;
  o.done = true;
  if (o.cancel || c.state !== 'waiting') return;
  const waitRatio = 1 - c.pat / c.maxPat;
  const freeTable = R.tablesUsed.findIndex(t => t === null);
  const sits = freeTable >= 0 && Math.random() < 0.7;
  let sat = 0.6 + (S.wood ? 0.15 : 0) + S.decor * 0.07 + (o.willing - o.price) / o.willing * 0.6 - waitRatio * 0.5 + (sits ? 0.05 : 0);
  sat = clamp(sat, 0, 1);
  c.sat = sat;
  repSample(sat);
  criticVerdict(c, sat);
  R.st.served++; S.sold++;
  say(c, sat >= 0.7 ? 'heart' : sat >= 0.4 ? 'ok' : 'meh', 2.5);
  if (sits) {
    c.table = freeTable; R.tablesUsed[freeTable] = c;
    const tp = tablePos(freeTable);
    c.state = 'toTable';
    c.path = [{ x: c.x, y: LANE_Y }, { x: tp.x - 12, y: LANE_Y }, { x: tp.x - 12, y: tp.y + 4 }];
    c.eat = rnd(10, 16);
  } else {
    c.box = true;
    c.state = 'leaving';
    c.path = [{ x: c.x, y: LANE_Y }, { x: 6, y: LANE_Y }, { x: -14, y: QUEUE_Y + 2 }];
  }
}

function moveAlong(e, dt) {
  if (!e.path.length) return false;
  const tg = e.path[0];
  const dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy), step = e.speed * dt;
  if (d <= step) { e.x = tg.x; e.y = tg.y; e.path.shift(); }
  else { e.x += dx / d * step; e.y += dy / d * step; }
  return true;
}

function update(dt) {
  R.t += dt;
  const h = hourNow();

  // Llegada de clientes
  if (!R.closing) {
    if (R.t >= DAY_LEN) { R.closing = true; toast('🔒 Cerramos la puerta. Atendemos a los que quedan.'); }
    else {
      if (Math.random() < flowPerHour(h) / (DAY_LEN / HOURS) * dt) spawnCustomer();
      if (R.criticAt >= 0 && !R.criticSpawned && R.t >= R.criticAt) { R.criticSpawned = true; spawnCustomer(true); }
    }
  } else R.extra += dt;

  // Clientes
  let orderingBusy = R.queue.some(c => c.state === 'ordering');
  for (const c of R.customers) {
    c.frame += dt * 8;
    if (c.bubbleT > 0 && c.bubbleT < 90) { c.bubbleT -= dt; if (c.bubbleT <= 0) c.bubble = null; }
    if (c.state === 'queue' || c.state === 'ordering' || c.state === 'waiting') {
      c.pat -= dt;
      if (c.pat <= 0) { leave(c, 'wait'); continue; }
    }
    if (c.state === 'queue') {
      const i = R.queue.indexOf(c), s = queueSlot(i);
      if (c.x !== s.x || c.y !== s.y) c.path = [s];
      if (i === 0 && !c.path.length && !orderingBusy) { c.state = 'ordering'; c.ot = 0.8; orderingBusy = true; say(c, 'think', 99); }
    } else if (c.state === 'ordering') {
      c.ot -= dt;
      if (c.ot <= 0) { R.queue.shift(); orderingBusy = false; c.bubble = null; decide(c); }
    } else if (c.state === 'toTable') {
      if (!c.path.length) c.state = 'eating';
    } else if (c.state === 'eating') {
      c.eat -= dt;
      if (c.eat <= 0) {
        const tip = c.sat > 0.55 ? Math.max(1, Math.round(c.order.price * 0.15 * c.sat)) : 0;
        if (tip) { S.cash += tip; R.st.tips += tip; S.totalSales += tip; floatText(c.x - 4, c.y - 22, '+$' + tip, '#2ecc71'); SFX.coin(); }
        R.tablesUsed[c.table] = null; c.table = -1;
        c.state = 'leaving';
        c.path = [{ x: c.x, y: LANE_Y }, { x: 6, y: LANE_Y }, { x: -14, y: QUEUE_Y + 2 }];
      }
    }
    moveAlong(c, dt);
  }
  R.customers = R.customers.filter(c => !(c.state === 'leaving' && !c.path.length));
  R.orders = R.orders.filter(o => o.state === 'queued' && !o.cancel);

  // Cocineros
  const prepT = S.trained ? 2 : 3;
  for (const k of R.cooks) {
    k.anim += dt * 10;
    if (k.state === 'idle') {
      const o = R.orders.find(o => o.state === 'queued' && !o.cancel);
      if (o) { o.state = 'prep'; k.order = o; k.state = 'prep'; k.t = prepT; }
      else if (k.x !== k.home) k.x += Math.sign(k.home - k.x) * Math.min(Math.abs(k.home - k.x), 60 * dt);
    } else if (k.state === 'prep') {
      if (k.x !== k.home) k.x += Math.sign(k.home - k.x) * Math.min(Math.abs(k.home - k.x), 60 * dt);
      else k.t -= dt;
      if (k.order.cancel) { k.order = null; k.state = 'idle'; continue; }
      if (k.t <= 0) k.state = 'needOven';
    } else if (k.state === 'needOven') {
      const ov = R.ovens.filter(ov => ov.slots.length + ov.reserved < OVEN_SLOTS).sort((a, b) => Math.abs(a.x - k.x) - Math.abs(b.x - k.x))[0];
      if (ov) { ov.reserved++; k.oven = ov; k.state = 'toOven'; }
    } else if (k.state === 'toOven') {
      const tx = k.oven.x + 15, d = tx - k.x;
      k.x += Math.sign(d) * Math.min(Math.abs(d), 60 * dt);
      if (Math.abs(tx - k.x) < 0.5) {
        k.oven.reserved--;
        const total = PZ[k.order.id].time / (S.wood ? 1.35 : 1);
        k.oven.slots.push({ order: k.order, t: 0, total });
        k.order.state = 'baking';
        k.order = null; k.oven = null; k.state = 'idle';
      }
    }
  }

  // Hornos
  for (const ov of R.ovens) {
    for (const s of ov.slots) s.t += dt;
    const done = ov.slots.filter(s => s.t >= s.total);
    if (done.length) {
      ov.slots = ov.slots.filter(s => s.t < s.total);
      done.forEach(s => { if (!s.order.cancel) { serve(s.order); SFX.ding(); } });
    }
  }

  // Textos flotantes
  for (const f of R.floats) { f.t -= dt; f.y -= dt * 12; }
  R.floats = R.floats.filter(f => f.t > 0);

  // Fin de la jornada
  if (R.closing) {
    const busy = R.customers.length > 0;
    if (R.extra > 45) R.customers.forEach(c => { if (c.state === 'eating') c.eat = 0; else if (c.state !== 'leaving' && c.state !== 'toTable') leave(c, 'wait'); });
    if (!busy) endDay();
  }
}

let lastRank = null;
function checkRank() {
  const rk = rankOf(S.totalSales);
  if (lastRank && rk !== lastRank) { toast('🏆 ¡Nuevo rango: ' + rk + '!'); SFX.fanfare(); }
  lastRank = rk;
}

// ---------- Transiciones de fase ----------
function goMorning() {
  phase = 'morning'; tab = 'resumen'; urgent = false;
  buildRuntime();
  lastRank = rankOf(S.totalSales);
  renderPanel();
}
function openShop() {
  if (S.marketing) S.cash -= MARKETING[S.marketing].cost;
  buildRuntime();
  phase = 'day'; paused = false;
  hidePanel();
  toast('🍕 ¡Abrimos! Día ' + S.day);
  SFX.bell();
}
function endDay() {
  const st = R.st;
  const wages = S.cooks * WAGE, rent = rentCost();
  const cashBefore = S.cash;
  S.cash -= wages + rent;
  const net = st.revenue + st.tips - wages - rent - S.bought - (S.marketing ? MARKETING[S.marketing].cost : 0);
  lastReport = { day: S.day, ...st, wages, rent, bought: S.bought, mkt: S.marketing ? MARKETING[S.marketing].cost : 0, net, cash: S.cash, rep: S.rep, cashBefore };
  let justWon = false;
  if (!S.won && S.cash >= GOAL_CASH && S.rep >= GOAL_REP) { S.won = true; justWon = true; }
  if (S.cash < 0) S.debtDays++; else S.debtDays = 0;
  lastReport.justWon = justWon;
  if (S.debtDays >= 3) {
    phase = 'over';
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    SFX.bad();
    renderPanel();
    return;
  }
  S.day++;
  rollMorning();
  save();
  phase = 'report';
  renderPanel();
  if (justWon) SFX.fanfare();
}

// ---------- Acciones de UI ----------
function buy(cost) {
  if (S.cash < cost) { SFX.bad(); return false; }
  S.cash -= cost; SFX.buy(); return true;
}
function act(a, v) {
  ac();
  switch (a) {
    case 'new':
      if (loadSave() && !confirm('¿Empezar de cero? Se pierde la partida guardada.')) return;
      S = newGame(); rollMorning(); save(); goMorning(); toast('¡Bienvenido a tu pizzería!'); return;
    case 'continue': { const s = loadSave(); if (!s) return; S = s; goMorning(); return; }
    case 'help': phase = 'help'; renderPanel(); return;
    case 'title': phase = 'title'; renderPanel(); return;
    case 'tab': tab = v; break;
    case 'ing': {
      const [k, n] = v.split(':'); const packs = Number(n) / 10;
      const cost = packPrice(k, urgent ? 1.5 : 1) * packs;
      if (buy(cost)) { S.stock[k] += Number(n); S.bought += cost; }
      break;
    }
    case 'price': {
      const [id, d] = v.split(':');
      S.prices[id] = clamp(S.prices[id] + Number(d), 1, PZ[id].base * 3);
      break;
    }
    case 'unlock': if (buy(PZ[v].unlock)) { S.unlocked.push(v); S.prices[v] = PZ[v].base; toast('📜 Nueva receta: ' + PZ[v].n); } break;
    case 'oven': if (S.ovens < 4 && buy(OVEN_COST[S.ovens])) { S.ovens++; buildRuntime(); } break;
    case 'wood': if (!S.wood && buy(WOOD_COST)) { S.wood = true; toast('🔥 ¡Hornos a leña! Más rápidos y más ricos.'); } break;
    case 'tables': if (S.tables < MAX_TABLES && buy(TABLE_COST)) { S.tables += 2; buildRuntime(); } break;
    case 'decor': if (S.decor < 3 && buy(DECOR_COST[S.decor])) { S.decor++; } break;
    case 'train': if (!S.trained && buy(TRAIN_COST)) { S.trained = true; } break;
    case 'hire': if (S.cooks < MAX_COOKS) { S.cooks++; buildRuntime(); SFX.buy(); } break;
    case 'fire': if (S.cooks > 1) { S.cooks--; buildRuntime(); } break;
    case 'mkt': S.marketing = Number(v); SFX.buy(); break;
    case 'open':
      if (MARKETING[S.marketing].cost > S.cash) { SFX.bad(); toast('No te alcanza para la publicidad.'); return; }
      save(); openShop(); return;
    case 'next': goMorning(); if (lastReport && lastReport.justWon) { phase = 'win'; renderPanel(); } return;
    case 'winok': phase = 'morning'; renderPanel(); return;
    case 'urgentClose': urgent = false; paused = false; hidePanel(); return;
  }
  renderPanel();
}

// ---------- Panel HTML ----------
const panel = $('panel');
function hidePanel() { panel.classList.add('hidden'); panel.innerHTML = ''; }
function stars(rep) { const f = Math.round(rep); return '★'.repeat(f) + '☆'.repeat(5 - f); }
function btn(a, v, label, dis = false, cls = '') { return `<button data-a="${a}" data-v="${v}" class="${cls}" ${dis ? 'disabled' : ''}>${label}</button>`; }

function renderPanel() {
  panel.classList.remove('hidden');
  let h = '';
  if (phase === 'title') {
    const has = !!loadSave();
    h = `<h1>🍕 PIZZERÍA PIXEL 🍕</h1>
      <p class="center muted">Heredaste un localcito con un horno viejo y $300.<br>Convertilo en la mejor pizzería de la ciudad.</p>
      <div class="menu-btns">
        ${has ? btn('continue', '', '▶ Continuar partida', false, 'big') : ''}
        ${btn('new', '', '★ Nueva partida', false, has ? '' : 'big')}
        ${btn('help', '', '? Cómo jugar')}
      </div>
      <p class="center muted" style="margin-top:20px">Meta: juntar <span class="gold">${fmt(GOAL_CASH)}</span> con <span class="gold">${GOAL_REP}★</span> de reputación.</p>`;
  } else if (phase === 'help') {
    h = `<h2>Cómo jugar</h2>
      <p>🌅 <b>Mañana:</b> comprás insumos, ajustás precios, desbloqueás recetas, mejorás el local, contratás cocineros y elegís publicidad.</p>
      <p>🍕 <b>Jornada (11:00 a 23:00):</b> los clientes hacen fila, piden y pagan. Tus cocineros arman la pizza y la llevan al horno (cada horno cocina 2 a la vez).</p>
      <p>😠 Si esperan demasiado se van y te piden la plata de vuelta. Si el precio es caro para tu reputación, ni piden. Si te quedás sin insumos, se van enojados.</p>
      <p>⭐ <b>Reputación:</b> sube con atención rápida, precios justos, buena decoración, hornos a leña y mesas libres. Más reputación = más clientes y que acepten precios más altos.</p>
      <p>💸 Al cierre pagás sueldos y alquiler (el alquiler sube con el tamaño del local). <span class="bad">Si terminás 3 días seguidos en rojo, quebrás.</span></p>
      <p>📦 Durante el día podés pedir insumos urgentes (+50% de precio). Atajos: Espacio = pausa, 1/2/3 = velocidad.</p>
      <p>🏆 Meta: ${fmt(GOAL_CASH)} en caja y ${GOAL_REP}★. Después podés seguir jugando.</p>
      <p>💾 El juego se guarda solo cada mañana.</p>
      <div class="menu-btns">${btn('title', '', '← Volver')}</div>`;
  } else if (phase === 'morning' || urgent) {
    h = renderMorning();
  } else if (phase === 'report') {
    const L = lastReport;
    h = `<h2>📋 Cierre del día ${L.day}</h2>
      <table class="rep">
        <tr><td>Clientes atendidos</td><td class="good">${L.served}</td></tr>
        <tr><td>Se fueron por la espera</td><td class="${L.lostWait ? 'bad' : ''}">${L.lostWait}</td></tr>
        <tr><td>Les pareció caro</td><td class="${L.lostPrice ? 'bad' : ''}">${L.lostPrice}</td></tr>
        <tr><td>Sin insumos</td><td class="${L.lostStock ? 'bad' : ''}">${L.lostStock}</td></tr>
        <tr><td>No entraron (local lleno)</td><td class="${L.lostFull ? 'bad' : ''}">${L.lostFull}</td></tr>
        <tr><td>Ventas</td><td class="good">${fmt(L.revenue)}</td></tr>
        <tr><td>Propinas</td><td class="good">${fmt(L.tips)}</td></tr>
        <tr><td>Insumos comprados</td><td class="bad">-${fmt(L.bought)}</td></tr>
        <tr><td>Publicidad</td><td class="bad">-${fmt(L.mkt)}</td></tr>
        <tr><td>Sueldos (${S.cooks} cocinero${S.cooks > 1 ? 's' : ''})</td><td class="bad">-${fmt(L.wages)}</td></tr>
        <tr><td>Alquiler y servicios</td><td class="bad">-${fmt(L.rent)}</td></tr>
        <tr><td><b>Resultado del día</b></td><td class="${L.net >= 0 ? 'good' : 'bad'}"><b>${fmt(L.net)}</b></td></tr>
        <tr><td>Caja</td><td class="gold">${fmt(L.cash)}</td></tr>
        <tr><td>Reputación</td><td class="gold">${stars(L.rep)} (${L.rep.toFixed(2)})</td></tr>
      </table>
      ${S.debtDays > 0 ? `<p class="bad">⚠ Estás en rojo (${S.debtDays}/3 días). Si llegás a 3, quebrás.</p>` : ''}
      ${tip(L)}
      <div class="menu-btns">${btn('next', '', '🌅 Siguiente día', false, 'big')}</div>`;
  } else if (phase === 'win') {
    h = `<h1>🏆 ¡LO LOGRASTE! 🏆</h1>
      <p class="center">Tu pizzería es la más famosa de la ciudad: ${fmt(S.cash)} en caja y ${stars(S.rep)}.</p>
      <p class="center muted">Llegaste en ${S.day - 1} días y vendiste ${S.sold} pizzas.</p>
      <div class="menu-btns">${btn('winok', '', 'Seguir jugando', false, 'big')}</div>`;
  } else if (phase === 'over') {
    h = `<h1>💀 QUIEBRA 💀</h1>
      <p class="center">Tres días seguidos en rojo. El banco se quedó con el horno.</p>
      <p class="center muted">Duraste ${S.day} días, vendiste ${S.sold} pizzas y facturaste ${fmt(S.totalSales)}.</p>
      <div class="menu-btns">${btn('new', '', '↻ Intentar de nuevo', false, 'big')}${btn('title', '', 'Menú principal')}</div>`;
  }
  panel.innerHTML = h;
  updateHud();
}

function tip(L) {
  if (L.lostStock > 2) return '<p class="muted">💡 Te quedaste sin insumos. Comprá más a la mañana.</p>';
  if (L.lostWait > 3) return '<p class="muted">💡 Mucha espera: contratá cocineros o comprá otro horno.</p>';
  if (L.lostPrice > 4) return '<p class="muted">💡 Muchos dijeron "¡caro!". Bajá precios o subí la reputación.</p>';
  if (L.lostFull > 2) return '<p class="muted">💡 La fila se llenó: necesitás más capacidad de cocina.</p>';
  if (L.lostPrice === 0 && L.served > 10) return '<p class="muted">💡 Nadie se quejó del precio... ¿quizás podés cobrar un poco más?</p>';
  return '';
}

function renderMorning() {
  const tabs = urgent ? [['ins', '📦 Delivery urgente']] :
    [['resumen', '🌅 Resumen'], ['ins', '📦 Insumos'], ['menu', '🍕 Menú'], ['mej', '🔧 Mejoras'], ['pers', '👨‍🍳 Personal y publicidad']];
  const t = urgent ? 'ins' : tab;
  let h = `<div class="tabs">${tabs.map(([k, n]) => btn('tab', k, n, false, k === t ? 'on' : '')).join('')}</div>`;

  if (t === 'resumen') {
    const evt = S.event ? `<div class="card"><b>${S.event.n}</b><br><span class="muted">${S.event.d}</span></div>` : `<div class="card muted">Día tranquilo, sin novedades.</div>`;
    const pc = clamp(S.cash / GOAL_CASH, 0, 1) * 100, pr = clamp(S.rep / GOAL_REP, 0, 1) * 100;
    const maxPizzas = S.unlocked.map(id => Math.min(...Object.entries(PZ[id].ing).map(([k, q]) => Math.floor(S.stock[k] / q))));
    h += `<h2>Día ${S.day} — ${rankOf(S.totalSales)}</h2>${evt}
      <h3>Meta</h3>
      <p>Caja ${fmt(S.cash)} / ${fmt(GOAL_CASH)}</p><div class="bar"><div style="width:${pc}%"></div></div>
      <p>Reputación ${S.rep.toFixed(2)} / ${GOAL_REP}★</p><div class="bar"><div style="width:${pr}%"></div></div>
      <h3>Hoy</h3>
      <p>Gastos fijos al cierre: <span class="bad">${fmt(S.cooks * WAGE + rentCost())}</span> (sueldos ${fmt(S.cooks * WAGE)} + alquiler ${fmt(rentCost())})</p>
      <p>Te alcanza el stock para: ${S.unlocked.map((id, i) => `${PZ[id].n} <span class="${maxPizzas[i] < 10 ? 'bad' : 'good'}">${maxPizzas[i]}</span>`).join(' · ')}</p>
      ${S.debtDays > 0 ? `<p class="bad">⚠ Llevás ${S.debtDays} día(s) en rojo.</p>` : ''}`;
  } else if (t === 'ins') {
    const mult = urgent ? 1.5 : 1, need = neededIngs();
    h += urgent ? `<p class="muted">El juego está en pausa. El delivery urgente cobra +50%.</p>` : `<p class="muted">Los precios cambian cada día. Se venden de a 10 unidades.</p>`;
    for (const k in ING) {
      const p = packPrice(k, mult), m = S.market[k];
      const trend = m > 1.1 ? '<span class="bad">▲ caro</span>' : m < 0.92 ? '<span class="good">▼ barato</span>' : '';
      h += `<div class="row"><div class="grow">${ING[k].n} — stock <b class="${need.has(k) && S.stock[k] < 10 ? 'bad' : ''}">${S.stock[k]}</b>
        ${need.has(k) ? '' : '<span class="muted">(ninguna receta lo usa aún)</span>'}<br><span class="muted">${fmt(p)} cada 10</span> ${trend}</div>
        <div class="btns">${btn('ing', k + ':10', '+10', S.cash < p)}${btn('ing', k + ':50', '+50 (' + fmt(p * 5) + ')', S.cash < p * 5)}</div></div>`;
    }
    if (urgent) h += `<div class="footer-btn">${btn('urgentClose', '', '▶ Volver a la cocina', false, 'big')}</div>`;
  } else if (t === 'menu') {
    h += `<p class="muted">Precio alto = más ganancia, pero más gente dice "¡caro!". Con más reputación aceptan pagar más.</p>`;
    for (const p of PIZZAS) {
      if (S.unlocked.includes(p.id)) {
        const c = ingCost(p.id), pr = S.prices[p.id];
        h += `<div class="row"><div class="grow"><b>${p.n}</b> <span class="muted">(${Object.entries(p.ing).map(([k, q]) => (q > 1 ? q + ' ' : '') + ING[k].n).join(', ')})</span><br>
          <span class="muted">Precio sugerido ${fmt(p.base)} · costo ~${fmt(c)} · ganancia</span> <span class="${pr - c > 0 ? 'good' : 'bad'}">${fmt(pr - c)}</span></div>
          <div class="btns">${btn('price', p.id + ':-1', '−')}<span class="gold" style="min-width:42px;text-align:center">${fmt(pr)}</span>${btn('price', p.id + ':1', '+')}</div></div>`;
      } else {
        h += `<div class="row"><div class="grow"><b>🔒 ${p.n}</b><br><span class="muted">Precio sugerido ${fmt(p.base)} · usa ${Object.keys(p.ing).map(k => ING[k].n).join(', ')}</span></div>
          <div class="btns">${btn('unlock', p.id, 'Aprender receta ' + fmt(p.unlock), S.cash < p.unlock)}</div></div>`;
      }
    }
  } else if (t === 'mej') {
    const row = (title, desc, action, label, cost, done) =>
      `<div class="row"><div class="grow"><b>${title}</b><br><span class="muted">${desc}</span></div><div class="btns">${done ? '<span class="good">✔ Listo</span>' : btn(action, '', label + ' ' + fmt(cost), S.cash < cost)}</div></div>`;
    h += row(`Hornos (${S.ovens}/4)`, 'Cada horno cocina 2 pizzas a la vez. +$20 de alquiler diario.', 'oven', 'Comprar', OVEN_COST[S.ovens] || 0, S.ovens >= 4);
    h += row('Hornos a leña', 'Todos los hornos cocinan 35% más rápido y la pizza sale más rica (+satisfacción).', 'wood', 'Instalar', WOOD_COST, S.wood);
    h += row(`Mesas (${S.tables}/${MAX_TABLES})`, '+2 mesas. Los que se sientan dejan propina y atraen gente. +$10 de alquiler.', 'tables', 'Comprar', TABLE_COST, S.tables >= MAX_TABLES);
    h += row(`Decoración (nivel ${S.decor}/3)`, S.decor < 3 ? DECOR_NAME[S.decor] + ': más clientes, más paciencia y más satisfacción. +$15 de alquiler.' : 'El local está hermoso.', 'decor', 'Mejorar', DECOR_COST[S.decor] || 0, S.decor >= 3);
    h += row('Capacitación de cocineros', 'Arman cada pizza en 2s en vez de 3s.', 'train', 'Pagar curso', TRAIN_COST, S.trained);
  } else if (t === 'pers') {
    h += `<h3>Cocineros</h3><div class="row"><div class="grow">Tenés <b>${S.cooks}</b> cocinero(s). Sueldo ${fmt(WAGE)} por día cada uno.</div>
      <div class="btns">${btn('fire', '', '− Despedir', S.cooks <= 1)}${btn('hire', '', '+ Contratar', S.cooks >= MAX_COOKS)}</div></div>
      <h3>Publicidad de hoy</h3>`;
    for (const m of MARKETING) {
      h += `<div class="row"><div class="grow">${m.n} ${m.cost ? `<span class="muted">(${fmt(m.cost)}, +${Math.round((m.mult - 1) * 100)}% clientes)</span>` : ''}</div>
        <div class="btns">${btn('mkt', m.id, S.marketing === m.id ? '✔ Elegido' : 'Elegir', false, S.marketing === m.id ? 'on' : '')}</div></div>`;
    }
    h += `<p class="muted">La publicidad se cobra al abrir.</p>`;
  }
  if (!urgent) h += `<div class="footer-btn">${btn('open', '', '🍕 ¡Abrir la pizzería!', false, 'big')}</div>`;
  return h;
}

panel.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  act(b.dataset.a, b.dataset.v);
});

// ---------- HUD ----------
const toastBox = $('toast');
function toast(msg) {
  const d = document.createElement('div');
  d.textContent = msg;
  toastBox.appendChild(d);
  setTimeout(() => d.remove(), 3000);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
}
function updateHud() {
  if (!S) return;
  $('hDay').textContent = 'Día ' + S.day;
  let clock = '11:00';
  if (phase === 'day' && R) { const hh = Math.min(OPEN_H + HOURS, hourNow()); clock = String(Math.floor(hh)).padStart(2, '0') + ':' + String(Math.floor((hh % 1) * 60 / 10) * 10).padStart(2, '0'); if (R.closing) clock = '23:00 🔒'; }
  $('hClock').textContent = phase === 'day' ? clock : '🌅 Mañana';
  $('hCash').textContent = fmt(S.cash);
  $('hCash').classList.toggle('neg', S.cash < 0);
  $('hRep').textContent = stars(S.rep);
  $('hRank').textContent = rankOf(S.totalSales);
  $('bPause').textContent = paused ? '▶' : '⏸';
  $('bUrgent').disabled = phase !== 'day';
  const need = neededIngs();
  $('stock').innerHTML = phase === 'title' || phase === 'help' ? '<span class="muted">Pizzería Pixel — un tycoon de pizzas</span>' :
    'Stock: ' + [...need].map(k => `<span class="${S.stock[k] < 5 ? 'low' : ''}">${ING[k].n} ${S.stock[k]}</span>`).join('') +
    (phase === 'day' && R ? `<span class="muted">· En cola ${R.queue.length}/${QUEUE_MAX} · Pedidos sin empezar ${R.orders.length}</span>` : '');
}

$('bPause').onclick = () => { ac(); if (phase === 'day' && !urgent) paused = !paused; };
document.querySelectorAll('.spd').forEach(b => b.onclick = () => {
  ac(); speed = Number(b.dataset.spd);
  document.querySelectorAll('.spd').forEach(x => x.classList.toggle('on', x === b));
});
$('bUrgent').onclick = () => { ac(); if (phase !== 'day') return; urgent = true; paused = true; renderPanel(); };
$('bMute').onclick = () => { ac(); muted = !muted; $('bMute').textContent = muted ? '🔇' : '🔊'; };
$('bMusic').onclick = () => { ac(); musicOn = !musicOn; $('bMusic').classList.toggle('on', !musicOn); $('bMusic').style.opacity = musicOn ? 1 : 0.5; };
document.addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); $('bPause').click(); }
  if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) document.querySelector(`.spd[data-spd="${e.code.slice(-1)}"]`).click();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && phase === 'day') paused = true; });

// ---------- Dibujo ----------
function skyColor(h) {
  if (h < 17) return ['#7ec8e3', '#b3e5fc'];
  if (h < 19) return ['#f39c6b', '#f8c291'];
  if (h < 20.5) return ['#8e5a9b', '#e17055'];
  return ['#141a33', '#1e2a4a'];
}

function drawPizza(x, y, id) {
  const crust = '#d68910', ch = '#f7dc6f';
  r(x + 2, y, 3, 1, crust); r(x + 1, y + 1, 5, 1, crust); r(x, y + 2, 7, 3, crust); r(x + 1, y + 5, 5, 1, crust); r(x + 2, y + 6, 3, 1, crust);
  r(x + 2, y + 1, 3, 1, ch); r(x + 1, y + 2, 5, 3, ch); r(x + 2, y + 5, 3, 1, ch);
  const p = PZ[id];
  if (p.ing.salsa) r(x + 3, y + 3, 1, 1, '#e67e22');
  const spots = [[2, 2], [4, 4], [4, 2], [2, 4], [3, 3]];
  p.tops.forEach((c, i) => { r(x + spots[i * 2 % 5][0], y + spots[i * 2 % 5][1], 1, 1, c); const s2 = spots[(i * 2 + 1) % 5]; r(x + s2[0], y + s2[1], 1, 1, c); });
}

function drawBackground(h) {
  // Pared del salón (ladrillo)
  r(0, 0, 150, 62, '#8e4a36');
  for (let y = 0; y < 62; y += 5) {
    r(0, y, 150, 1, '#6e3526');
    for (let x = (y / 5) % 2 ? 0 : 8; x < 150; x += 16) r(x, y, 1, 5, '#6e3526');
  }
  // Pared de la cocina (azulejos)
  r(150, 0, 170, 62, '#e8eef0');
  for (let y = 0; y < 62; y += 8) r(150, y, 170, 1, '#b9c6cc');
  for (let x = 150; x < 320; x += 8) r(x, 0, 1, 62, '#b9c6cc');
  r(150, 0, 2, 62, '#5d4037');
  // Zócalo
  r(0, 58, 320, 4, '#4e342e');

  // Ventana con cielo según la hora
  const [s1, s2] = skyColor(h);
  r(12, 10, 44, 30, '#5d3a1a');
  r(14, 12, 40, 26, s1); r(14, 26, 40, 12, s2);
  if (h >= 20.5) { r(20, 15, 1, 1, '#fff'); r(33, 18, 1, 1, '#fff'); r(46, 14, 1, 1, '#fff'); r(26, 22, 1, 1, '#fff'); r(44, 16, 3, 3, '#f5f6fa'); }
  else if (h < 17) { r(42, 15, 5, 5, '#fff176'); }
  r(33, 12, 2, 26, '#5d3a1a'); r(14, 24, 40, 2, '#5d3a1a');
  r(10, 39, 48, 3, '#4e342e');

  // Cartel PIZZERIA
  r(66, 10, 72, 16, '#3e2723');
  r(67, 11, 70, 14, S.decor >= 3 ? '#1a0f2e' : '#5d4037');
  const neon = S.decor >= 3;
  const col = neon ? (Math.sin(performance.now() / 300) > -0.8 ? '#ff4fa3' : '#7a2550') : '#f7c548';
  ptext('PIZZERIA', 86, 13, col, neon ? '#5b0e36' : '#000');
  ptext('PIXEL', 92, 19, neon ? '#4fe3ff' : '#fbefd5', neon ? '#0e3b5b' : '#000');

  // Menú pizarra
  r(68, 32, 30, 22, '#5d4037'); r(70, 34, 26, 18, '#2d3436');
  drawPizza(72, 35, S.unlocked[0]);
  ptext('$' + S.prices[S.unlocked[0]], 81, 37, '#fbefd5', null);
  ptext('MENU', 74, 45, '#dfe6e9', null);

  // Decoración
  if (S.decor >= 1) {
    for (const px of [104, 138]) {
      r(px, 48, 8, 10, '#a0522d'); r(px - 1, 47, 10, 2, '#8b4513');
      r(px - 2, 38, 12, 9, '#27ae60'); r(px, 35, 8, 4, '#2ecc71'); r(px + 2, 33, 4, 3, '#27ae60');
    }
  }
  if (S.decor >= 2) {
    const t = Math.floor(performance.now() / 400);
    const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'];
    for (let i = 0; i < 37; i++) { const x = 2 + i * 4, y = 3 + (i % 2); r(x, y, 2, 2, cols[(i + t) % 5]); }
    r(0, 2, 150, 1, '#333');
  }
  if (S.decor >= 3) {
    r(116, 29, 14, 12, '#d4a017'); r(118, 31, 10, 8, '#74b9ff'); r(120, 35, 6, 4, '#27ae60');
    r(116, 43, 14, 12, '#d4a017'); r(118, 45, 10, 8, '#fab1a0'); drawPizza(119, 45, 'pepe');
  }

  // Piso salón (damero)
  for (let y = 62; y < 180; y += 9)
    for (let x = 0; x < 320; x += 9)
      r(x, y, 9, 9, (x / 9 + (y - 62) / 9) % 2 ? '#f3e5c8' : '#e3c9a8');
  // Piso cocina
  r(152, 62, 168, 26, '#95a5a6');
  for (let x = 152; x < 320; x += 12) r(x, 62, 1, 26, '#7f8c8d');
  for (let y = 62; y < 88; y += 12) r(152, y, 168, 1, '#7f8c8d');

  // Puerta (izquierda)
  r(0, 98, 5, 26, '#3e2723'); r(1, 100, 3, 22, '#6d4c41'); r(3, 110, 1, 2, '#f7c548');
  // Felpudo
  r(5, 108, 6, 16, '#7f5539');
}

function drawOven(ov, i) {
  const x = ov.x, y = 22;
  const baking = ov.slots.length > 0;
  const flick = Math.sin(performance.now() / 70 + i) > 0;
  if (S.wood) {
    // Horno a leña (cúpula de ladrillo)
    r(x + 2, y + 30, 26, 6, '#5d4037');
    r(x + 8, y, 14, 2, '#a0522d'); r(x + 4, y + 2, 22, 3, '#a0522d'); r(x + 2, y + 5, 26, 25, '#a0522d');
    for (let yy = y + 6; yy < y + 30; yy += 4) r(x + 2, yy, 26, 1, '#7b3f22');
    r(x + 12, y - 6, 6, 6, '#6d4c41');
    if (baking && flick) { r(x + 13, y - 10, 2, 3, '#bbb'); r(x + 15, y - 14, 2, 3, '#ddd'); }
    r(x + 8, y + 16, 14, 14, '#1a0f0a'); r(x + 10, y + 14, 10, 2, '#1a0f0a');
    if (baking) { r(x + 9, y + 24, 12, 6, flick ? '#e67e22' : '#f39c12'); r(x + 11, y + 22, 8, 3, flick ? '#f1c40f' : '#e74c3c'); }
    else { r(x + 9, y + 27, 12, 3, '#4e342e'); r(x + 11, y + 26, 3, 1, '#c0392b'); }
  } else {
    // Horno industrial
    r(x, y + 6, 30, 30, '#7f8c8d'); r(x + 1, y + 7, 28, 3, '#bdc3c7');
    r(x + 4, y + 13, 22, 14, '#2d3436');
    r(x + 5, y + 14, 20, 12, baking ? (flick ? '#e67e22' : '#d35400') : '#3d3d3d');
    r(x + 4, y + 29, 3, 3, '#2d3436'); r(x + 10, y + 29, 3, 3, '#2d3436');
    r(x + 22, y + 29, 5, 3, baking ? '#2ecc71' : '#c0392b');
    r(x + 2, y + 36, 3, 2, '#4a4a4a'); r(x + 25, y + 36, 3, 2, '#4a4a4a');
  }
  ov.slots.forEach((s, k) => {
    drawPizza(x + (S.wood ? 8 + k * 8 : 6 + k * 10), y + 19, s.order.id);
    const p = clamp(s.t / s.total, 0, 1), by = S.wood ? y + 8 : y + 2;
    r(x + 3 + k * 13, by, 11, 3, '#000');
    r(x + 4 + k * 13, by + 1, Math.round(9 * p), 1, p > 0.8 ? '#2ecc71' : '#f1c40f');
  });
}

function drawCook(k) {
  const x = Math.round(k.x), y = COOK_Y;
  const walking = k.state === 'toOven' || (k.state === 'idle' && Math.abs(k.x - k.home) > 0.5);
  const lg = walking ? Math.floor(k.anim / 2) % 2 : 0;
  r(x - 3, y - 4, 2, 4 - lg, '#2d3436'); r(x + 1, y - 4, 2, 3 + lg, '#2d3436');
  r(x - 4, y - 11, 8, 7, '#ffffff'); r(x - 4, y - 6, 8, 2, '#dfe6e9');
  r(x - 1, y - 10, 2, 1, '#e74c3c');
  r(x - 3, y - 16, 6, 5, '#f5cba7'); r(x - 2, y - 14, 1, 1, '#000'); r(x + 1, y - 14, 1, 1, '#000');
  r(x - 2, y - 12, 4, 1, '#6b3e1e');
  r(x - 3, y - 18, 6, 2, '#fff'); r(x - 4, y - 21, 8, 3, '#fff'); r(x - 3, y - 22, 6, 1, '#fff');
  const busy = k.state === 'prep' || k.state === 'toOven' || k.state === 'needOven';
  if (k.state === 'prep') { const a = Math.floor(k.anim) % 2; r(x - 6, y - 9 + a, 2, 2, '#f5cba7'); r(x + 4, y - 9 - a + 1, 2, 2, '#f5cba7'); }
  if (busy && k.order) { r(x - 4, y - 5, 9, 2, '#f1d9a7'); if (k.state !== 'prep' || k.t < 1.5) r(x - 3, y - 6, 7, 1, '#f7dc6f'); }
  if (k.state === 'needOven') { ptext('...', x - 5, y - 30, '#fff'); }
}

function drawCounter() {
  r(150, 86, 170, 3, '#d9a066'); r(150, 89, 170, 11, '#8f563b');
  for (let x = 156; x < 320; x += 20) r(x, 91, 1, 7, '#6e4130');
  r(150, 99, 170, 1, '#5d3a28');
  // Caja registradora
  r(157, 79, 12, 7, '#34495e'); r(158, 80, 10, 2, '#2ecc71'); r(160, 83, 6, 2, '#bdc3c7');
  // Pila de cajas de pizza
  for (let i = 0; i < 3; i++) { r(298, 82 - i * 3, 16, 3, i % 2 ? '#d7ccc8' : '#efebe9'); r(298, 82 - i * 3, 16, 1, '#bcaaa4'); }
}

function drawTable(i) {
  const { x, y } = tablePos(i);
  r(x - 15, y - 2, 4, 9, '#6d4c41'); r(x - 15, y - 6, 4, 4, '#795548');
  r(x + 11, y - 2, 4, 9, '#6d4c41'); r(x + 11, y - 6, 4, 4, '#795548');
  r(x - 1, y + 2, 2, 7, '#4e342e'); r(x - 4, y + 8, 8, 1, '#4e342e');
  r(x - 9, y - 4, 18, 7, '#ecf0f1');
  for (let yy = 0; yy < 7; yy += 2) for (let xx = (yy / 2) % 2 ? 0 : 2; xx < 18; xx += 4) r(x - 9 + xx, y - 4 + yy, 2, 2, '#c0392b');
  r(x - 9, y + 3, 18, 1, '#bdc3c7');
  const c = R && R.tablesUsed[i];
  if (c && c.state === 'eating') {
    r(x - 6, y - 4, 11, 5, '#ecf0f1');
    const left = clamp(c.eat / 14, 0, 1);
    drawPizza(x - 4, y - 5, c.order.id);
    if (left < 0.5) r(x - 4, y - 5, 4, 7, '#ecf0f1');
    if (left < 0.2) r(x - 4, y - 5, 7, 7, '#ecf0f1');
  }
}

function drawCustomer(c) {
  const x = Math.round(c.x), y = Math.round(c.y), L = c.look;
  const walking = c.path.length > 0;
  const sitting = c.state === 'eating';
  const lg = walking ? Math.floor(c.frame / 2) % 2 : 0;
  if (!sitting) { r(x - 3, y - 4, 2, 4 - lg, L.pants); r(x + 1, y - 4, 2, 3 + lg, L.pants); r(x - 3, y - 1, 2, 1, '#111'); r(x + 1, y - 1, 2, 1, '#111'); }
  else r(x - 3, y - 4, 7, 2, L.pants);
  r(x - 4, y - 10, 8, 6, L.shirt);
  r(x - 5, y - 9, 1, 4, L.skin); r(x + 4, y - 9, 1, 4, L.skin);
  r(x - 3, y - 15, 6, 5, L.skin);
  r(x - 3, y - 16, 6, 2, L.hair);
  if (L.long) { r(x - 4, y - 15, 1, 5, L.hair); r(x + 3, y - 15, 1, 5, L.hair); }
  const mood = c.state === 'leaving' && c.bubble === 'angry';
  r(x - 2, y - 13, 1, 1, '#000'); r(x + 1, y - 13, 1, 1, '#000');
  if (mood) r(x - 1, y - 11, 2, 1, '#000');
  if (c.critic) { r(x - 4, y - 18, 8, 2, '#111'); r(x - 2, y - 19, 4, 1, '#111'); r(x - 2, y - 9, 4, 1, '#f7c548'); }
  if (c.box) { r(x + 2, y - 9, 8, 3, '#efebe9'); r(x + 2, y - 9, 8, 1, '#c0392b'); }

  // Barra de paciencia
  if (c.state === 'queue' || c.state === 'ordering' || c.state === 'waiting') {
    const p = clamp(c.pat / c.maxPat, 0, 1);
    r(x - 5, y - 22, 10, 2, '#000');
    r(x - 5, y - 22, Math.max(1, Math.round(10 * p)), 2, p > 0.5 ? '#2ecc71' : p > 0.25 ? '#f1c40f' : '#e74c3c');
  }
}

function drawBubble(c) {
  if (!c.bubble) return;
  const x = Math.round(c.x), y = Math.round(c.y) - 34;
  r(x - 6, y, 13, 10, '#000'); r(x - 5, y + 1, 11, 8, '#fff'); r(x - 1, y + 10, 2, 2, '#fff'); r(x - 2, y + 10, 1, 2, '#000'); r(x + 1, y + 10, 1, 2, '#000');
  const b = c.bubble;
  if (b.pizza) drawPizza(x - 3, y + 1, b.pizza);
  else if (b === 'heart') { r(x - 3, y + 2, 2, 2, '#e74c3c'); r(x + 1, y + 2, 2, 2, '#e74c3c'); r(x - 3, y + 3, 6, 2, '#e74c3c'); r(x - 2, y + 5, 4, 1, '#e74c3c'); r(x - 1, y + 6, 2, 1, '#e74c3c'); }
  else if (b === 'ok') ptext('+', x - 1, y + 2, '#27ae60', null);
  else if (b === 'meh') ptext('-', x - 1, y + 2, '#e67e22', null);
  else if (b === 'angry') { ptext('!', x - 3, y + 2, '#e74c3c', null); ptext('!', x + 1, y + 2, '#e74c3c', null); }
  else if (b === 'price') ptext('$$', x - 4, y + 2, '#e74c3c', null);
  else if (b === 'stock') ptext('X', x - 1, y + 2, '#e74c3c', null);
  else if (b === 'think') ptext('?', x - 1, y + 2, '#2d3436', null);
}

function draw() {
  const h = phase === 'day' && R ? hourNow() : 11;
  drawBackground(h);
  if (R) {
    R.ovens.forEach(drawOven);
    R.cooks.forEach(drawCook);
  }
  drawCounter();
  // Entidades del salón ordenadas por profundidad
  const ents = [];
  for (let i = 0; i < S.tables; i++) ents.push({ y: tablePos(i).y + 1, d: () => drawTable(i) });
  if (R) for (const c of R.customers) ents.push({ y: c.y + (c.state === 'eating' ? 3 : 0), d: () => drawCustomer(c) });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
  if (R) {
    R.customers.forEach(drawBubble);
    R.floats.forEach(f => ptext(f.txt, Math.round(f.x), Math.round(f.y), f.col));
  }
  // Oscurecer de noche
  if (h >= 20) { cx.fillStyle = `rgba(20,10,60,${clamp((h - 20) / 3, 0, 1) * 0.18})`; cx.fillRect(0, 0, W, H); }
  if (paused && phase === 'day' && !urgent) {
    cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(0, 0, W, H);
    ptext('PAUSA', Math.round((W - textW('PAUSA')) / 2), 86, '#f7c548');
  }
}

// ---------- Bucle principal ----------
let last = performance.now(), hudAcc = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (phase === 'day' && !paused && R) {
    const sub = dt * speed;
    // pasos chicos para que x3 no rompa la simulación
    const n = Math.ceil(sub / 0.02);
    for (let i = 0; i < n && phase === 'day'; i++) update(sub / n);
  }
  if (S) draw();
  hudAcc += dt;
  if (hudAcc > 0.1) { hudAcc = 0; updateHud(); }
  requestAnimationFrame(loop);
}

// ---------- Inicio ----------
S = newGame(); rollMorning();
buildRuntime();
renderPanel();
requestAnimationFrame(loop);
// Hook para pruebas automatizadas
window.__pp = { get S() { return S; }, get R() { return R; }, get phase() { return phase; }, act, update };
