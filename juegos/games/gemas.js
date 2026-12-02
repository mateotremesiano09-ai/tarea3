// Gemas (Phaser, pixel art): intercambio con animación, cascadas con multiplicador, reloj que suma tiempo por combinaciones
// y remezcla automática cuando no quedan jugadas posibles.
// Rejugable: combinar 4 o más crea una gema bomba en el lugar del cambio; cuando la bomba entra en una línea
// explota todo el 3×3 alrededor (y puede encadenar otras bombas).
const N = 8, C = 60, TOP = 40, W = N * C, H = N * C + TOP;
const COL = ['R', 'B', 'Y', 'G', 'P', 'O'];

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
  do { g.b = g.grid(N, N, () => ({ c: g.ri(0, 5), ox: 0, oy: 0, bomba: false })); } while (matches(g.b).size || !hayJugada(g.b));
}
const quieto = g => g.b.every(r => r.every(c => Math.abs(c.ox) < 0.5 && Math.abs(c.oy) < 0.5));

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [3000, 8000, 15000],
  controls: 'Clic en una gema y después en una vecina (o arrastrá) · líneas de 3+ · con 4+ nace una gema bomba',
  init(g) { tablero(g); g.sel = null; g.time = 60; g.combo = 0; g.pend = null; g.idle = 0; g.nace = null; g.pista = null; },
  update(g, dt) {
    for (const r of g.b) for (const c of r) { c.ox *= Math.pow(0.0005, dt); c.oy = c.oy < 0 ? Math.min(0, c.oy + 900 * dt) : c.oy * Math.pow(0.0005, dt); }
    if ((g.time -= dt) <= 0) return g.over(`Se acabó el tiempo`);
    g.hud(`Tiempo ${Math.ceil(g.time)}`);
    if (!quieto(g)) return;
    if (g.pend) { // revisar el intercambio recién animado
      const { a, b } = g.pend; g.pend = null;
      const m = matches(g.b);
      if (!m.size) { swap(g, a, b); g.sfx('bad'); return; }
      g.combo = 0; g.nace = m.size >= 4 ? b : null;
    }
    const m = matches(g.b);
    if (m.size) {
      g.combo++; g.idle = 0;
      const pts = m.size * 10 * g.combo; g.add(pts); g.time = Math.min(90, g.time + m.size * 0.4);
      g.tone(400 + g.combo * 120, 0.12, 'triangle', 0.06);
      // las bombas que entran en la línea explotan su 3×3 (en cadena)
      const pila = [...m].filter(i => g.b[Math.floor(i / N)][i % N].bomba);
      while (pila.length) {
        const i = pila.pop(), bx = i % N, by = Math.floor(i / N); g.shake(8); g.sfx('boom'); g.burst(bx * C + C / 2, TOP + by * C + C / 2, 'O', 20, 200);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const x = bx + dx, y = by + dy, k = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || m.has(k)) continue;
          m.add(k); if (g.b[y][x].bomba) pila.push(k);
        }
        g.add(100);
      }
      let nace = null;
      if (g.nace && m.has(g.nace[1] * N + g.nace[0])) { nace = g.nace; m.delete(nace[1] * N + nace[0]); }
      g.nace = null;
      for (const i of m) { const x = i % N, y = Math.floor(i / N); g.burst(x * C + C / 2, TOP + y * C + C / 2, COL[g.b[y][x].c], 6); g.b[y][x].c = -1; g.b[y][x].bomba = false; }
      if (nace) { g.b[nace[1]][nace[0]].bomba = true; g.sfx('power'); g.float('¡Gema bomba!', nace[0] * C + C / 2, TOP + nace[1] * C, 'Y'); }
      if (g.combo > 1) g.float(`Cascada ×${g.combo}`, W / 2, H / 2, 'Y');
      for (let x = 0; x < N; x++) { // gravedad
        let w = N - 1;
        for (let y = N - 1; y >= 0; y--) if (g.b[y][x].c >= 0) { if (w !== y) { g.b[w][x].c = g.b[y][x].c; g.b[w][x].bomba = g.b[y][x].bomba; g.b[w][x].oy = (y - w) * C; g.b[y][x].c = -1; g.b[y][x].bomba = false; } w--; }
        for (let y = w; y >= 0; y--) { g.b[y][x].c = g.ri(0, 5); g.b[y][x].bomba = false; g.b[y][x].oy = -(w + 1) * C; }
      }
      return;
    }
    if (g.idle === 0 || !g.pista) g.pista = hayJugada(g.b); // solo se recalcula cuando cambió el tablero
    g.idle += dt;
    if (!g.pista) { g.float('Sin jugadas: mezclando', W / 2, H / 2, '5'); tablero(g); return; }
    // entrada
    const cx = Math.floor(g.mouse.x / C), cy = Math.floor((g.mouse.y - TOP) / C), dentro = cx >= 0 && cy >= 0 && cx < N && cy < N;
    if (g.mouse.click && dentro) {
      if (g.sel && Math.abs(g.sel[0] - cx) + Math.abs(g.sel[1] - cy) === 1) { intentar(g, g.sel, [cx, cy]); g.sel = null; }
      else { g.sel = [cx, cy]; g.sfx('click'); }
    } else if (g.mouse.down && g.sel && dentro && Math.abs(g.sel[0] - cx) + Math.abs(g.sel[1] - cy) === 1) { intentar(g, g.sel, [cx, cy]); g.sel = null; }
  },
  draw(g) {
    g.rect(0, 0, W, 8, '1'); g.rect(0, 0, W * Math.max(0, g.time) / 90, 8, g.time < 10 ? 'R' : 'G');
    g.txt(`Puntos ${g.score}`, W / 2, 24, { s: 2 });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      g.spr('casilla', x * C, TOP + y * C, { ox: 0, oy: 0, s: C / 16, t: (x + y) % 2 ? '3' : null });
      const c = g.b[y][x]; if (c.c < 0) continue;
      const sel = g.sel && g.sel[0] === x && g.sel[1] === y;
      const pista = g.pista && g.idle > 5 && ((g.pista[0] === x && g.pista[1] === y) || (g.pista[2] === x && g.pista[3] === y));
      if (sel || pista) g.rect(x * C + 3, TOP + y * C + 3, C - 6, C - 6, '5', sel ? 0.18 : 0.08 + Math.abs(Math.sin(g.t * 4)) * 0.15);
      const cx = x * C + C / 2 + c.ox, cy = TOP + y * C + C / 2 + c.oy;
      if (c.bomba) g.spr('aura', cx, cy, { s: 3.4, f: Math.floor(g.t * 6) % 2, t: COL[c.c] });
      g.spr('g' + c.c, cx, cy, { s: sel ? 3.4 + Math.sin(g.t * 10) * 0.2 : 3.4 });
      if (c.bomba) g.rect(cx - 3, cy - 3, 6, 6, '5', 0.6 + Math.sin(g.t * 8) * 0.4);
    }
  },
});

function swap(g, a, b) {
  const A = g.b[a[1]][a[0]], B = g.b[b[1]][b[0]];
  [A.c, B.c] = [B.c, A.c]; [A.bomba, B.bomba] = [B.bomba, A.bomba];
  A.ox = (b[0] - a[0]) * C; A.oy = (b[1] - a[1]) * C; B.ox = (a[0] - b[0]) * C; B.oy = (a[1] - b[1]) * C;
}
function intentar(g, a, b) { swap(g, a, b); g.pend = { a, b }; g.idle = 0; g.sfx('click'); }
