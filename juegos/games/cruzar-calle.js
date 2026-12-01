// Cruzar la Calle: saltos por casilla, carriles de autos y de troncos que te arrastran, 5 metas por nivel.
const T = 40, CW = 13, CH = 13, W = CW * T, H = CH * T + 30;
const GOALS = [1, 4, 6, 8, 11];

function carriles(g) {
  const v = 1 + (g.level - 1) * 0.18;
  g.lanes = [
    // río (filas 1..5): troncos (largo en casillas)
    { y: 1, kind: 'log', sp: 70 * v, len: 3, gap: 6 }, { y: 2, kind: 'log', sp: -50 * v, len: 4, gap: 5 },
    { y: 3, kind: 'log', sp: 90 * v, len: 2, gap: 4 }, { y: 4, kind: 'log', sp: -60 * v, len: 3, gap: 5 },
    { y: 5, kind: 'log', sp: 55 * v, len: 4, gap: 6 },
    // calle (filas 7..11)
    { y: 7, kind: 'car', sp: -120 * v, len: 2, gap: 5 }, { y: 8, kind: 'car', sp: 80 * v, len: 1, gap: 4 },
    { y: 9, kind: 'car', sp: -60 * v, len: 3, gap: 6 }, { y: 10, kind: 'car', sp: 100 * v, len: 1, gap: 3 },
    { y: 11, kind: 'car', sp: -70 * v, len: 1, gap: 4 },
  ];
  for (const l of g.lanes) {
    l.objs = []; l.color = l.kind === 'car' ? g.pick(['#ff5a5a', '#ffd84a', '#4aa8ff', '#c77dff', '#ff9a3c']) : '#8b5a2b';
    for (let x = -T * 2; x < W + T * 6; x += (l.len + l.gap) * T * g.rnd(0.8, 1.2)) l.objs.push(x);
  }
}
function respawn(g) { g.f = { x: 6 * T, y: 12 }; g.timer = 30; g.maxY = 12; }

Kit.game({
  w: W, h: H, bg: '#111',
  controls: 'Flechas o WASD para saltar de a una casilla',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  init(g) { g.level = 1; g.lives = 3; g.filled = new Set(); carriles(g); respawn(g); },
  update(g, dt) {
    const f = g.f;
    const mv = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    for (const k in mv) if (g.hit(k)) {
      const nx = f.x + mv[k][0] * T, ny = f.y + mv[k][1];
      if (nx >= 0 && nx <= W - T && ny >= 0 && ny <= 12) { f.x = nx; f.y = ny; g.sfx('jump'); if (ny < g.maxY) { g.maxY = ny; g.add(10); } }
    }
    for (const l of g.lanes) {
      const span = (W + T * 8);
      l.objs = l.objs.map(x => { x += l.sp * dt; if (l.sp > 0 && x > W + T * 2) x -= span + l.len * T; if (l.sp < 0 && x < -l.len * T - T * 2) x += span + l.len * T; return x; });
    }
    const lane = g.lanes.find(l => l.y === f.y);
    const cx = f.x + T / 2;
    if (lane && lane.kind === 'car' && lane.objs.some(x => cx > x + 4 && cx < x + lane.len * T - 4 + T * 0.4 && f.x + T - 8 > x && f.x + 8 < x + lane.len * T)) return morir(g, 'Te atropellaron');
    if (lane && lane.kind === 'log') {
      if (!lane.objs.some(x => cx > x && cx < x + lane.len * T)) return morir(g, 'Caíste al agua');
      f.x += lane.sp * dt;
      if (f.x < -T / 2 || f.x > W - T / 2) return morir(g, 'El río te llevó');
    }
    if (f.y === 0) {
      const slot = GOALS.find(c => Math.abs(cx - (c * T + T / 2)) < T * 0.6);
      if (slot === undefined || g.filled.has(slot)) return morir(g, 'No era una meta libre');
      g.filled.add(slot); g.add(100 + Math.floor(g.timer) * 5); g.sfx('coin'); g.burst(slot * T + T / 2, T / 2, '#7dff6b', 20);
      if (g.filled.size === 5) { g.level++; g.add(500); g.sfx('win'); g.filled.clear(); carriles(g); }
      respawn(g);
    }
    if ((g.timer -= dt) <= 0) return morir(g, 'Se acabó el tiempo');
    g.hud(`Nivel ${g.level} · Vidas ${g.lives} · Tiempo ${Math.ceil(g.timer)}`);
  },
  draw(g, k) {
    g.clear();
    g.box(0, 0, W, T, '#1f5f2f');
    for (const c of GOALS) { g.box(c * T + 2, 4, T - 4, T - 4, '#123d55'); if (g.filled.has(c)) g.circle(c * T + T / 2, T / 2, 12, '#7dff6b'); }
    g.box(0, T, W, 5 * T, '#123d75');
    g.box(0, 6 * T, W, T, '#4a3a6a'); g.box(0, 12 * T, W, T, '#4a3a6a');
    g.box(0, 7 * T, W, 5 * T, '#2a2a2e');
    for (let y = 8; y < 12; y++) for (let x = 0; x < W; x += 40) g.box(x + 8, y * T - 1, 20, 2, '#888');
    for (const l of g.lanes) for (const x of l.objs) {
      const y = l.y * T;
      if (l.kind === 'log') { g.rrect(x, y + 6, l.len * T, T - 12, 12, l.color); for (let i = 1; i < l.len; i++) g.box(x + i * T, y + 10, 2, T - 20, '#6b4420'); }
      else {
        g.rrect(x + 2, y + 6, l.len * T - 4 + T * 0.4, T - 12, 6, l.color);
        g.box(x + (l.sp > 0 ? l.len * T - 6 : 8), y + 10, 8, T - 20, 'rgba(200,240,255,.7)');
      }
    }
    const f = g.f;
    g.circle(f.x + T / 2, f.y * T + T / 2, 14, '#7dff6b');
    g.circle(f.x + T / 2 - 6, f.y * T + T / 2 - 8, 5, '#fff'); g.circle(f.x + T / 2 + 6, f.y * T + T / 2 - 8, 5, '#fff');
    g.circle(f.x + T / 2 - 6, f.y * T + T / 2 - 8, 2, '#000'); g.circle(f.x + T / 2 + 6, f.y * T + T / 2 - 8, 2, '#000');
    g.box(0, CH * T, W * (g.timer / 30), 30, g.timer < 8 ? '#ff5a5a' : '#7dff6b');
    g.text('TIEMPO', 40, CH * T + 15, 13, '#111');
  },
});

function morir(g, msg) {
  g.lives--; g.sfx('hit'); g.shake(10); g.burst(g.f.x + T / 2, g.f.y * T + T / 2, '#7dff6b', 20);
  if (g.lives <= 0) return g.over(msg + ` · Nivel ${g.level}`);
  g.float(msg, W / 2, H / 2, '#fff');
  respawn(g);
}
