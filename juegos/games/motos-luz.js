// Motos de Luz (Phaser, pixel art): grilla; la IA mide espacio libre con flood fill limitado para elegir giros.
// Rejugable: cada ronda trae bloques al azar en la arena y tenés un turbo (Espacio) de 1,5 s que se recarga en 5 s.
const CW = 80, CH = 60, S = 8, BLOQUE = 9;
const COLS = ['c', 'm', 'Y', 'L'];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const INICIO = [{ x: 10, y: 30, d: 0 }, { x: 70, y: 30, d: 2 }, { x: 40, y: 8, d: 1 }, { x: 40, y: 52, d: 3 }];

function libre(g, x, y) { return x >= 0 && y >= 0 && x < CW && y < CH && !g.grid[y][x]; }
function espacio(g, x, y, lim = 120) { // flood fill acotado: cuántas celdas alcanzo
  if (!libre(g, x, y)) return 0;
  const seen = new Set([y * CW + x]), q = [[x, y]];
  while (q.length && seen.size < lim) {
    const [cx, cy] = q.shift();
    for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy, k = ny * CW + nx; if (!seen.has(k) && libre(g, nx, ny)) { seen.add(k); q.push([nx, ny]); } }
  }
  return seen.size;
}
function ronda(g) {
  g.grid = Kit.U.grid(CW, CH, 0);
  // bloques de 2x2 al azar, lejos de las salidas y de la línea inicial de cada moto
  for (let n = 0; n < 8 + g.score * 2; n++) {
    const x = g.ri(2, CW - 4), y = g.ri(2, CH - 4);
    if (INICIO.some(b => Math.abs(b.x - x) < 8 && Math.abs(b.y - y) < 8) || (Math.abs(y - 30) < 3 && (x < 26 || x > 54)) || (Math.abs(x - 40) < 3 && (y < 22 || y > 38))) continue;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.grid[y + dy][x + dx] = BLOQUE;
  }
  g.bikes = INICIO.map(b => ({ ...b, alive: true }));
  g.bikes.forEach((b, i) => (g.grid[b.y][b.x] = i + 1));
  g.acc = 0; g.wait = 1.2; g.queue = []; g.tick = 0; g.turbo = 0; g.carga = 1;
}

Kit.game({
  w: CW * S, h: CH * S, px: 1, bg: '0',
  controls: 'Flechas o WASD para girar · Espacio: turbo · sos la moto celeste',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', ' '],
  scoreLabel: 'Rondas',
  medallas: [2, 5, 10],
  init(g) { g.step = 0.06; ronda(g); },
  update(g, dt) {
    const map = { ArrowRight: 0, d: 0, ArrowDown: 1, s: 1, ArrowLeft: 2, a: 2, ArrowUp: 3, w: 3 };
    for (const k in map) if (g.hit(k)) g.queue.push(map[k]);
    if (g.wait > 0) { g.wait -= dt; return; }
    if (g.hit(' ') && g.carga >= 1) { g.turbo = 1.5; g.carga = 0; g.sfx('power'); }
    g.turbo = Math.max(0, g.turbo - dt); if (g.turbo <= 0) g.carga = Math.min(1, g.carga + dt / 5);
    // reloj a doble velocidad: los rivales se mueven en ticks pares; vos en todos si tenés turbo
    if ((g.acc += dt) < g.step / 2) return;
    g.acc = 0; g.tick++;
    const par = g.tick % 2 === 0, me = g.bikes[0];
    const mueve = g.bikes.map((b, i) => b.alive && (par || (i === 0 && g.turbo > 0)));
    if (mueve[0]) while (g.queue.length) { const d = g.queue.shift(); if ((d + 2) % 4 !== me.d && d !== me.d) { me.d = d; break; } }
    g.bikes.forEach((b, i) => {
      if (!i || !mueve[i]) return;
      const opts = [b.d, (b.d + 1) % 4, (b.d + 3) % 4].map(d => ({ d, s: espacio(g, b.x + DIRS[d][0], b.y + DIRS[d][1]) + (d === b.d ? 3 : 0) + Math.random() * 4 }));
      if (opts[0].s < 60 || Math.random() < 0.03) b.d = opts.sort((a, c) => c.s - a.s)[0].d;
    });
    const next = g.bikes.map((b, i) => (mueve[i] ? { x: b.x + DIRS[b.d][0], y: b.y + DIRS[b.d][1] } : null));
    g.bikes.forEach((b, i) => {
      if (!mueve[i]) return;
      const n = next[i];
      if (!libre(g, n.x, n.y) || next.some((o, j) => j !== i && o && o.x === n.x && o.y === n.y)) {
        b.alive = false; g.burst(b.x * S + 4, b.y * S + 4, COLS[i], 25); g.sfx(i ? 'hit' : 'boom'); if (!i) g.shake(12);
      }
    });
    g.bikes.forEach((b, i) => { if (b.alive && mueve[i]) { b.x = next[i].x; b.y = next[i].y; g.grid[b.y][b.x] = i + 1; } });
    const vivos = g.bikes.filter(b => b.alive).length;
    if (!me.alive) return g.over(`Ganaste ${g.score} rondas`);
    if (vivos === 1) { g.add(1); g.sfx('win'); g.step = Math.max(0.03, g.step * 0.92); ronda(g); }
    g.hud(`Rivales vivos: ${vivos - 1} · Turbo ${g.turbo > 0 ? 'ACTIVO' : Math.round(g.carga * 100) + '%'}`);
  },
  draw(g) {
    g.mosaico('grilla', 0, 0, CW * S, CH * S, { s: 1 });
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const v = g.grid[y][x];
      if (v === BLOQUE) g.spr('bloque', x * S, y * S, { ox: 0, oy: 0, s: 1 });
      else if (v) g.rect(x * S + 1, y * S + 1, S - 2, S - 2, COLS[v - 1], g.bikes[v - 1].alive ? 1 : 0.35);
    }
    g.bikes.forEach((b, i) => { if (b.alive) { g.rect(b.x * S - 3, b.y * S - 3, S + 6, S + 6, COLS[i], 0.3); g.spr('moto', b.x * S + 4, b.y * S + 4, { s: 1, t: i === 0 && g.turbo > 0 ? '5' : COLS[i] }); } });
    g.rect(8, CH * S - 14, 80, 6, '2'); g.rect(8, CH * S - 14, 80 * (g.turbo > 0 ? g.turbo / 1.5 : g.carga), 6, g.turbo > 0 ? 'Y' : 'c');
    if (g.wait > 0) g.txt(g.wait > 0.4 ? 'Preparados...' : '¡YA!', CW * S / 2, CH * S / 2, { s: 4 });
  },
});
