// Reversi: la CPU combina una tabla de valor por casilla (esquinas valen mucho) con limitar tu movilidad.
const N = 8, C = 64, W = N * C, H = N * C + 30;
const PESO = [
  [100, -20, 10, 5, 5, 10, -20, 100], [-20, -50, -2, -2, -2, -2, -50, -20], [10, -2, 1, 1, 1, 1, -2, 10], [5, -2, 1, 0, 0, 1, -2, 5],
  [5, -2, 1, 0, 0, 1, -2, 5], [10, -2, 1, 1, 1, 1, -2, 10], [-20, -50, -2, -2, -2, -2, -50, -20], [100, -20, 10, 5, 5, 10, -20, 100],
];
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

function volteos(b, x, y, p) {
  if (b[y][x]) return [];
  const out = [];
  for (const [dx, dy] of DIRS) {
    const linea = []; let cx = x + dx, cy = y + dy;
    while (cx >= 0 && cy >= 0 && cx < N && cy < N && b[cy][cx] === -p) { linea.push([cx, cy]); cx += dx; cy += dy; }
    if (linea.length && cx >= 0 && cy >= 0 && cx < N && cy < N && b[cy][cx] === p) out.push(...linea);
  }
  return out;
}
const movs = (b, p) => { const r = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const f = volteos(b, x, y, p); if (f.length) r.push({ x, y, f }); } return r; };
function poner(b, m, p) { const nb = b.map(r => [...r]); nb[m.y][m.x] = p; for (const [x, y] of m.f) nb[y][x] = p; return nb; }
const contar = (b, p) => b.flat().filter(v => v === p).length;

Kit.game({
  w: W, h: H, bg: '#0b5d3b',
  controls: 'Clic en una casilla marcada para poner tu ficha negra. Encerrá fichas blancas para darlas vuelta.',
  scoreLabel: 'Fichas',
  init(g) {
    g.b = g.grid(N, N, 0); g.b[3][3] = g.b[4][4] = -1; g.b[3][4] = g.b[4][3] = 1;
    g.turn = 1; g.wait = 0; g.flip = []; g.m = movs(g.b, 1);
  },
  update(g, dt) {
    if (g.wait > 0) { g.wait -= dt; return; }
    if (g.turn === -1) {
      const ms = movs(g.b, -1);
      if (ms.length) {
        let best = null;
        for (const m of ms) {
          const nb = poner(g.b, m, -1);
          const v = PESO[m.y][m.x] + m.f.length * 0.5 - movs(nb, 1).length * 3 + Math.random();
          if (!best || v > best.v) best = { m, v };
        }
        g.b = poner(g.b, best.m, -1); g.flip = best.m.f; g.lastM = best.m; g.sfx('click');
      }
      g.turn = 1; g.m = movs(g.b, 1);
      if (!g.m.length) { if (!movs(g.b, -1).length) return fin(g); g.float('No tenés jugadas: pasás', W / 2, H / 2, '#fff'); g.turn = -1; g.wait = 1; }
      return;
    }
    if (g.mouse.click) {
      const x = Math.floor(g.mouse.x / C), y = Math.floor(g.mouse.y / C);
      const m = g.m.find(m => m.x === x && m.y === y);
      if (!m) return;
      g.b = poner(g.b, m, 1); g.flip = m.f; g.lastM = m; g.sfx('coin');
      if (!movs(g.b, -1).length) { g.m = movs(g.b, 1); if (!g.m.length) return fin(g); g.float('La CPU pasa', W / 2, H / 2, '#fff'); return; }
      g.turn = -1; g.wait = 0.5;
    }
    g.score = contar(g.b, 1);
  },
  draw(g) {
    g.clear();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.box(x * C + 1, y * C + 1, C - 2, C - 2, '#0f7a4d'); }
    if (g.lastM) g.box(g.lastM.x * C + 1, g.lastM.y * C + 1, C - 2, C - 2, '#13915c');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = g.b[y][x]; if (!v) continue;
      g.circle(x * C + C / 2, y * C + C / 2 + 3, C * 0.4, 'rgba(0,0,0,.3)');
      g.circle(x * C + C / 2, y * C + C / 2, C * 0.4, v > 0 ? '#151515' : '#f4f4f4');
    }
    if (g.turn === 1 && g.playing) for (const m of g.m) g.circle(m.x * C + C / 2, m.y * C + C / 2, 7, 'rgba(0,0,0,.35)');
    g.hud(`Negras (vos) ${contar(g.b, 1)} · Blancas ${contar(g.b, -1)}`);
    g.text(g.turn === 1 ? 'Tu turno' : 'Juega la CPU...', W / 2, N * C + 15, 14, '#dfe');
  },
});

function fin(g) {
  const a = contar(g.b, 1), b = contar(g.b, -1); g.score = a;
  if (a > b) g.win(`${a} a ${b}`); else g.over(a === b ? `Empate ${a} a ${b}` : `Perdiste ${a} a ${b}`);
}
