// Gemas: intercambio con animación, cascadas con multiplicador, reloj que suma tiempo por combinaciones
// y remezcla automática cuando no quedan jugadas posibles.
const N = 8, C = 60, TOP = 40, W = N * C, H = N * C + TOP;
const COL = ['#ff4d6d', '#4dabff', '#ffd23d', '#5ee07a', '#b46bff', '#ff9a3c'];

function forma(g, k, t, x, y, s) {
  k.fillStyle = COL[t]; k.beginPath();
  const pts = [3, 4, 5, 6, 8, 0][t];
  if (!pts) k.arc(x, y, s, 0, 6.28);
  else for (let i = 0; i < pts; i++) { const a = -Math.PI / 2 + i / pts * 6.283 + (pts === 4 ? Math.PI / 4 : 0); k.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); }
  k.fill();
  k.fillStyle = 'rgba(255,255,255,.35)'; k.beginPath(); k.arc(x - s * 0.3, y - s * 0.3, s * 0.25, 0, 6.28); k.fill();
}
function matches(b) {
  const m = new Set();
  for (let y = 0; y < N; y++) for (let x = 0; x < N - 2; x++) { const v = b[y][x].c; if (v >= 0 && v === b[y][x + 1].c && v === b[y][x + 2].c) [0, 1, 2].forEach(i => m.add(y * N + x + i)); }
  for (let x = 0; x < N; x++) for (let y = 0; y < N - 2; y++) { const v = b[y][x].c; if (v >= 0 && v === b[y + 1][x].c && v === b[y + 2][x].c) [0, 1, 2].forEach(i => m.add((y + i) * N + x)); }
  return m;
}
function hayJugada(b) {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const nx = x + dx, ny = y + dy; if (nx >= N || ny >= N) continue;
    [b[y][x].c, b[ny][nx].c] = [b[ny][nx].c, b[y][x].c];
    const ok = matches(b).size > 0;
    [b[y][x].c, b[ny][nx].c] = [b[ny][nx].c, b[y][x].c];
    if (ok) return [x, y, nx, ny]; // la jugada sirve también como pista
  }
  return null;
}
function tablero(g) {
  do { g.b = g.grid(N, N, () => ({ c: g.ri(0, 5), ox: 0, oy: 0 })); } while (matches(g.b).size || !hayJugada(g.b));
}
const quieto = g => g.b.every(r => r.every(c => Math.abs(c.ox) < 0.5 && Math.abs(c.oy) < 0.5));

Kit.game({
  w: W, h: H, bg: '#15122b',
  controls: 'Clic en una gema y después en una vecina (o arrastrá). Formá líneas de 3+.',
  init(g) { tablero(g); g.sel = null; g.time = 60; g.combo = 0; g.pend = null; g.idle = 0; },
  update(g, dt) {
    for (const r of g.b) for (const c of r) { c.ox *= Math.pow(0.0005, dt); c.oy = c.oy < 0 ? Math.min(0, c.oy + 900 * dt) : c.oy * Math.pow(0.0005, dt); }
    if ((g.time -= dt) <= 0) return g.over(`Se acabó el tiempo`);
    g.hud(`Tiempo ${Math.ceil(g.time)}`);
    if (!quieto(g)) return;
    if (g.pend) { // revisar el intercambio recién animado
      const { a, b } = g.pend; g.pend = null;
      const m = matches(g.b);
      if (!m.size) { swap(g, a, b); g.sfx('bad'); return; }
      g.combo = 0;
    }
    const m = matches(g.b);
    if (m.size) {
      g.combo++; g.idle = 0;
      const pts = m.size * 10 * g.combo; g.add(pts); g.time = Math.min(90, g.time + m.size * 0.4);
      g.tone(400 + g.combo * 120, 0.12, 'triangle', 0.06);
      for (const i of m) { const x = i % N, y = Math.floor(i / N); g.burst(x * C + C / 2, TOP + y * C + C / 2, COL[g.b[y][x].c], 6); g.b[y][x].c = -1; }
      if (g.combo > 1) g.float(`Cascada x${g.combo}`, W / 2, H / 2, '#ffd23d');
      for (let x = 0; x < N; x++) { // gravedad
        let w = N - 1;
        for (let y = N - 1; y >= 0; y--) if (g.b[y][x].c >= 0) { if (w !== y) { g.b[w][x].c = g.b[y][x].c; g.b[w][x].oy = (y - w) * C; g.b[y][x].c = -1; } w--; }
        for (let y = w; y >= 0; y--) { g.b[y][x].c = g.ri(0, 5); g.b[y][x].oy = -(w + 1) * C; }
      }
      return;
    }
    if (g.idle === 0 || !g.pista) g.pista = hayJugada(g.b); // solo se recalcula cuando cambió el tablero
    g.idle += dt;
    if (!g.pista) { g.float('Sin jugadas: mezclando', W / 2, H / 2, '#fff'); tablero(g); return; }
    // entrada
    const cx = Math.floor(g.mouse.x / C), cy = Math.floor((g.mouse.y - TOP) / C), dentro = cx >= 0 && cy >= 0 && cx < N && cy < N;
    if (g.mouse.click && dentro) {
      if (g.sel && Math.abs(g.sel[0] - cx) + Math.abs(g.sel[1] - cy) === 1) { intentar(g, g.sel, [cx, cy]); g.sel = null; }
      else { g.sel = [cx, cy]; g.sfx('click'); }
    } else if (g.mouse.down && g.sel && dentro && Math.abs(g.sel[0] - cx) + Math.abs(g.sel[1] - cy) === 1) { intentar(g, g.sel, [cx, cy]); g.sel = null; }
  },
  draw(g, k) {
    g.clear();
    g.box(0, 0, W * Math.max(0, g.time) / 90, 8, g.time < 10 ? '#ff4d6d' : '#5ee07a');
    g.text(`Puntos ${g.score}`, W / 2, 24, 16, '#fff');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      g.box(x * C, TOP + y * C, C, C, (x + y) % 2 ? '#1c1838' : '#221d42');
      const c = g.b[y][x]; if (c.c < 0) continue;
      const sel = g.sel && g.sel[0] === x && g.sel[1] === y;
      if (sel) g.rrect(x * C + 2, TOP + y * C + 2, C - 4, C - 4, 10, 'rgba(255,255,255,.15)');
      if (g.pista && g.idle > 5 && ((g.pista[0] === x && g.pista[1] === y) || (g.pista[2] === x && g.pista[3] === y))) g.rrect(x * C + 3, TOP + y * C + 3, C - 6, C - 6, 10, `rgba(255,255,255,${0.12 + Math.abs(Math.sin(g.t * 4)) * 0.2})`);
      forma(g, k, c.c, x * C + C / 2 + c.ox, TOP + y * C + C / 2 + c.oy, sel ? 24 + Math.sin(g.t * 10) * 2 : 22);
    }
  },
});

function swap(g, a, b) {
  const A = g.b[a[1]][a[0]], B = g.b[b[1]][b[0]];
  [A.c, B.c] = [B.c, A.c];
  A.ox = (b[0] - a[0]) * C; A.oy = (b[1] - a[1]) * C; B.ox = (a[0] - b[0]) * C; B.oy = (a[1] - b[1]) * C;
}
function intentar(g, a, b) { swap(g, a, b); g.pend = { a, b }; g.idle = 0; g.sfx('click'); }
