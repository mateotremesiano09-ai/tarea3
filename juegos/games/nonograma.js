// Nonograma: dibujo aleatorio; se gana cuando las pistas de tu tablero coinciden con las del objetivo
// (así cualquier solución válida cuenta, aunque el dibujo no sea único).
const W = 560, H = 560;
const pistas = linea => { const r = []; let n = 0; for (const v of linea) { if (v === 1) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
const col = (m, x) => m.map(r => r[x]);

function nivel(g) {
  const n = g.n = [5, 7, 10, 10][Math.min(g.lvl - 1, 3)];
  g.sol = g.grid(n, n, () => (Math.random() < 0.58 ? 1 : 0));
  g.rows = g.sol.map(pistas); g.cols = [...Array(n).keys()].map(x => pistas(col(g.sol, x)));
  g.m = g.grid(n, n, 0); // 0 vacío, 1 pintado, 2 marcado con X
  const maxR = Math.max(...g.rows.map(r => r.length)), maxC = Math.max(...g.cols.map(c => c.length));
  g.ox = Math.max(70, maxR * 22 + 16); g.oy = Math.max(70, maxC * 20 + 16);
  g.cs = Math.floor(Math.min(W - g.ox - 10, H - g.oy - 10) / n);
  g.paint = null; g.errores = 0;
}
const igual = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

Kit.game({
  w: W, h: H, bg: '#f4f1ea',
  controls: 'Clic pinta · clic derecho pone X · podés arrastrar. Los números dicen los bloques seguidos de cada fila y columna.',
  init(g) { g.lvl = 1; nivel(g); },
  update(g) {
    const x = Math.floor((g.mouse.x - g.ox) / g.cs), y = Math.floor((g.mouse.y - g.oy) / g.cs), dentro = x >= 0 && y >= 0 && x < g.n && y < g.n;
    const set = () => { if (g.m[y][x] !== g.paint) { g.m[y][x] = g.paint; g.tone(g.paint === 1 ? 500 : 300, 0.03, 'square', 0.02); } };
    if (dentro && (g.mouse.click || g.mouse.rclick)) { const modo = g.mouse.rclick ? 2 : 1; g.paint = g.m[y][x] === modo ? 0 : modo; set(); }
    else if (dentro && g.mouse.down && g.paint !== null) set(); // arrastre: mismo valor que el primer clic
    if (!g.mouse.down) g.paint = null;
    const bin = g.m.map(r => r.map(v => (v === 1 ? 1 : 0)));
    if (bin.every((r, i) => igual(pistas(r), g.rows[i])) && g.cols.every((c, x) => igual(pistas(col(bin, x)), c))) {
      g.add(g.n * 20 + Math.max(0, 200 - Math.floor(g.t))); g.sfx('win'); g.lvl++;
      if (g.lvl > 4) return g.win('Resolviste los 4 nonogramas');
      nivel(g);
    }
    g.hud(`Nivel ${g.lvl}/4 (${g.n}x${g.n})`);
  },
  draw(g, k) {
    g.clear();
    const { n, cs, ox, oy } = g;
    const bin = g.m.map(r => r.map(v => (v === 1 ? 1 : 0)));
    g.rows.forEach((r, i) => { const ok = igual(pistas(bin[i]), r); g.text(r.join('  '), ox - 8, oy + i * cs + cs / 2, 15, ok ? '#9a9a9a' : '#222', 'right'); });
    g.cols.forEach((c, x) => { const ok = igual(pistas(col(bin, x)), c); c.forEach((v, j) => g.text(v, ox + x * cs + cs / 2, oy - 10 - (c.length - 1 - j) * 20, 15, ok ? '#9a9a9a' : '#222')); });
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const px = ox + x * cs, py = oy + y * cs, v = g.m[y][x];
      g.box(px, py, cs, cs, '#fff');
      if (v === 1) g.box(px + 2, py + 2, cs - 4, cs - 4, '#2b3a6e');
      if (v === 2) { g.line(px + 8, py + 8, px + cs - 8, py + cs - 8, '#c33', 2); g.line(px + cs - 8, py + 8, px + 8, py + cs - 8, '#c33', 2); }
    }
    for (let i = 0; i <= n; i++) { const w = i % 5 === 0 ? 2.5 : 1; g.line(ox + i * cs, oy, ox + i * cs, oy + n * cs, '#555', w); g.line(ox, oy + i * cs, ox + n * cs, oy + i * cs, '#555', w); }
  },
});
