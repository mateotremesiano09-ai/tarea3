// Nonograma (Phaser, pixel art): cada tablero es un dibujo hecho a mano; se gana cuando las pistas de tu tablero
// coinciden con las del objetivo (así cualquier solución válida cuenta, aunque el dibujo no sea único).
// Rejugable: diez dibujos repartidos en 4 niveles (5×5, 7×7, 10×10, 10×10) que salen en otro orden cada vez,
// el dibujo aparece en color al resolverlo y hay una pista por nivel.
const W = 560, H = 560;
const TAMS = { 5: ['corazon', 'casa', 'copa'], 7: ['hongo', 'gato', 'llave'], 10: ['barco', 'arbol', 'pez', 'cohete'] };
const pistas = linea => { const r = []; let n = 0; for (const v of linea) { if (v === 1) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
const col = (m, x) => m.map(r => r[x]);

function nivel(g) {
  const n = g.n = [5, 7, 10, 10][Math.min(g.lvl - 1, 3)];
  g.dib = g.lvl === 4 ? g.otro : g.pick(TAMS[n]); if (g.lvl === 3) g.otro = g.pick(TAMS[10].filter(d => d !== g.dib));
  g.sol = window.ARTE.nonograma.__extra.dibujos[g.dib].map(r => [...r]);
  g.rows = g.sol.map(pistas); g.cols = [...Array(n).keys()].map(x => pistas(col(g.sol, x)));
  g.m = g.grid(n, n, 0); // 0 vacío, 1 pintado, 2 marcado con X
  const maxR = Math.max(...g.rows.map(r => r.length)), maxC = Math.max(...g.cols.map(c => c.length));
  g.ox = Math.max(70, maxR * 22 + 16); g.oy = Math.max(70, maxC * 20 + 16);
  g.cs = Math.floor(Math.min(W - g.ox - 10, H - g.oy - 10) / n);
  g.paint = null; g.pista = 1; g.revela = 0;
}
const igual = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

Kit.game({
  w: W, h: H, px: 4, bg: 'k', medallas: [700, 1000, 1200],
  controls: 'Clic pinta · clic derecho pone X · podés arrastrar · los números dicen los bloques seguidos de cada fila y columna · P pista',
  init(g) { g.lvl = 1; nivel(g); },
  update(g, dt) {
    if (g.revela > 0) { if ((g.revela -= dt) <= 0) { g.lvl++; if (g.lvl > 4) return g.win('Resolviste los 4 nonogramas'); nivel(g); } return; }
    if (g.hit('p')) g.pedir = true;
    if (g.pedir && g.pista > 0) { // pinta (o vacía) una casilla que está mal
      const malas = []; for (let y = 0; y < g.n; y++) for (let x = 0; x < g.n; x++) if ((g.m[y][x] === 1) !== (g.sol[y][x] === 1)) malas.push([x, y]);
      if (malas.length) { const [x, y] = g.pick(malas); g.m[y][x] = g.sol[y][x] ? 1 : 2; g.pista--; g.add(-30); g.sfx('power'); }
    }
    g.pedir = false;
    const x = Math.floor((g.mouse.x - g.ox) / g.cs), y = Math.floor((g.mouse.y - g.oy) / g.cs), dentro = x >= 0 && y >= 0 && x < g.n && y < g.n;
    const set = () => { if (g.m[y][x] !== g.paint) { g.m[y][x] = g.paint; g.tone(g.paint === 1 ? 500 : 300, 0.03, 'square', 0.02); } };
    if (dentro && (g.mouse.click || g.mouse.rclick)) { const modo = g.mouse.rclick ? 2 : 1; g.paint = g.m[y][x] === modo ? 0 : modo; set(); }
    else if (dentro && g.mouse.down && g.paint !== null) set(); // arrastre: mismo valor que el primer clic
    if (!g.mouse.down) g.paint = null;
    const bin = g.m.map(r => r.map(v => (v === 1 ? 1 : 0)));
    if (bin.every((r, i) => igual(pistas(r), g.rows[i])) && g.cols.every((c, x) => igual(pistas(col(bin, x)), c))) {
      g.add(g.n * 20 + Math.max(0, 200 - Math.floor(g.t)) + g.pista * 50); g.sfx('win'); g.revela = 1.6; g.t = 0;
      g.burst(g.ox + g.n * g.cs / 2, g.oy + g.n * g.cs / 2, 'Y', 30);
    }
    g.hud(`Nivel ${g.lvl}/4 (${g.n}x${g.n})`);
  },
  draw(g) {
    const { n, cs, ox, oy } = g;
    const bin = g.m.map(r => r.map(v => (v === 1 ? 1 : 0)));
    g.rows.forEach((r, i) => { const ok = igual(pistas(bin[i]), r); g.txt(r.join(' '), ox - 8, oy + i * cs + cs / 2, { al: 'r', s: 2, c: ok ? '4' : '0', sombra: false }); });
    g.cols.forEach((c, x) => { const ok = igual(pistas(col(bin, x)), c); c.forEach((v, j) => g.txt(v, ox + x * cs + cs / 2, oy - 12 - (c.length - 1 - j) * 20, { s: 2, c: ok ? '4' : '0', sombra: false })); });
    g.txt(`Nivel ${Math.min(4, g.lvl)}/4`, 10, 14, { al: 'l', s: 2, c: 'n', sombra: false });
    if (g.boton(`Pista ${g.pista}`, 10, 30, 90, 26, { s: 1, desactivado: !g.pista || !g.playing || g.revela > 0 })) g.pedir = true;
    g.rect(ox - 6, oy - 6, n * cs + 12, n * cs + 12, '0', 0.25); g.rect(ox - 3, oy - 3, n * cs + 6, n * cs + 6, '1');
    if (g.revela > 0) { g.spr(g.dib, ox, oy, { ox: 0, oy: 0, s: cs * Math.min(1, 1.6 - g.revela + 0.3) }); return; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const px = ox + x * cs, py = oy + y * cs, v = g.m[y][x];
      g.rect(px, py, cs, cs, (x + y) % 2 ? '4' : '5'); g.rect(px, py, cs, 1, '3', 0.5); g.rect(px, py, 1, cs, '3', 0.5);
      if (v === 1) { g.rect(px + 1, py + 1, cs - 2, cs - 2, '1'); g.rect(px + 1, py + 1, cs - 2, 3, '2'); g.rect(px + 3, py + 3, 3, 3, '3'); }
      if (v === 2) g.txt('×', px + cs / 2, py + cs / 2 + 1, { s: Math.max(2, Math.floor(cs / 14)), c: 'r', sombra: false });
    }
    for (let i = 0; i <= n; i += 5) { g.rect(ox + i * cs - 1, oy, 2, n * cs, '1'); g.rect(ox, oy + i * cs - 1, n * cs, 2, '1'); }
  },
});
