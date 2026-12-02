// Empujacajas (Phaser, pixel art): 10 niveles propios, verificados con un solucionador BFS (el mínimo de movimientos
// de cada uno está en PAR), deshacer ilimitado y reinicio.
// Rejugable: cada nivel da de 1 a 3 estrellas según lo cerca que quedes del mínimo; volvé para sacar las 30.
// # pared · $ caja · . objetivo · * caja en objetivo · @ jugador
const NIVELES = [
  ['#######', '#     #', '# .$@ #', '#     #', '#######'],
  ['########', '#      #', '# $ $  #', '# .#.  #', '#   @  #', '########'],
  ['#######', '#.    #', '#.$$  #', '#. $ @#', '#     #', '#######'],
  ['#######', '#. . .#', '# $$$ #', '#  @  #', '#######'],
  ['########', '#      #', '# $  $ #', '#   #  #', '#  ..  #', '#  @   #', '########'],
  ['#########', '#   #   #', '# $   $ #', '#  ###  #', '#.  @  .#', '#########'],
  [' #######', ' #     #', '##$##$ #', '#  .   #', '# . ## #', '#  $ .@#', '########'],
  ['########', '#  #   #', '# $$ . #', '#  @#. #', '## ##  #', '#      #', '########'],
  ['  #####', '###   #', '#.@$  #', '### $.#', '#.##$ #', '# # . ##', '#$ *$$.#', '#   .  #', '########'],
  ['#########', '#.  #  .#', '# $   $ #', '## # # ##', '#  $@$  #', '#.     .#', '#########'],
];
const PAR = [1, 10, 11, 11, 19, 24, 24, 26, 34, 39];
const W = 640, H = 520;

function cargar(g) {
  const L = NIVELES[g.lvl];
  g.walls = new Set(); g.goals = new Set(); g.boxes = new Set();
  g.lw = Math.max(...L.map(r => r.length)); g.lh = L.length;
  L.forEach((r, y) => [...r].forEach((c, x) => {
    const k = y * 100 + x;
    if (c === '#') g.walls.add(k);
    if (c === '.' || c === '*') g.goals.add(k);
    if (c === '$' || c === '*') g.boxes.add(k);
    if (c === '@') g.p = k;
  }));
  g.hist = []; g.moves = 0; g.dir = 1; g.paso = 0; g.fin = 0;
  g.ts = Math.min(64, Math.floor(Math.min(W / g.lw, (H - 40) / g.lh)));
}
function mover(g, d) {
  const n = g.p + d;
  if (d === 1 || d === -1) g.dir = d;
  if (g.walls.has(n)) return;
  if (g.boxes.has(n)) {
    const b = n + d;
    if (g.walls.has(b) || g.boxes.has(b)) return g.sfx('bad');
    g.hist.push({ p: g.p, boxes: new Set(g.boxes) });
    g.boxes.delete(n); g.boxes.add(b); g.sfx(g.goals.has(b) ? 'coin' : 'click');
  } else g.hist.push({ p: g.p, boxes: new Set(g.boxes) });
  g.p = n; g.moves++; g.paso++;
  if ([...g.boxes].every(b => g.goals.has(b))) {
    const par = PAR[g.lvl], est = g.moves <= par ? 3 : g.moves <= par * 1.5 ? 2 : 1;
    g.estrellas += est; g.add(est * 100 + Math.max(0, 100 - (g.moves - par))); g.sfx('win');
    g.float('★'.repeat(est), W / 2, H / 2, 'Y'); g.fin = 0.9;
  }
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [1500, 2500, 3600],
  controls: 'Flechas / WASD mover · Z deshacer · R reiniciar nivel · terminá cerca del mínimo para sacar 3 estrellas',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'z', 'r'],
  init(g) { g.lvl = 0; g.estrellas = 0; cargar(g); },
  update(g, dt) {
    if (g.fin > 0) { if ((g.fin -= dt) <= 0) { g.lvl++; if (g.lvl >= NIVELES.length) return g.win(`Resolviste los ${NIVELES.length} niveles con ${g.estrellas} estrellas`); cargar(g); } return; }
    const m = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1, ArrowUp: -100, w: -100, ArrowDown: 100, s: 100 };
    for (const k in m) if (g.hit(k)) mover(g, m[k]);
    if (g.hit('z', 'u') && g.hist.length) { const h = g.hist.pop(); g.p = h.p; g.boxes = h.boxes; g.moves++; g.sfx('click'); }
    if (g.hit('r')) cargar(g);
    g.hud(`Nivel ${g.lvl + 1}/${NIVELES.length} · Movimientos ${g.moves} (mínimo ${PAR[g.lvl]}) · Estrellas ${g.estrellas}`);
  },
  draw(g) {
    const ts = g.ts, ox = (W - g.lw * ts) / 2, oy = 40 + (H - 40 - g.lh * ts) / 2, sc = ts / 16;
    const xy = key => [ox + (key % 100) * ts, oy + Math.floor(key / 100) * ts];
    // piso solo adentro: relleno desde el jugador (lo de afuera de las paredes queda vacío)
    const adentro = new Set([g.p]), pila = [g.p];
    while (pila.length) { const k = pila.pop(); for (const d of [1, -1, 100, -100]) { const n = k + d; if (!adentro.has(n) && !g.walls.has(n) && n >= 0 && n % 100 < g.lw && n < g.lh * 100) { adentro.add(n); pila.push(n); } } }
    for (const k of adentro) { const [x, y] = xy(k); g.spr('piso', x, y, { ox: 0, oy: 0, s: sc }); }
    for (const w of g.walls) { const [x, y] = xy(w); g.spr('pared', x, y, { ox: 0, oy: 0, s: sc }); }
    for (const t of g.goals) { const [x, y] = xy(t); g.spr('meta', x, y, { ox: 0, oy: 0, s: sc, a: 0.6 + Math.sin(g.t * 4) * 0.3 }); }
    for (const b of g.boxes) { const [x, y] = xy(b); g.spr('caja', x, y, { ox: 0, oy: 0, s: sc, f: g.goals.has(b) ? 1 : 0 }); }
    const [px, py] = xy(g.p);
    g.spr('chango', px + ts / 2, py + ts / 2, { s: sc, f: g.paso % 2, fx: g.dir < 0 });
    g.txt(`Nivel ${g.lvl + 1} · cajas ${[...g.boxes].filter(b => g.goals.has(b)).length}/${g.boxes.size} · mov ${g.moves}/${PAR[g.lvl]}`, W / 2, 20, { s: 2 });
  },
});
