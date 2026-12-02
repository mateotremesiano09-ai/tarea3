// Apagá las Luces (Phaser, pixel art): niveles generados aplicando clics al azar sobre el tablero apagado (siempre resolubles).
// Rejugable: 10 tableros al azar, estrellas por resolver en el mínimo de clics, y desde el nivel 6 el patrón
// cambia a "cruz en X" (diagonales) para obligarte a repensar.
const N = 5, W = 440, H = 520, C = 70, OX = (W - N * C) / 2, OY = 100;
const CRUZ = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], EQUIS = [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]];

function nivel(g) {
  g.b = Array(N * N).fill(false); g.moves = 0; g.patron = g.lvl >= 6 ? EQUIS : CRUZ;
  const clics = Math.min(3 + g.lvl, 12), usados = new Set();
  while (usados.size < clics) usados.add(g.ri(0, N * N - 1));
  usados.forEach(i => alternar(g, i));
  if (g.b.every(v => !v)) return nivel(g); // en X hay combinaciones que se anulan
  g.par = clics; g.inicial = [...g.b]; g.paso = 0;
}
function alternar(g, i) {
  const x = i % N, y = Math.floor(i / N);
  for (const [dx, dy] of g.patron) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N) g.b[ny * N + nx] = !g.b[ny * N + nx]; }
}
function jugar(g, i) {
  alternar(g, i); g.moves++; g.sfx('click'); g.toque = { i, t: 0.2 };
  if (g.b.every(v => !v)) {
    const est = g.moves <= g.par ? 3 : g.moves <= g.par + 3 ? 2 : 1;
    g.estrellas += est; g.add(est * 40); g.sfx('win'); g.float('★'.repeat(est), W / 2, OY + N * C / 2, 'Y');
    g.lvl++; g.paso = 0.7;
  }
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [600, 900, 1200],
  controls: 'Cada clic cambia la lámpara y sus vecinas (en cruz; desde el nivel 6, en X) · apagalas todas',
  init(g) { g.lvl = 1; g.estrellas = 0; g.toque = null; nivel(g); },
  update(g, dt) {
    if (g.toque) { g.toque.t -= dt; if (g.toque.t <= 0) g.toque = null; }
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) { if (g.lvl > 10) return g.win(`Apagaste los 10 tableros con ${g.estrellas} estrellas`); nivel(g); } return; }
    if (g.mouse.click) { const x = Math.floor((g.mouse.x - OX) / C), y = Math.floor((g.mouse.y - OY) / C); if (x >= 0 && y >= 0 && x < N && y < N) jugar(g, y * N + x); }
    g.hud(`Nivel ${Math.min(10, g.lvl)}/10 · Clics ${g.moves} · Estrellas ${g.estrellas}`);
  },
  draw(g) {
    g.txt(`Nivel ${Math.min(10, g.lvl)}`, 16, 24, { al: 'l', s: 3 });
    g.txt(`Se puede en ${g.par} clics · llevás ${g.moves}`, 16, 56, { al: 'l', s: 1, c: '4' });
    g.txt(g.patron === EQUIS ? 'Patrón: X' : 'Patrón: +', W - 16, 24, { al: 'r', s: 2, c: g.patron === EQUIS ? 'M' : 'C' });
    for (let i = 0; i < N * N; i++) {
      const x = OX + (i % N) * C, y = OY + Math.floor(i / N) * C, on = g.b[i], hund = g.toque && g.toque.i === i ? 2 : 0;
      g.spr('zocalo', x, y, { ox: 0, oy: 0, s: C / 16 });
      if (on) g.spr('brillo', x + C / 2, y + C / 2, { s: 4.6, a: 0.5 + Math.sin(g.t * 6 + i) * 0.3 });
      g.spr('lampara', x + C / 2, y + C / 2 + hund, { f: on ? 1 : 0, s: 4 });
    }
    if (g.boton('Reiniciar nivel', W / 2 - 100, OY + N * C + 20, 200, 36, { s: 2, desactivado: !g.playing || g.paso > 0 })) { g.b = [...g.inicial]; g.moves = 0; g.sfx('click'); }
  },
});
