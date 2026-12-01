// Tuberías: árbol generador aleatorio desde la fuente (bits de conexión N=1 E=2 S=4 O=8),
// después se rotan las piezas al azar. El agua se propaga por BFS para mostrar lo conectado.
const W = 540, H = 580, TOP = 40;
const DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, bit propio, bit opuesto
const rot = m => ((m << 1) | (m >> 3)) & 15;

function nivel(g) {
  const n = g.n = 4 + g.lvl;
  g.cs = Math.floor(W / n);
  g.m = g.grid(n, n, 0);
  g.src = [n >> 1, n >> 1];
  const vis = g.grid(n, n, false), front = [g.src]; vis[g.src[1]][g.src[0]] = true;
  while (front.length) { // Prim aleatorio
    const i = g.ri(0, front.length - 1), [x, y] = front[i];
    const op = DIR.filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < n && ny < n && !vis[ny][nx]; });
    if (!op.length) { front.splice(i, 1); continue; }
    const [dx, dy, b, o] = g.pick(op);
    g.m[y][x] |= b; g.m[y + dy][x + dx] |= o; vis[y + dy][x + dx] = true; front.push([x + dx, y + dy]);
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let r = g.ri(0, 3); r > 0; r--) g.m[y][x] = rot(g.m[y][x]);
  g.moves = 0; flujo(g);
  if (g.lleno === n * n) nivel(g);
}
function flujo(g) {
  const n = g.n; g.wet = g.grid(n, n, false);
  const q = [g.src]; g.wet[g.src[1]][g.src[0]] = true; g.lleno = 1;
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy, b, o] of DIR) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= n || ny >= n || g.wet[ny][nx]) continue;
      if (g.m[y][x] & b && g.m[ny][nx] & o) { g.wet[ny][nx] = true; g.lleno++; q.push([nx, ny]); }
    }
  }
}

Kit.game({
  w: W, h: H, bg: '#0e1424',
  controls: 'Clic para girar la pieza (clic derecho: al revés). Conectá todas a la fuente.',
  init(g) { g.lvl = 1; nivel(g); },
  update(g) {
    const x = Math.floor(g.mouse.x / g.cs), y = Math.floor((g.mouse.y - TOP) / g.cs);
    if ((g.mouse.click || g.mouse.rclick) && x >= 0 && y >= 0 && x < g.n && y < g.n) {
      g.m[y][x] = g.mouse.rclick ? rot(rot(rot(g.m[y][x]))) : rot(g.m[y][x]);
      g.moves++; g.sfx('click'); flujo(g);
      if (g.lleno === g.n * g.n) {
        g.add(Math.max(20, g.n * g.n * 5 - g.moves)); g.sfx('win'); g.lvl++;
        if (g.lvl > 6) return g.win('Completaste las 6 redes');
        nivel(g);
      }
    }
    g.hud(`Nivel ${g.lvl}/6 · Giros ${g.moves} · Conectadas ${g.lleno}/${g.n * g.n}`);
  },
  draw(g, k) {
    g.clear();
    g.text(`Red ${g.n}x${g.n}`, W / 2, 20, 16, '#9ab');
    const cs = g.cs, ox = (W - cs * g.n) / 2;
    for (let y = 0; y < g.n; y++) for (let x = 0; x < g.n; x++) {
      const px = ox + x * cs, py = TOP + y * cs, cx = px + cs / 2, cy = py + cs / 2, w = g.wet[y][x];
      g.rrect(px + 2, py + 2, cs - 4, cs - 4, 6, '#18203a');
      const c = w ? '#3dc8ff' : '#55607a', t = cs * 0.22;
      for (const [dx, dy, b] of DIR) if (g.m[y][x] & b) {
        g.box(dx ? (dx > 0 ? cx : px) : cx - t / 2, dy ? (dy > 0 ? cy : py) : cy - t / 2, dx ? cs / 2 : t, dy ? cs / 2 : t, c);
      }
      g.circle(cx, cy, t * 0.75, c);
      const bits = [1, 2, 4, 8].filter(b => g.m[y][x] & b).length;
      if (bits === 1 && !(x === g.src[0] && y === g.src[1])) { g.circle(cx, cy, t * 1.3, w ? '#3dc8ff' : '#55607a'); g.circle(cx, cy, t * 0.7, '#18203a'); }
    }
    const [sx, sy] = g.src;
    g.rrect(ox + sx * cs + cs * 0.25, TOP + sy * cs + cs * 0.25, cs * 0.5, cs * 0.5, 6, '#ffd23d');
  },
});
