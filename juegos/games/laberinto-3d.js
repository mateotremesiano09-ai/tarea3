// Laberinto 3D (Phaser, pixel art): laberinto generado con DFS y render por raycasting (DDA) con paredes texturadas:
// cada columna de pantalla es una tajada de 1 píxel del PNG de la pared. Minimapa de lo explorado y brújula.
// Rejugable: gemas escondidas (sprites en 3D tapados por las paredes) que dan puntos y +5 s.
const W = 640, H = 400, COLW = 2, FOV = Math.PI / 3;

function generar(g, n) {
  const S = n * 2 + 1, m = g.grid(S, S, 1);
  const st = [[1, 1]]; m[1][1] = 0;
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const op = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([dx, dy]) => x + dx > 0 && y + dy > 0 && x + dx < S - 1 && y + dy < S - 1 && m[y + dy][x + dx]);
    if (!op.length) { st.pop(); continue; }
    const [dx, dy] = g.pick(op);
    m[y + dy / 2][x + dx / 2] = 0; m[y + dy][x + dx] = 0; st.push([x + dx, y + dy]);
  }
  m[S - 2][S - 1] = 2; // salida en el borde
  return m;
}
function nivel(g) {
  const n = 4 + g.level * 2;
  g.m = generar(g, n); g.S = n * 2 + 1;
  g.p = { x: 1.5, y: 1.5, a: 0 };
  g.seen = g.grid(g.S, g.S, false);
  g.time = 30 + n * 8;
  g.gemas = [];
  while (g.gemas.length < 3) { const x = g.ri(1, g.S - 2), y = g.ri(1, g.S - 2); if (g.m[y][x] === 0 && x + y > 4 && !g.gemas.some(e => e.x === x + 0.5 && e.y === y + 0.5)) g.gemas.push({ x: x + 0.5, y: y + 0.5 }); }
}

