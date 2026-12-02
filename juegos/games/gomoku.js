// Gomoku (Phaser, pixel art): la CPU puntúa cada casilla vacía por patrones (atacar y defender) en las 4 direcciones.
// Rejugable: serie que alterna quién empieza y la CPU se vuelve más precisa con cada victoria tuya.
const N = 15, C = 36, M = 24, W = N * C + M, H = N * C + M + 30;
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];

function linea(b, x, y, dx, dy, p) { // cuenta seguidas si p juega en (x,y) y extremos abiertos
  let n = 1, abiertos = 0;
  for (const s of [1, -1]) {
    let cx = x + dx * s, cy = y + dy * s;
    while (cx >= 0 && cy >= 0 && cx < N && cy < N && b[cy][cx] === p) { n++; cx += dx * s; cy += dy * s; }
    if (cx >= 0 && cy >= 0 && cx < N && cy < N && !b[cy][cx]) abiertos++;
  }
  return [n, abiertos];
}
function valor(n, ab) {
  if (n >= 5) return 1e6;
  if (!ab) return 0;
  return { 4: ab === 2 ? 5e4 : 4e3, 3: ab === 2 ? 3e3 : 300, 2: ab === 2 ? 200 : 30, 1: ab === 2 ? 10 : 2 }[n] || 0;
}
function puntaje(b, x, y, p) { let s = 0; for (const [dx, dy] of DIRS) s += valor(...linea(b, x, y, dx, dy, p)); return s; }
function gana(b, x, y, p) {
  for (const [dx, dy] of DIRS) { const [n] = linea(b, x, y, dx, dy, p); if (n >= 5) return true; }
  return false;
}

Kit.game({
  w: W, h: H, px: 3, bg: 'k', medallas: [1, 3, 5],
  controls: 'Clic en una intersección. Hacé 5 en línea (horizontal, vertical o diagonal). Sos las negras.',
  scoreLabel: 'Victorias',
  init(g) { g.b = g.grid(N, N, 0); g.turn = 1; g.wait = 0; g.last = null; g.partidas = 0; },
  update(g, dt) {
    if (g.wait > 0) { if ((g.wait -= dt) <= 0 && g.reset) { g.b = g.grid(N, N, 0); g.turn = g.partidas % 2 ? -1 : 1; g.reset = false; g.last = null; } return; }
    if (g.turn === -1) {
      let best = null;
      const vacio = !g.b.flat().some(Boolean);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (g.b[y][x]) continue;
        let cerca = vacio && x === 7 && y === 7;
        for (let dy = -2; dy <= 2 && !cerca; dy++) for (let dx = -2; dx <= 2; dx++) if (g.b[y + dy] && g.b[y + dy][x + dx]) { cerca = true; break; }
        if (!cerca) continue;
        const v = (puntaje(g.b, x, y, -1) * 1.1 + puntaje(g.b, x, y, 1)) * (1 + Math.random() * Math.max(0, 0.6 - g.score * 0.15)) + Math.random();
        if (!best || v > best.v) best = { x, y, v };
      }
      g.b[best.y][best.x] = -1; g.last = best; g.sfx('click');
      if (gana(g.b, best.x, best.y, -1)) { g.sfx('lose'); return g.over(`Ganaste ${g.score} partidas`); }
      g.turn = 1; return;
    }
    if (!g.mouse.click) return;
    const x = Math.round((g.mouse.x - M / 2 - C / 2) / C), y = Math.round((g.mouse.y - M / 2 - C / 2) / C);
    if (x < 0 || y < 0 || x >= N || y >= N || g.b[y][x]) return;
    g.b[y][x] = 1; g.last = { x, y }; g.sfx('click');
    if (gana(g.b, x, y, 1)) { g.add(1); g.partidas++; g.sfx('win'); g.float('¡Cinco en línea!', W / 2, H / 2, 'Y'); g.wait = 1.8; g.reset = true; return; }
    if (g.b.flat().every(Boolean)) { g.partidas++; g.wait = 1.5; g.reset = true; return; }
    g.turn = -1; g.wait = 0.25;
  },
  draw(g) {
    const px = i => M / 2 + C / 2 + i * C;
    g.rect(0, 0, W, N * C + M, 'k');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.spr('cruce', px(x), px(y), { s: 3 });
    for (const [a, b] of [[3, 3], [3, 11], [11, 3], [11, 11], [7, 7]]) g.rect(px(a) - 4, px(b) - 4, 8, 8, 'N');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = g.b[y][x]; if (!v) continue;
      g.spr(v > 0 ? 'negra' : 'blanca', px(x), px(y), { s: 3 });
    }
    if (g.last) g.spr('marca', px(g.last.x), px(g.last.y), { s: 2 });
    g.rect(0, N * C + M, W, 30, 'N');
    g.txt(g.turn === 1 ? 'Tu turno' : 'Juega la CPU...', W / 2, H - 15, { s: 2 });
    g.hud(`Partida ${g.partidas + 1} · Victorias ${g.score}`);
  },
});
