// Colapso (Phaser, pixel art): grupos de 2+ del mismo color se eliminan; gravedad hacia abajo y columnas vacías se corren a la izquierda.
// Rejugable: tableros al azar, puntaje cuadrático por grupo y 3 martillos que rompen un bloque suelto
// (te pueden salvar cuando ya no quedan grupos).
const CW = 14, CH = 10, C = 40, TOP = 36, W = CW * C, H = CH * C + TOP;
const COL = ['R', 'B', 'Y', 'G', 'P'];

function grupo(g, x, y) {
  const c = g.b[x][y]; if (c < 0) return [];
  const seen = new Set([x + ',' + y]), st = [[x, y]];
  while (st.length) {
    const [cx, cy] = st.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= CW || ny >= CH || seen.has(k) || g.b[nx][ny] !== c) continue;
      seen.add(k); st.push([nx, ny]);
    }
  }
  return [...seen].map(s => s.split(',').map(Number));
}
const hayJugadas = g => g.b.some((col, x) => col.some((c, y) => c >= 0 && ((x + 1 < CW && g.b[x + 1][y] === c) || (y + 1 < CH && col[y + 1] === c))));

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [1500, 3500, 6000],
  controls: 'Clic en un grupo de 2 o más del mismo color · grupos grandes valen mucho más · M o el botón: martillo',
  init(g) { g.martillos = 3; g.modoM = false; g.b = Array.from({ length: CW }, () => Array.from({ length: CH }, () => g.ri(0, COL.length - 1))); }, // b[x][y], y=0 arriba
  update(g) {
    const x = Math.floor(g.mouse.x / C), y = Math.floor((g.mouse.y - TOP) / C);
    if (g.hit('m') && g.martillos) g.modoM = !g.modoM;
    g.hover = x >= 0 && y >= 0 && x < CW && y < CH ? (g.modoM ? (g.b[x][y] >= 0 ? [[x, y]] : []) : grupo(g, x, y)) : [];
    if (g.hover.length < 2 && !g.modoM) g.hover = [];
    if (g.mouse.click && g.hover.length) {
      const martillazo = g.modoM; if (martillazo) { g.martillos--; g.modoM = false; g.shake(5); g.sfx('hit'); }
      const n = g.hover.length;
      for (const [a, b] of g.hover) { g.burst(a * C + C / 2, TOP + b * C + C / 2, COL[g.b[a][b]], 4); g.b[a][b] = -1; }
      if (!martillazo) { g.add((n - 1) * (n - 1) * 5); g.tone(300 + n * 40, 0.1, 'triangle', 0.06); }
      if (n >= 8) g.float(`+${(n - 1) * (n - 1) * 5}`, g.mouse.x, g.mouse.y, 'Y');
      g.b = g.b.map(col => { const v = col.filter(c => c >= 0); return [...Array(CH - v.length).fill(-1), ...v]; }).filter(col => col.some(c => c >= 0));
      while (g.b.length < CW) g.b.push(Array(CH).fill(-1));
      g.hover = [];
      const quedan = g.b.flat().filter(c => c >= 0).length;
      if (!quedan) { g.add(1000); return g.win('¡Tablero limpio! +1000'); }
      if (!hayJugadas(g) && !g.martillos) { const pen = quedan * 5; g.add(-Math.min(pen, g.score)); return g.over(`Sin jugadas. Quedaron ${quedan} casillas`); }
    }
    g.hud(`Quedan ${g.b.flat().filter(c => c >= 0).length}`);
  },
  draw(g) {
    const hv = new Set((g.hover || []).map(([a, b]) => a + ',' + b));
    if (g.modoM) g.txt('Martillo: elegí un bloque', 10, 18, { al: 'l', s: 2, c: 'Y' });
    else g.txt(hv.size ? `Grupo de ${hv.size}: +${(hv.size - 1) ** 2 * 5}` : 'Pasá el mouse sobre un grupo', 10, 18, { al: 'l', s: 2, c: '4' });
    if (g.boton(`Martillo ${g.martillos}`, W - 130, 4, 124, 28, { s: 2, c: g.modoM ? 'o' : null, desactivado: !g.martillos || !g.playing })) g.modoM = !g.modoM;
    if (!hayJugadas(g) && g.martillos) g.txt('Sin grupos: ¡usá el martillo!', W / 2, H - 20, { s: 2, c: 'R' });
    for (let x = 0; x < CW; x++) for (let y = 0; y < CH; y++) {
      const c = g.b[x][y]; if (c < 0) continue;
      const h = hv.has(x + ',' + y), lev = h ? -3 : 0;
      g.spr('b' + c, x * C, TOP + y * C + lev, { ox: 0, oy: 0, s: C / 10 });
      if (h) g.rect(x * C, TOP + y * C + lev, C, C, '5', 0.25 + Math.sin(g.t * 8) * 0.1);
    }
    if (g.modoM && g.hover.length) g.spr('martillo', g.mouse.x + 10, g.mouse.y - 10, { s: 3, r: Math.sin(g.t * 10) * 0.3 });
  },
});
