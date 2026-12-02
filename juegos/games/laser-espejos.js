// Láser y Espejos (Phaser, pixel art): se genera una solución (espejos + recorrido), se ponen objetivos sobre el recorrido
// y se desordenan los espejos. Siempre tiene solución.
// Rejugable: tableros al azar y, desde el nivel 4, espejos trabados (fuera del recorrido) que molestan
// y te obligan a buscar el camino bueno.
const N = 8, C = 60, TOP = 40, W = N * C, H = N * C + TOP;

function trazar(g, m) {
  let x = -1, y = g.er, dx = 1, dy = 0; const path = [];
  for (let i = 0; i < 200; i++) {
    x += dx; y += dy;
    if (x < 0 || y < 0 || x >= N || y >= N) break;
    const c = m[y][x];
    if (c === '#') break;
    path.push([x, y]);
    if (c === '/') [dx, dy] = [-dy, -dx];
    else if (c === '\\') [dx, dy] = [dy, dx];
  }
  return { path, end: [x, y] };
}
function nivel(g) {
  let ok = false;
  while (!ok) {
    g.er = g.ri(1, N - 2);
    const m = g.grid(N, N, '.');
    const nm = 3 + Math.min(g.lvl, 6), nw = g.ri(1, 3);
    for (let i = 0; i < nm; i++) m[g.ri(0, N - 1)][g.ri(1, N - 1)] = g.pick(['/', '\\']);
    for (let i = 0; i < nw; i++) { const x = g.ri(1, N - 1), y = g.ri(0, N - 1); if (m[y][x] === '.') m[y][x] = '#'; }
    const { path } = trazar(g, m);
    const usados = path.filter(([x, y]) => m[y][x] === '/' || m[y][x] === '\\');
    const libres = path.filter(([x, y]) => m[y][x] === '.');
    if (usados.length < Math.min(2 + (g.lvl >> 1), 5) || libres.length < 6) continue;
    const nt = Math.min(2 + (g.lvl >> 1), 4);
    g.targets = g.shuffle(libres.slice(Math.floor(libres.length / 3))).slice(0, nt);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y][x] === '/' || m[y][x] === '\\') if (Math.random() < 0.6) m[y][x] = m[y][x] === '/' ? '\\' : '/';
    g.m = m;
    if (resuelto(g)) continue;
    const enCamino = new Set(path.map(([x, y]) => x + ',' + y));
    g.trabado = g.grid(N, N, false);
    if (g.lvl >= 4) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((m[y][x] === '/' || m[y][x] === '\\') && !enCamino.has(x + ',' + y) && Math.random() < 0.5) g.trabado[y][x] = true;
    ok = true;
  }
  g.moves = 0;
}
function resuelto(g) { const { path } = trazar(g, g.m); return g.targets.every(([tx, ty]) => path.some(([x, y]) => x === tx && y === ty)); }

Kit.game({
  w: W, h: H, px: 3, bg: '0', medallas: [500, 750, 900],
  controls: 'Clic en un espejo para girarlo. Hacé que el láser pase por todos los cristales.',
  init(g) { g.lvl = 1; nivel(g); },
  update(g) {
    const x = Math.floor(g.mouse.x / C), y = Math.floor((g.mouse.y - TOP) / C);
    if (g.mouse.click && x >= 0 && y >= 0 && x < N && y < N && (g.m[y][x] === '/' || g.m[y][x] === '\\')) {
      if (g.trabado[y][x]) { g.sfx('bad'); g.shake(3); return; }
      g.m[y][x] = g.m[y][x] === '/' ? '\\' : '/'; g.moves++; g.sfx('click');
      if (resuelto(g)) {
        g.add(Math.max(20, 120 - g.moves * 5)); g.sfx('win'); g.burst(W / 2, H / 2, 'L', 30); g.lvl++;
        if (g.lvl > 8) return g.win('Resolviste los 8 tableros');
        nivel(g);
      }
    }
    g.hud(`Nivel ${g.lvl}/8 · Giros ${g.moves}`);
  },
  draw(g) {
    const { path, end } = trazar(g, g.m), s = C / 20;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = x * C, py = TOP + y * C, c = g.m[y][x];
      g.spr('baldosa', px, py, { ox: 0, oy: 0, s });
      if (c === '#') g.spr('muro', px, py, { ox: 0, oy: 0, s });
    }
    // láser: halo ancho y núcleo claro, de la mitad de una celda a la siguiente
    const pts = [[0, TOP + g.er * C + C / 2], ...path.map(([x, y]) => [x * C + C / 2, TOP + y * C + C / 2])];
    const last = path[path.length - 1] || [-1, g.er];
    pts.push([(last[0] + end[0]) / 2 * C + C / 2, TOP + ((last[1] + end[1]) / 2) * C + C / 2]);
    const brillo = 0.35 + Math.sin(g.t * 12) * 0.1;
    for (let i = 1; i < pts.length; i++) { g.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 'R', 12, brillo); }
    for (let i = 1; i < pts.length; i++) { g.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 'M', 4); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = g.m[y][x]; if (c !== '/' && c !== '\\') continue;
      const px = x * C + C / 2, py = TOP + y * C + C / 2;
      g.spr('espejo', px, py, { s, fx: c === '\\', t: g.trabado[y][x] ? '3' : null });
      if (g.trabado[y][x]) g.spr('candado', x * C + C - 12, TOP + y * C + 12, { s: 2 });
    }
    for (const [x, y] of g.targets) {
      const hit = path.some(([a, b]) => a === x && b === y);
      g.spr('cristal', x * C + C / 2, TOP + y * C + C / 2, { s: s * 1.6, f: hit ? 1 : 0, r: hit ? Math.sin(g.t * 3) * 0.1 : 0 });
    }
    g.spr('emisor', 0, TOP + g.er * C + C / 2, { ox: 0, s });
    g.txt('Cristales encendidos: ' + g.targets.filter(([x, y]) => path.some(([a, b]) => a === x && b === y)).length + '/' + g.targets.length, W / 2, 20, { s: 2 });
  },
});
