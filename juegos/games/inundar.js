// Inundar (Phaser, pixel art): pintás la mancha que nace en la esquina; absorbe los vecinos del color elegido.
// Rejugable: tableros al azar con límite que baja nivel a nivel (5 niveles), cada color con su propio dibujo
// y bonus por movimientos sobrantes.
const N = 14, C = 30, W = N * C + 20, H = N * C + 150, OX = 10, OY = 56;
const COLS = ['R', 'B', 'Y', 'G', 'P', 'O'];

function mancha(g) {
  const c = g.b[0], seen = new Set([0]), st = [0];
  while (st.length) {
    const i = st.pop(), x = i % N, y = Math.floor(i / N);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * N + nx;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || seen.has(j) || g.b[j] !== c) continue;
      seen.add(j); st.push(j);
    }
  }
  return seen;
}
function nivel(g) {
  g.b = Array.from({ length: N * N }, () => g.ri(0, 5)); g.moves = 0; g.max = 27 - g.lvl * 1;
  g.onda = new Map(); g.paso = 0;
}
function elegir(g, c) {
  if (c === g.b[0] || g.paso > 0) return;
  const antes = mancha(g);
  for (const i of antes) g.b[i] = c;
  const despues = mancha(g);
  for (const i of despues) if (!antes.has(i)) { const x = i % N, y = Math.floor(i / N); g.onda.set(i, 0.3 + (x + y) * 0.01); }
  g.moves++; g.tone(300 + despues.size * 2, 0.08, 'triangle', 0.05);
  if (despues.size === N * N) {
    const sobra = g.max - g.moves; g.add(200 + sobra * 50); g.sfx('win'); g.float(`¡Nivel completo! +${200 + sobra * 50}`, W / 2, OY + N * C / 2, 'Y');
    g.lvl++; g.paso = 1;
  } else if (g.moves >= g.max) g.over(`Cubriste el ${Math.round(despues.size / (N * N) * 100)}% en el nivel ${g.lvl}`);
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [600, 1300, 1900],
  controls: 'Elegí colores para expandir la mancha de arriba a la izquierda · teclas 1-6',
  init(g) { g.lvl = 1; nivel(g); },
  update(g, dt) {
    for (const [i, t] of g.onda) { if (t - dt <= 0) g.onda.delete(i); else g.onda.set(i, t - dt); }
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) { if (g.lvl > 5) return g.win('Inundaste los 5 tableros'); nivel(g); } return; }
    for (let i = 0; i < 6; i++) if (g.hit(String(i + 1))) elegir(g, i);
    g.hud(`Nivel ${Math.min(5, g.lvl)}/5 · Movimientos ${g.moves}/${g.max}`);
  },
  draw(g) {
    const tam = mancha(g).size;
    g.txt(`Nivel ${Math.min(5, g.lvl)}/5`, OX, 16, { al: 'l', s: 2 });
    g.txt(`${g.moves}/${g.max} · ${Math.round(tam / (N * N) * 100)}%`, W - OX, 16, { al: 'r', s: 2, c: g.max - g.moves <= 3 ? 'R' : '4' });
    g.rect(OX, 32, W - 2 * OX, 10, '1'); g.rect(OX, 32, (W - 2 * OX) * tam / (N * N), 10, COLS[g.b[0]]);
    for (let i = 0; i < N * N; i++) {
      const x = OX + (i % N) * C, y = OY + Math.floor(i / N) * C, o = g.onda.get(i) || 0;
      g.spr('c' + g.b[i], x + C / 2, y + C / 2, { s: (C / 8) * (1 - o * 0.6) });
    }
    g.spr('gota', OX + 4, OY + 4, { s: 2 });
    const by = OY + N * C + 16;
    COLS.forEach((c, i) => {
      const x = OX + i * ((W - 2 * OX) / 6) + 4, w = (W - 2 * OX) / 6 - 8, act = g.b[0] === i;
      if (g.boton('', x, by, w, 56, { c: act ? '1' : '2', desactivado: !g.playing })) elegir(g, i);
      g.spr('c' + i, x + w / 2, by + 24, { s: 4, a: act ? 0.4 : 1 });
      g.txt(i + 1, x + w / 2, by + 48, { s: 1, c: '4' });
    });
  },
});
