// Fusión 2048 (Phaser, pixel art): fichas que se deslizan con animación (posición interpolada) y se fusionan.
// Rejugable: después de 2048 seguís (récord por puntos), piedras que aparecen cada 40 movimientos y se rompen
// fusionando al lado, y 3 deshacer por partida.
const N = 4, SZ = 88, GAP = 10, W = 480, H = 560, BX = (W - (N * SZ + (N + 1) * GAP)) / 2, BY = 90;
const COL = { 2: 'C', 4: 'c', 8: 't', 16: 'L', 32: 'G', 64: 'Y', 128: 'O', 256: 'o', 512: 'R', 1024: 'M', 2048: 'P' };
const px = x => BX + GAP + x * (SZ + GAP), py = y => BY + GAP + y * (SZ + GAP);

function libres(g) { const l = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g.cells[y][x]) l.push([x, y]); return l; }
function agregar(g, v) {
  const l = libres(g); if (!l.length) return;
  const [x, y] = g.pick(l); g.cells[y][x] = { v: v || (Math.random() < 0.9 ? 2 : 4), x, y, rx: x, ry: y, pop: 0 };
}
const foto = g => ({ cells: g.cells.map(r => r.map(t => t && { ...t })), score: g.score, movs: g.movs });
function mover(g, dx, dy) {
  const antes = foto(g);
  let movio = false, unidas = 0;
  const orden = [...Array(N).keys()]; if (dx > 0 || dy > 0) orden.reverse();
  const unido = new Set();
  for (const y of orden) for (const x of orden) {
    const t = g.cells[y][x]; if (!t || t.piedra) continue;
    let cx = x, cy = y;
    for (;;) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) break;
      const o = g.cells[ny][nx];
      if (!o) { cx = nx; cy = ny; continue; }
      if (!o.piedra && o.v === t.v && !unido.has(o)) {
        g.cells[y][x] = null; o.v *= 2; o.pop = 1; unido.add(o); g.add(o.v); unidas++;
        g.fantasmas.push({ v: t.v, rx: t.rx, ry: t.ry, x: nx, y: ny, vida: 0.12 });
        if (o.v === 2048 && !g.llego) { g.llego = true; g.float('¡2048! Seguí sumando', W / 2, BY - 20, 'Y'); g.sfx('win'); }
        // las piedras vecinas a una fusión se rompen
        for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = g.cells[ny + ay]?.[nx + ax]; if (q && q.piedra) { g.cells[ny + ay][nx + ax] = null; g.burst(px(nx + ax) + SZ / 2, py(ny + ay) + SZ / 2, '3', 14); g.add(50); } }
        movio = true; cx = null; break;
      }
      break;
    }
    if (cx !== null && (cx !== x || cy !== y)) { g.cells[y][x] = null; g.cells[cy][cx] = t; t.x = cx; t.y = cy; movio = true; }
  }
  if (!movio) return;
  g.hist.push(antes); if (g.hist.length > 3) g.hist.shift();
  g.sfx(unidas ? 'coin' : 'click'); if (unidas > 1) g.float(`×${unidas}`, W / 2, BY - 20, 'c');
  agregar(g);
  if (++g.movs % 40 === 0) { const l = libres(g); if (l.length > 2) { const [x, y] = g.pick(l); g.cells[y][x] = { piedra: true, x, y, rx: x, ry: y, pop: 1 }; g.shake(4); } }
  if (!hayMovimientos(g)) g.fin = 0.35;
}
function hayMovimientos(g) {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = g.cells[y][x]; if (!t) return true; if (t.piedra) continue;
    for (const [ax, ay] of [[1, 0], [0, 1]]) { const o = g.cells[y + ay]?.[x + ax]; if (o && !o.piedra && o.v === t.v) return true; }
  }
  return false;
}

Kit.game({
  w: W, h: H, px: 2, bg: '0', medallas: [3000, 12000, 30000],
  controls: 'Flechas / WASD o deslizá · U deshacer (3 por partida) · las piedras se rompen fusionando al lado',
  init(g) {
    g.cells = g.grid(N, N, null); g.llego = false; g.fantasmas = []; g.hist = []; g.deshacer = 3; g.movs = 0; g.fin = 0; g.arr = null;
    agregar(g); agregar(g);
  },
  update(g, dt) {
    for (const t of g.cells.flat()) if (t) { t.rx += (t.x - t.rx) * Math.min(1, dt * 22); t.ry += (t.y - t.ry) * Math.min(1, dt * 22); t.pop = Math.max(0, t.pop - dt * 5); }
    for (const f of g.fantasmas) { f.vida -= dt; f.rx += (f.x - f.rx) * Math.min(1, dt * 22); f.ry += (f.y - f.ry) * Math.min(1, dt * 22); }
    g.fantasmas = g.fantasmas.filter(f => f.vida > 0);
    if (g.fin > 0) { if ((g.fin -= dt) <= 0) return g.over(`Ficha máxima ${Math.max(...g.cells.flat().map(t => (t && !t.piedra ? t.v : 0)))}`); return; }
    const m = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    for (const k in m) if (g.hit(k)) { mover(g, ...m[k]); break; }
    // deslizar con el dedo o el mouse
    if (g.mouse.click) g.arr = [g.mouse.x, g.mouse.y];
    if (g.arr && !g.mouse.down) {
      const dx = g.mouse.x - g.arr[0], dy = g.mouse.y - g.arr[1]; g.arr = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 30) Math.abs(dx) > Math.abs(dy) ? mover(g, Math.sign(dx), 0) : mover(g, 0, Math.sign(dy));
    }
    if ((g.hit('u') || g.undoClic) && g.deshacer > 0 && g.hist.length) {
      const h = g.hist.pop(); g.cells = h.cells; g.score = h.score; g.movs = h.movs; g.deshacer--; g.sfx('click');
    }
    g.undoClic = false;
    const max = Math.max(...g.cells.flat().map(t => (t && !t.piedra ? t.v : 0)));
    g.hud('Ficha máxima: ' + max);
  },
  draw(g) {
    g.txt('FUSIÓN', W / 2, 30, { s: 4, c: 'Y' });
    g.panel(BX, BY, N * SZ + (N + 1) * GAP, N * SZ + (N + 1) * GAP, '1');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.spr('casilla', px(x), py(y), { ox: 0, oy: 0, s: SZ / 22 });
    const ficha = (t, a = 1) => {
      const x = px(t.rx) + SZ / 2, y = py(t.ry) + SZ / 2, s = SZ / 22 * (1 + Math.sin(t.pop * Math.PI) * 0.12);
      if (t.piedra) return g.spr('piedra', x, y, { s });
      g.spr('ficha', x, y, { s, t: COL[t.v] || 'p', a });
      const txt = String(t.v);
      g.txt(txt, x, y + 1, { s: txt.length > 3 ? 3 : 4, c: t.v <= 4 ? '1' : '5', a });
    };
    for (const f of g.fantasmas) ficha(f, 0.8);
    for (const t of g.cells.flat()) if (t) ficha(t);
    const by = BY + N * SZ + (N + 1) * GAP + 16;
    if (g.boton(`Deshacer (${g.deshacer})`, W / 2 - 90, by, 180, 30, { desactivado: !g.deshacer || !g.hist.length || !g.playing })) g.undoClic = true;
    g.txt(`Piedra en ${40 - g.movs % 40} movidas`, W / 2, by + 48, { s: 1, c: '3' });
  },
});
