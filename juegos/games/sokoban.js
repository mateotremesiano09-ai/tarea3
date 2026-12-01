// Empujacajas: 6 niveles propios (verificados a mano), deshacer ilimitado y reinicio.
// # pared · $ caja · . objetivo · * caja en objetivo · @ jugador
const NIVELES = [
  ['#######', '#     #', '# .$@ #', '#     #', '#######'],
  ['########', '#      #', '# $ $  #', '# .#.  #', '#   @  #', '########'],
  ['#########', '#   #   #', '# $   $ #', '#  ###  #', '#.  @  .#', '#########'],
  ['#######', '#.    #', '#.$$  #', '#. $ @#', '#     #', '#######'],
  ['########', '#      #', '# $  $ #', '#   #  #', '#  ..  #', '#  @   #', '########'],
  [' #######', ' #     #', '##$##$ #', '#  .   #', '# . ## #', '#  $ .@#', '########'],
];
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
  g.hist = []; g.moves = 0;
  g.ts = Math.min(64, Math.floor(Math.min(W / g.lw, (H - 40) / g.lh)));
}
function mover(g, d) {
  const n = g.p + d;
  if (g.walls.has(n)) return;
  if (g.boxes.has(n)) {
    const b = n + d;
    if (g.walls.has(b) || g.boxes.has(b)) return g.sfx('bad');
    g.hist.push({ p: g.p, boxes: new Set(g.boxes) });
    g.boxes.delete(n); g.boxes.add(b); g.sfx(g.goals.has(b) ? 'coin' : 'click');
  } else g.hist.push({ p: g.p, boxes: new Set(g.boxes) });
  g.p = n; g.moves++;
  if ([...g.boxes].every(b => g.goals.has(b))) {
    g.add(Math.max(20, 200 - g.moves)); g.sfx('win'); g.lvl++;
    if (g.lvl >= NIVELES.length) return g.win(`Resolviste los ${NIVELES.length} niveles`);
    cargar(g);
  }
}

Kit.game({
  w: W, h: H, bg: '#1b1a24',
  controls: 'Flechas / WASD mover · Z deshacer · R reiniciar nivel',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'z', 'r'],
  init(g) { g.lvl = 0; cargar(g); },
  update(g) {
    const m = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1, ArrowUp: -100, w: -100, ArrowDown: 100, s: 100 };
    for (const k in m) if (g.hit(k)) mover(g, m[k]);
    if (g.hit('z', 'u') && g.hist.length) { const h = g.hist.pop(); g.p = h.p; g.boxes = h.boxes; g.moves++; g.sfx('click'); }
    if (g.hit('r')) cargar(g);
    g.hud(`Nivel ${g.lvl + 1}/${NIVELES.length} · Movimientos ${g.moves}`);
  },
  draw(g, k) {
    g.clear();
    const ts = g.ts, ox = (W - g.lw * ts) / 2, oy = 40 + (H - 40 - g.lh * ts) / 2;
    const xy = key => [ox + (key % 100) * ts, oy + Math.floor(key / 100) * ts];
    for (let y = 0; y < g.lh; y++) for (let x = 0; x < g.lw; x++) { const key = y * 100 + x; if (!g.walls.has(key)) g.box(ox + x * ts, oy + y * ts, ts, ts, '#2c2a3a'); }
    for (const w of g.walls) { const [x, y] = xy(w); g.box(x, y, ts, ts, '#5a4d7a'); g.box(x, y, ts, 5, '#6f62a0'); }
    for (const t of g.goals) { const [x, y] = xy(t); g.circle(x + ts / 2, y + ts / 2, ts * 0.18, '#ffd23d'); }
    for (const b of g.boxes) {
      const [x, y] = xy(b), on = g.goals.has(b);
      g.rrect(x + 4, y + 4, ts - 8, ts - 8, 6, on ? '#4ad991' : '#c98a4b');
      k.strokeStyle = 'rgba(0,0,0,.3)'; k.lineWidth = 3; k.strokeRect(x + 10, y + 10, ts - 20, ts - 20);
    }
    const [px, py] = xy(g.p);
    g.circle(px + ts / 2, py + ts / 2, ts * 0.34, '#5b8cff'); g.circle(px + ts / 2 - 6, py + ts / 2 - 4, 3, '#fff'); g.circle(px + ts / 2 + 6, py + ts / 2 - 4, 3, '#fff');
    g.text(`Cajas en su lugar: ${[...g.boxes].filter(b => g.goals.has(b)).length}/${g.boxes.size}`, W / 2, 20, 16, '#ccd');
  },
});