Kit.game({
  w: W, h: H, px: 1, bg: '0', medallas: [500, 1500, 3000],
  controls: '↑ ↓ / W S avanzar y retroceder · ← → / A D girar · buscá la puerta verde · las gemas dan +5 s',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  init(g) { g.level = 1; nivel(g); },
  update(g, dt) {
    const p = g.p;
    if (g.down('ArrowLeft', 'a')) p.a -= 2.6 * dt;
    if (g.down('ArrowRight', 'd')) p.a += 2.6 * dt;
    const f = (g.down('ArrowUp', 'w') ? 1 : 0) - (g.down('ArrowDown', 's') ? 1 : 0);
    if (f) {
      const sp = 2.6 * f * dt, nx = p.x + Math.cos(p.a) * sp, ny = p.y + Math.sin(p.a) * sp, r = 0.2 * Math.sign(f);
      if (g.m[Math.floor(p.y)][Math.floor(nx + Math.cos(p.a) * r)] !== 1) p.x = nx;
      if (g.m[Math.floor(ny + Math.sin(p.a) * r)][Math.floor(p.x)] !== 1) p.y = ny;
    }
    g.gemas = g.gemas.filter(e => { if (Math.hypot(e.x - p.x, e.y - p.y) < 0.45) { g.add(50); g.time += 5; g.sfx('coin'); g.float('+5 s', W / 2, H / 2, 'c'); return false; } return true; });
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const y = Math.floor(p.y) + dy, x = Math.floor(p.x) + dx; if (g.seen[y] && x >= 0 && x < g.S) g.seen[y][x] = true; }
    if (g.m[Math.floor(p.y)][Math.floor(p.x)] === 2 || Math.floor(p.x) >= g.S - 1) {
      g.add(100 * g.level + Math.floor(g.time) * 5); g.sfx('win'); g.level++;
      if (g.level > 6) return g.win('Saliste de los 6 laberintos');
      nivel(g);
    }
    if ((g.time -= dt) <= 0) return g.over(`Te perdiste en el nivel ${g.level}`);
    g.hud(`Nivel ${g.level}/6 · Tiempo ${Math.ceil(g.time)}`);
  },
  draw(g) {
    for (let i = 0; i < 8; i++) { g.rect(0, i * H / 16, W, H / 16 + 1, ['1', '1', '2', '2', '2', '3', '3', '3'][i]); g.rect(0, H / 2 + i * H / 16, W, H / 16 + 1, ['n', 'n', 'N', 'N', 'N', 'N', 'k', 'k'][i], 0.25 + i * 0.09); }
    const p = g.p, cols = W / COLW, zbuf = [];
    for (let c = 0; c < cols; c++) {
      const ra = p.a - FOV / 2 + FOV * c / cols;
      const rx = Math.cos(ra), ry = Math.sin(ra);
      let mx = Math.floor(p.x), my = Math.floor(p.y);
      const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry);
      const sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1;
      let sdx = (rx < 0 ? p.x - mx : mx + 1 - p.x) * ddx, sdy = (ry < 0 ? p.y - my : my + 1 - p.y) * ddy;
      let side = 0, cell = 0;
      for (let i = 0; i < 64; i++) {
        if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; }
        cell = g.m[my] ? g.m[my][mx] : 1; if (cell) break;
      }
      const dr = side ? sdy - ddy : sdx - ddx, d = dr * Math.cos(ra - p.a); // corrección de ojo de pez
      zbuf[c] = d;
      const h = Math.min(H * 3, H / d), luz = Math.max(0.18, 1 - d / 12) * (side ? 0.75 : 1);
      const wx = ((side ? p.x + dr * rx : p.y + dr * ry) % 1 + 1) % 1, tx = Math.floor(wx * 16);
      const gris = Math.round(255 * luz);
      g.spr(cell === 2 ? 'puerta' : 'pared', c * COLW - tx * COLW, (H - h) / 2, { ox: 0, oy: 0, sx: COLW, sy: h / 16, crop: [tx, 0, 1, 16], t: (gris << 16) | (gris << 8) | gris });
    }
    // gemas: sprites en 3D, ocultas si una pared está más cerca en su columna
    for (const e of g.gemas) {
      const dx = e.x - p.x, dy = e.y - p.y, dist = Math.hypot(dx, dy);
      let rel = Math.atan2(dy, dx) - p.a; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      if (Math.abs(rel) > FOV / 2 + 0.2 || dist < 0.2) continue;
      const x = W / 2 + Math.tan(rel) / Math.tan(FOV / 2) * W / 2, c = Math.floor(x / COLW);
      if (zbuf[c] != null && zbuf[c] < dist * Math.cos(rel)) continue;
      const tam = H / (dist * Math.cos(rel)) * 0.35;
      g.spr('gema', x, H / 2 + tam * 0.6 + Math.sin(g.t * 3) * tam * 0.1, { s: tam / 9 });
    }
    // minimapa
    const ms = Math.min(5, 120 / g.S);
    for (let y = 0; y < g.S; y++) for (let x = 0; x < g.S; x++) if (g.seen[y][x]) g.rect(8 + x * ms, 8 + y * ms, ms, ms, g.m[y][x] === 1 ? '3' : g.m[y][x] === 2 ? 'G' : '1', 0.85);
    g.rect(8 + p.x * ms - 2, 8 + p.y * ms - 2, 4, 4, 'Y');
    // brújula: la aguja apunta a la salida relativa a hacia dónde mirás (arriba = adelante)
    const rel = Math.atan2(g.S - 1.5 - p.y, g.S - 0.5 - p.x) - p.a; // 0 = adelante (aguja dibujada hacia arriba)
    g.circ(W / 2, 34, 22, '0', 0.75);
    const rot = (x, y) => ({ x: W / 2 + x * Math.cos(rel) - y * Math.sin(rel), y: 34 + x * Math.sin(rel) + y * Math.cos(rel) });
    const gr = g.gfx();
    gr.fillStyle(g.color('G')[0]).fillPoints([rot(0, -17), rot(6, 4), rot(-6, 4)], true);
    gr.fillStyle(g.color('3')[0]).fillPoints([rot(0, 14), rot(5, 4), rot(-5, 4)], true);
  },
});
