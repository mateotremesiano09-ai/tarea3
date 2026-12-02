// Reversi (Phaser, pixel art): la CPU combina una tabla de valor por casilla (esquinas valen mucho) con limitar tu movilidad.
// Rejugable: serie de partidas; cada victoria la CPU juega con menos azar, las fichas giran animadas
// y el puntaje suma la diferencia de fichas de cada partida ganada.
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
  w: W, h: H, px: 4, bg: '0', medallas: [40, 90, 150],
  controls: 'Clic en una casilla marcada para poner tu ficha negra · encerrá fichas blancas para darlas vuelta',
  init(g) { g.serie = 0; g.total = 0; partidaR(g); },
  update(g, dt) {
    g.giro = Math.max(0, g.giro - dt * 4);
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) partidaR(g); return; }
    if (g.wait > 0) { g.wait -= dt; return; }
    if (g.turn === -1) {
      const ms = movs(g.b, -1);
      if (ms.length) {
        let best = null;
        for (const m of ms) {
          const nb = poner(g.b, m, -1);
          const v = PESO[m.y][m.x] + m.f.length * 0.5 - movs(nb, 1).length * 3 + Math.random() * Math.max(0, 40 - g.serie * 12);
          if (!best || v > best.v) best = { m, v };
        }
        g.b = poner(g.b, best.m, -1); g.flip = best.m.f; g.lastM = best.m; g.giro = 1; g.sfx('click');
      }
      g.turn = 1; g.m = movs(g.b, 1);
      if (!g.m.length) { if (!movs(g.b, -1).length) return fin(g); g.float('No tenés jugadas: pasás', W / 2, H / 2, '5'); g.turn = -1; g.wait = 1; }
      return;
    }
    if (g.mouse.click) {
      const x = Math.floor(g.mouse.x / C), y = Math.floor(g.mouse.y / C);
      const m = g.m.find(m => m.x === x && m.y === y);
      if (!m) return;
      g.b = poner(g.b, m, 1); g.flip = m.f; g.lastM = m; g.giro = 1; g.sfx('coin');
      if (!movs(g.b, -1).length) { g.m = movs(g.b, 1); if (!g.m.length) return fin(g); g.float('La CPU pasa', W / 2, H / 2, '5'); return; }
      g.turn = -1; g.wait = 0.5;
    }
  },
  draw(g) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.spr('pano', x * C, y * C, { ox: 0, oy: 0 });
    if (g.lastM) g.rect(g.lastM.x * C + 2, g.lastM.y * C + 2, C - 4, C - 4, 'L', 0.25);
    const volteada = new Set(g.flip.map(([x, y]) => x + ',' + y));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = g.b[y][x]; if (!v) continue;
      // las que se dieron vuelta pasan por el canto (cuadro 1) mientras dura el giro
      const f = volteada.has(x + ',' + y) && g.giro > 0.4 ? 1 : v > 0 ? 0 : 2;
      g.spr('disco', x * C + C / 2, y * C + C / 2, { f });
    }
    if (g.turn === 1 && g.playing && !g.paso) for (const m of g.m) g.rect(m.x * C + C / 2 - 4, m.y * C + C / 2 - 4, 8, 8, '0', 0.45);
    g.hud(`Partida ${g.serie + 1} · Negras (vos) ${contar(g.b, 1)} · Blancas ${contar(g.b, -1)}`);
    g.txt(g.turn === 1 ? 'Tu turno' : 'Juega la CPU...', W / 2, N * C + 15, { s: 2 });
  },
});

function partidaR(g) {
  g.b = g.grid(N, N, 0); g.b[3][3] = g.b[4][4] = -1; g.b[3][4] = g.b[4][3] = 1;
  g.turn = 1; g.wait = 0; g.flip = []; g.m = movs(g.b, 1); g.paso = 0; g.giro = 0; g.lastM = null;
}
function fin(g) {
  const a = contar(g.b, 1), b = contar(g.b, -1);
  if (a > b) { g.serie++; g.add(a - b); g.sfx('win'); g.float(`¡Ganaste ${a} a ${b}! +${a - b}`, W / 2, H / 2, 'Y'); g.paso = 2; g.turn = 0; }
  else g.over(a === b ? `Empate ${a} a ${b} · ganaste ${g.serie} partidas` : `Perdiste ${a} a ${b} · ganaste ${g.serie} partidas`);
}
