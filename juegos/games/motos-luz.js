// Motos de Luz: grilla, la IA mide espacio libre con flood fill limitado para elegir giros.
const CW = 80, CH = 60, S = 8;
const COLS = ['#3ef0ff', '#ff4fd8', '#ffd84a', '#7dff6b'];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

function libre(g, x, y) { return x >= 0 && y >= 0 && x < CW && y < CH && !g.grid[y][x]; }
function espacio(g, x, y, lim = 120) { // flood fill acotado: cuántas celdas alcanzo
  if (!libre(g, x, y)) return 0;
  const seen = new Set([y * CW + x]), q = [[x, y]];
  while (q.length && seen.size < lim) {
    const [cx, cy] = q.shift();
    for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy, k = ny * CW + nx; if (!seen.has(k) && libre(g, nx, ny)) { seen.add(k); q.push([nx, ny]); } }
  }
  return seen.size;
}
function ronda(g) {
  g.grid = g.grid0 = Kit.U.grid(CW, CH, 0);
  g.bikes = [
    { x: 10, y: 30, d: 0, alive: true }, { x: 70, y: 30, d: 2, alive: true },
    { x: 40, y: 8, d: 1, alive: true }, { x: 40, y: 52, d: 3, alive: true },
  ];
  g.bikes.forEach((b, i) => (g.grid[b.y][b.x] = i + 1));
  g.acc = 0; g.wait = 1.2; g.queue = [];
}

Kit.game({
  w: CW * S, h: CH * S, bg: '#04060c',
  controls: 'Flechas o WASD para girar. Sos la moto celeste.',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  scoreLabel: 'Rondas',
  init(g) { g.step = 0.06; ronda(g); },
  update(g, dt) {
    const map = { ArrowRight: 0, d: 0, ArrowDown: 1, s: 1, ArrowLeft: 2, a: 2, ArrowUp: 3, w: 3 };
    for (const k in map) if (g.hit(k)) g.queue.push(map[k]);
    if (g.wait > 0) { g.wait -= dt; return; }
    if ((g.acc += dt) < g.step) return;
    g.acc = 0;
    const me = g.bikes[0];
    while (g.queue.length) { const d = g.queue.shift(); if ((d + 2) % 4 !== me.d && d !== me.d) { me.d = d; break; } }
    // IA
    g.bikes.forEach((b, i) => {
      if (!i || !b.alive) return;
      const opts = [b.d, (b.d + 1) % 4, (b.d + 3) % 4].map(d => ({ d, s: espacio(g, b.x + DIRS[d][0], b.y + DIRS[d][1]) + (d === b.d ? 3 : 0) + Math.random() * 4 }));
      const ahead = opts[0].s;
      if (ahead < 60 || Math.random() < 0.03) b.d = opts.sort((a, c) => c.s - a.s)[0].d;
    });
    // mover todas y resolver choques (incluye choque de frente en la misma celda)
    const next = g.bikes.map(b => (b.alive ? { x: b.x + DIRS[b.d][0], y: b.y + DIRS[b.d][1] } : null));
    g.bikes.forEach((b, i) => {
      if (!b.alive) return;
      const n = next[i];
      const choque = !libre(g, n.x, n.y) || next.some((o, j) => j !== i && o && o.x === n.x && o.y === n.y);
      if (choque) { b.alive = false; g.burst(b.x * S, b.y * S, COLS[i], 25); g.sfx(i ? 'hit' : 'boom'); if (!i) g.shake(12); }
    });
    g.bikes.forEach((b, i) => { if (b.alive) { b.x = next[i].x; b.y = next[i].y; g.grid[b.y][b.x] = i + 1; } });
    const vivos = g.bikes.filter(b => b.alive).length;
    if (!me.alive) return g.over(`Ganaste ${g.score} rondas`);
    if (vivos === 1) { g.add(1); g.sfx('win'); g.step = Math.max(0.03, g.step * 0.92); ronda(g); }
    g.hud(`Rivales vivos: ${vivos - 1}`);
  },
  draw(g, k) {
    g.clear();
    k.strokeStyle = '#0c1424'; k.lineWidth = 1;
    for (let x = 0; x <= CW; x += 5) g.line(x * S, 0, x * S, CH * S, '#0c1424', 1);
    for (let y = 0; y <= CH; y += 5) g.line(0, y * S, CW * S, y * S, '#0c1424', 1);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const v = g.grid[y][x]; if (v) g.box(x * S + 1, y * S + 1, S - 2, S - 2, COLS[v - 1]); }
    g.bikes.forEach((b, i) => { if (b.alive) { k.shadowColor = COLS[i]; k.shadowBlur = 12; g.box(b.x * S - 1, b.y * S - 1, S + 2, S + 2, '#fff'); k.shadowBlur = 0; } });
    if (g.wait > 0) g.text(g.wait > 0.4 ? 'Preparados...' : '¡YA!', CW * S / 2, CH * S / 2, 36, '#fff');
  },
});
