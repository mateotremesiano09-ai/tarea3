// Caída de Bloques: bolsa de 7 piezas, pieza fantasma, reserva, rotación con desplazamientos de rescate, niveles.
const C = 28, CW = 10, CH = 20, OX = 140, W = OX + CW * C + 140, H = CH * C;
const PIEZAS = {
  I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]], T: [[1, 0], [0, 1], [1, 1], [2, 1]],
  S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]],
};
const COL = { I: '#3de0ff', O: '#ffd23d', T: '#b46bff', S: '#5ee07a', Z: '#ff4d6d', J: '#4d7cff', L: '#ff9a3c' };

function bolsa(g) { if (!g.bag.length) g.bag = g.shuffle(Object.keys(PIEZAS)); return g.bag.pop(); }
function crear(g, t) { return { t, cells: PIEZAS[t].map(c => [...c]), x: 3, y: t === 'I' ? -1 : 0 }; }
function choca(g, p, dx = 0, dy = 0, cells = p.cells) {
  return cells.some(([x, y]) => { const nx = p.x + x + dx, ny = p.y + y + dy; return nx < 0 || nx >= CW || ny >= CH || (ny >= 0 && g.b[ny][nx]); });
}
function rotar(g, dir) {
  const p = g.cur; if (p.t === 'O') return;
  const n = p.t === 'I' ? 3 : 2;
  const cells = p.cells.map(([x, y]) => (dir > 0 ? [n - y, x] : [y, n - x]));
  for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]]) if (!choca(g, p, dx, dy, cells)) { p.cells = cells; p.x += dx; p.y += dy; g.sfx('click'); g.lockT = 0; return; }
}
function nueva(g) {
  g.cur = crear(g, g.next.shift()); g.next.push(bolsa(g)); g.canHold = true; g.lockT = 0;
  if (choca(g, g.cur)) g.over(`Nivel ${g.level} · ${g.lines} líneas`);
}
function fijar(g) {
  for (const [x, y] of g.cur.cells) { const yy = g.cur.y + y; if (yy < 0) return g.over(`Nivel ${g.level} · ${g.lines} líneas`); g.b[yy][g.cur.x + x] = g.cur.t; }
  const llenas = g.b.map((r, i) => (r.every(Boolean) ? i : -1)).filter(i => i >= 0);
  if (llenas.length) {
    for (const i of llenas) { g.b.splice(i, 1); g.b.unshift(Array(CW).fill(null)); for (let x = 0; x < CW; x++) g.burst(OX + x * C + C / 2, i * C + C / 2, '#fff', 2, 80); }
    g.add([0, 100, 300, 500, 800][llenas.length] * g.level); g.lines += llenas.length;
    g.level = 1 + Math.floor(g.lines / 10);
    g.sfx(llenas.length === 4 ? 'power' : 'coin');
    if (llenas.length === 4) g.float('¡Cuádruple!', OX + CW * C / 2, H / 2, '#ffd23d');
  } else g.tone(180, 0.05, 'square', 0.03);
  nueva(g);
}

Kit.game({
  w: W, h: H, bg: '#0b0e1c',
  controls: '← → mover · ↓ bajar · ↑/X rotar · Z rotar al revés · Espacio caída · C reserva',
  pad: ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' ', 'c'],
  init(g) {
    g.b = g.grid(CW, CH, null); g.bag = []; g.next = [bolsa(g), bolsa(g), bolsa(g)];
    g.hold = null; g.lines = 0; g.level = 1; g.fall = 0; g.das = 0; nueva(g);
  },
  update(g, dt) {
    const p = g.cur;
    if (g.hit('ArrowUp', 'x', 'w')) rotar(g, 1);
    if (g.hit('z')) rotar(g, -1);
    const lr = (g.down('ArrowLeft', 'a') ? -1 : 0) + (g.down('ArrowRight', 'd') ? 1 : 0);
    if (g.hit('ArrowLeft', 'a', 'ArrowRight', 'd')) { if (!choca(g, p, lr, 0)) { p.x += lr; g.lockT = 0; } g.das = -0.16; }
    else if (lr && (g.das += dt) > 0.05) { g.das = 0; if (!choca(g, p, lr, 0)) { p.x += lr; g.lockT = 0; } }
    if (g.hit('c', 'Shift') && g.canHold) {
      const t = p.t; if (g.hold) { g.cur = crear(g, g.hold); } else nueva(g);
      g.hold = t; g.canHold = false; g.sfx('click'); return;
    }
    if (g.hit(' ')) { let n = 0; while (!choca(g, p, 0, 1)) { p.y++; n++; } g.add(n * 2); return fijar(g); }
    const speed = Math.max(0.05, 0.8 * Math.pow(0.85, g.level - 1));
    g.fall += dt * (g.down('ArrowDown', 's') ? 12 : 1);
    if (g.fall >= speed) {
      g.fall = 0;
      if (!choca(g, p, 0, 1)) { p.y++; if (g.down('ArrowDown', 's')) g.add(1); }
    }
    if (choca(g, p, 0, 1)) { if ((g.lockT += dt) > 0.5) fijar(g); }
    g.hud(`Nivel ${g.level} · Líneas ${g.lines}`);
  },
  draw(g, k) {
    g.clear();
    const cell = (x, y, c, a = 1) => { k.globalAlpha = a; g.box(x + 1, y + 1, C - 2, C - 2, c); g.box(x + 1, y + 1, C - 2, 4, 'rgba(255,255,255,.25)'); k.globalAlpha = 1; };
    g.box(OX, 0, CW * C, H, '#121630');
    for (let x = 0; x <= CW; x++) g.line(OX + x * C, 0, OX + x * C, H, '#1a1f3e', 1);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (g.b[y][x]) cell(OX + x * C, y * C, COL[g.b[y][x]]);
    const p = g.cur;
    if (p) {
      let gy = 0; while (!choca(g, p, 0, gy + 1)) gy++;
      for (const [x, y] of p.cells) cell(OX + (p.x + x) * C, (p.y + y + gy) * C, COL[p.t], 0.2);
      for (const [x, y] of p.cells) if (p.y + y >= 0) cell(OX + (p.x + x) * C, (p.y + y) * C, COL[p.t]);
    }
    const mini = (t, x, y) => PIEZAS[t].forEach(([cx, cy]) => { g.box(x + cx * 18, y + cy * 18, 16, 16, COL[t]); });
    g.text('RESERVA', 70, 24, 13, '#8b95b8'); if (g.hold) mini(g.hold, 34, 44);
    g.text('SIGUIENTES', OX + CW * C + 70, 24, 13, '#8b95b8');
    (g.next || []).forEach((t, i) => mini(t, OX + CW * C + 34, 44 + i * 70));
  },
});
