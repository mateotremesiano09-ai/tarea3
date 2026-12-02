// Laberinto 3D: laberinto generado con DFS y render por raycasting (DDA). Minimapa de lo explorado.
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
}

Kit.game({
  w: W, h: H, bg: '#000',
  controls: '↑ ↓ / W S avanzar y retroceder · ← → / A D girar. Buscá la puerta verde.',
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
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const y = Math.floor(p.y) + dy, x = Math.floor(p.x) + dx; if (g.seen[y] && x >= 0 && x < g.S) g.seen[y][x] = true; }
    if (g.m[Math.floor(p.y)][Math.floor(p.x)] === 2 || Math.floor(p.x) >= g.S - 1) {
      g.add(100 * g.level + Math.floor(g.time) * 5); g.sfx('win'); g.level++;
      if (g.level > 6) return g.win('Saliste de los 6 laberintos');
      nivel(g);
    }
    if ((g.time -= dt) <= 0) return g.over(`Te perdiste en el nivel ${g.level}`);
    g.hud(`Nivel ${g.level}/6 · Tiempo ${Math.ceil(g.time)}`);
  },
  draw(g, k) {
    const sky = k.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#20253a'); sky.addColorStop(0.5, '#3a4060'); sky.addColorStop(0.5, '#3b3128'); sky.addColorStop(1, '#16110c');
    k.fillStyle = sky; k.fillRect(0, 0, W, H);
    const p = g.p;
    for (let c = 0; c < W / COLW; c++) {
      const ra = p.a - FOV / 2 + FOV * c / (W / COLW);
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
      let d = side ? sdy - ddy : sdx - ddx;
      d *= Math.cos(ra - p.a); // corrección de ojo de pez
      const h = Math.min(H * 2, H / d), shade = Math.max(0.15, 1 - d / 12) * (side ? 0.75 : 1);
      const wx = (side ? p.x + d / Math.cos(ra - p.a) * rx : p.y + d / Math.cos(ra - p.a) * ry) % 1;
      const ladrillo = (wx * 4 % 1) < 0.06 ? 0.7 : 1;
      k.fillStyle = cell === 2 ? `rgb(${40 * shade},${230 * shade},${90 * shade})` : `rgb(${170 * shade * ladrillo},${120 * shade * ladrillo},${90 * shade * ladrillo})`;
      k.fillRect(c * COLW, (H - h) / 2, COLW, h);
    }
    // minimapa
    const ms = Math.min(5, 120 / g.S);
    k.globalAlpha = 0.85;
    for (let y = 0; y < g.S; y++) for (let x = 0; x < g.S; x++) if (g.seen[y][x]) g.box(8 + x * ms, 8 + y * ms, ms, ms, g.m[y][x] === 1 ? '#888' : g.m[y][x] === 2 ? '#3f6' : '#222');
    g.circle(8 + p.x * ms, 8 + p.y * ms, ms * 0.6, '#ff4');
    k.globalAlpha = 1;
    // brújula: la aguja apunta a la salida relativa a hacia dónde mirás (arriba = adelante)
    const rel = Math.atan2(g.S - 1.5 - p.y, g.S - 0.5 - p.x) - p.a; // 0 = adelante (aguja dibujada hacia arriba)
    g.circle(W / 2, 34, 22, 'rgba(10,12,24,.75)');
    k.save(); k.translate(W / 2, 34); k.rotate(rel);
    k.fillStyle = '#3f6'; k.beginPath(); k.moveTo(0, -17); k.lineTo(6, 4); k.lineTo(-6, 4); k.fill();
    k.fillStyle = '#666'; k.beginPath(); k.moveTo(0, 14); k.lineTo(5, 4); k.lineTo(-5, 4); k.fill();
    k.restore();
  },
});
