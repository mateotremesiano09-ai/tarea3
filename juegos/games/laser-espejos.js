// Láser y Espejos: se genera una solución (espejos + recorrido), se ponen objetivos sobre el recorrido
// y se desordenan los espejos. Siempre tiene solución.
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
    ok = true;
  }
  g.moves = 0;
}
function resuelto(g) { const { path } = trazar(g, g.m); return g.targets.every(([tx, ty]) => path.some(([x, y]) => x === tx && y === ty)); }

Kit.game({
  w: W, h: H, bg: '#0a0c18',
  controls: 'Clic en un espejo para girarlo. Hacé que el láser pase por todos los cristales.',
  init(g) { g.lvl = 1; nivel(g); },
  update(g) {
    const x = Math.floor(g.mouse.x / C), y = Math.floor((g.mouse.y - TOP) / C);
    if (g.mouse.click && x >= 0 && y >= 0 && x < N && y < N && (g.m[y][x] === '/' || g.m[y][x] === '\\')) {
      g.m[y][x] = g.m[y][x] === '/' ? '\\' : '/'; g.moves++; g.sfx('click');
      if (resuelto(g)) {
        g.add(Math.max(20, 120 - g.moves * 5)); g.sfx('win'); g.lvl++;
        if (g.lvl > 8) return g.win('Resolviste los 8 tableros');
        nivel(g);
      }
    }
    g.hud(`Nivel ${g.lvl}/8 · Giros ${g.moves}`);
  },
  draw(g, k) {
    g.clear();
    const { path, end } = trazar(g, g.m);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = x * C, py = TOP + y * C, c = g.m[y][x];
      g.box(px + 1, py + 1, C - 2, C - 2, '#121630');
      if (c === '#') g.rrect(px + 4, py + 4, C - 8, C - 8, 6, '#3a3f5c');
      if (c === '/' || c === '\\') {
        g.circle(px + C / 2, py + C / 2, C * 0.42, '#1b2246');
        const s = c === '/' ? 1 : -1;
        g.line(px + C / 2 - 20, py + C / 2 + 20 * s, px + C / 2 + 20, py + C / 2 - 20 * s, '#cfe6ff', 6);
      }
    }
    for (const [x, y] of g.targets) {
      const hit = path.some(([a, b]) => a === x && b === y);
      k.save(); k.translate(x * C + C / 2, TOP + y * C + C / 2); k.rotate(Math.PI / 4);
      g.box(-12, -12, 24, 24, hit ? '#5ee07a' : '#ff4d6d'); k.restore();
    }
    // láser con brillo
    k.save(); k.shadowColor = '#ff2a2a'; k.shadowBlur = 14; k.strokeStyle = '#ff5050'; k.lineWidth = 4; k.beginPath();
    k.moveTo(0, TOP + g.er * C + C / 2);
    for (const [x, y] of path) k.lineTo(x * C + C / 2, TOP + y * C + C / 2);
    const last = path[path.length - 1] || [-1, g.er];
    k.lineTo((last[0] + end[0]) / 2 * C + C / 2, TOP + ((last[1] + end[1]) / 2) * C + C / 2);
    k.stroke(); k.restore();
    g.rrect(0, TOP + g.er * C + C / 2 - 12, 14, 24, 4, '#ffd23d');
    g.text('Cristales encendidos: ' + g.targets.filter(([x, y]) => path.some(([a, b]) => a === x && b === y)).length + '/' + g.targets.length, W / 2, 20, 15, '#ccd');
  },
});
