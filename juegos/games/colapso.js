// Colapso: grupos de 2+ del mismo color se eliminan; gravedad hacia abajo y columnas vacías se corren a la izquierda.
const CW = 14, CH = 10, C = 40, TOP = 36, W = CW * C, H = CH * C + TOP;
const COL = ['#ff4d6d', '#4dabff', '#ffd23d', '#5ee07a', '#b46bff'];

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
  w: W, h: H, bg: '#101326',
  controls: 'Clic en un grupo de 2 o más casillas del mismo color. Grupos grandes valen mucho más.',
  init(g) { g.b = Array.from({ length: CW }, () => Array.from({ length: CH }, () => g.ri(0, COL.length - 1))); }, // b[x][y], y=0 arriba
  update(g) {
    const x = Math.floor(g.mouse.x / C), y = Math.floor((g.mouse.y - TOP) / C);
    g.hover = x >= 0 && y >= 0 && x < CW && y < CH ? grupo(g, x, y) : [];
    if (g.hover.length < 2) g.hover = [];
    if (g.mouse.click && g.hover.length) {
      const n = g.hover.length;
      for (const [a, b] of g.hover) { g.burst(a * C + C / 2, TOP + b * C + C / 2, COL[g.b[a][b]], 4); g.b[a][b] = -1; }
      g.add((n - 1) * (n - 1) * 5); g.tone(300 + n * 40, 0.1, 'triangle', 0.06);
      if (n >= 8) g.float(`+${(n - 1) * (n - 1) * 5}`, g.mouse.x, g.mouse.y, '#ffd23d');
      g.b = g.b.map(col => { const v = col.filter(c => c >= 0); return [...Array(CH - v.length).fill(-1), ...v]; }).filter(col => col.some(c => c >= 0));
      while (g.b.length < CW) g.b.push(Array(CH).fill(-1));
      g.hover = [];
      const quedan = g.b.flat().filter(c => c >= 0).length;
      if (!quedan) { g.add(1000); return g.win('¡Tablero limpio! +1000'); }
      if (!hayJugadas(g)) { const pen = quedan * 5; g.add(-Math.min(pen, g.score)); return g.over(`Sin jugadas. Quedaron ${quedan} casillas`); }
    }
    g.hud(`Quedan ${g.b.flat().filter(c => c >= 0).length}`);
  },
  draw(g) {
    g.clear();
    const hv = new Set((g.hover || []).map(([a, b]) => a + ',' + b));
    g.text(hv.size ? `Grupo de ${hv.size}: +${(hv.size - 1) ** 2 * 5}` : 'Pasá el mouse sobre un grupo', W / 2, 18, 15, '#ccd');
    for (let x = 0; x < CW; x++) for (let y = 0; y < CH; y++) {
      const c = g.b[x][y]; if (c < 0) continue;
      const h = hv.has(x + ',' + y);
      g.rrect(x * C + 2, TOP + y * C + 2, C - 4, C - 4, 7, COL[c]);
      if (h) g.rrect(x * C + 6, TOP + y * C + 6, C - 12, C - 12, 5, 'rgba(255,255,255,.45)');
    }
  },
});
