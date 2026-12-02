// Come Puntos: movimiento por casillas con interpolación, fantasmas con "personalidad" y modo asustado.
const MAPA_A = [
  '###################',
  '#........#........#',
  '#o##.###.#.###.##o#',
  '#.................#',
  '#.##.#.#####.#.##.#',
  '#....#...#...#....#',
  '####.### # ###.####',
  '   #.#       #.#   ',
  '####.# ##-## #.####',
  '    .  #   #  .    ',
  '####.# ##### #.####',
  '   #.#       #.#   ',
  '####.# ##### #.####',
  '#........#........#',
  '#.##.###.#.###.##.#',
  '#o.#...........#.o#',
  '##.#.#.#####.#.#.##',
  '#....#...#...#....#',
  '#.######.#.######.#',
  '#.................#',
  '###################',
];
// Laberinto B: cada fila se arma con su mitad izquierda (9) + centro + espejo, así siempre es simétrico
const mitad = (izq, c) => izq + c + [...izq].reverse().join('');
const MAPA_B = [
  mitad('#########', '#'), mitad('#...#....', '.'), mitad('#o#.#.###', '#'), mitad('#........', '.'),
  mitad('#.##.##.#', '#'), mitad('#....#...', '#'), ...MAPA_A.slice(6, 13),
  mitad('#.....#..', '.'), mitad('#.###.#.#', '#'), mitad('#o..#....', '.'), mitad('##.#.#.##', '#'),
  mitad('#....#...', '.'), mitad('#.######.', '#'), mitad('#........', '.'), mitad('#########', '#'),
];
let MAP = MAPA_A;
const T = 24, CW = 19, CH = 21;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const GCOL = ['R', 'P', 'O', 'T'];

const pared = (x, y, ghost) => {
  if (y < 0 || y >= CH) return true;
  x = (x + CW) % CW;
  const c = MAP[y][x];
  return c === '#' || (c === '-' && !ghost);
};

function nivel(g) {
  MAP = g.level % 2 ? MAPA_A : MAPA_B;
  g.dots = new Set(); g.power = new Set(); g.fruta = null; g.comidos = 0;
  MAP.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') g.dots.add(y * CW + x); if (c === 'o') g.power.add(y * CW + x); }));
  reset(g);
}
function reset(g) {
  g.p = { x: 9, y: 15, d: -1, want: -1, prog: 0, sp: 7.5 };
  g.ghosts = [0, 1, 2, 3].map(i => ({ x: 8 + (i % 3), y: 9, d: 3, prog: 0, sp: 6 + g.level * 0.4, i, mode: 'casa', wait: i * 2.2, fear: 0 }));
  g.ready = 1.5;
}
function pasoEntidad(g, e, dt, elegir) {
  e.prog += e.sp * dt;
  while (e.prog >= 1) {
    e.prog -= 1;
    if (e.d >= 0) { e.x = (e.x + DIRS[e.d][0] + CW) % CW; e.y += DIRS[e.d][1]; }
    elegir(e);
    if (e.d < 0) { e.prog = 0; break; }
  }
}

Kit.game({
  w: CW * T, h: CH * T + 30, bg: '0', medallas: [3000, 8000, 16000],
  controls: 'Flechas o WASD para moverte · las píldoras grandes asustan a los virus · los niveles alternan laberinto',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  init(g) { g.lives = 3; g.level = 1; g.fearT = 0; g.chain = 0; nivel(g); },
  update(g, dt) {
    const map = { ArrowRight: 0, d: 0, ArrowDown: 1, s: 1, ArrowLeft: 2, a: 2, ArrowUp: 3, w: 3 };
    for (const k in map) if (g.down(k)) g.p.want = map[k];
    if (g.ready > 0) { g.ready -= dt; return; }
    const p = g.p;
    // giro inmediato en sentido contrario
    if (p.d >= 0 && p.want === (p.d + 2) % 4) { p.x = (p.x + DIRS[p.d][0] + CW) % CW; p.y += DIRS[p.d][1]; p.d = p.want; p.prog = 1 - p.prog; }
    if (p.d < 0 && p.want >= 0 && !pared(p.x + DIRS[p.want][0], p.y + DIRS[p.want][1])) p.d = p.want;
    pasoEntidad(g, p, dt, e => {
      const k = e.y * CW + e.x;
      if (g.dots.delete(k)) { g.add(10); g.tone(g.dots.size % 2 ? 500 : 420, 0.04, 'square', 0.02); if (++g.comidos === 60 || g.comidos === 130) g.fruta = { x: 9, y: 11, t: 9 }; }
      if (g.fruta && e.x === g.fruta.x && e.y === g.fruta.y) { const pts = 300 * g.level; g.add(pts); g.float('+' + pts, e.x * T + T / 2, e.y * T, 'R'); g.sfx('power'); g.fruta = null; }
      if (g.power.delete(k)) { g.add(50); g.fearT = Math.max(3, 8 - g.level); g.chain = 0; g.sfx('power'); g.ghosts.forEach(gh => { if (gh.mode === 'caza') { gh.fear = 1; gh.d = (gh.d + 2) % 4; } }); }
      if (e.want >= 0 && !pared(e.x + DIRS[e.want][0], e.y + DIRS[e.want][1])) e.d = e.want;
      else if (e.d >= 0 && pared(e.x + DIRS[e.d][0], e.y + DIRS[e.d][1])) e.d = -1;
    });
    if (g.fearT > 0 && (g.fearT -= dt) <= 0) g.ghosts.forEach(gh => (gh.fear = 0));
    if (g.fruta && (g.fruta.t -= dt) <= 0) g.fruta = null;
    // fantasmas
    for (const gh of g.ghosts) {
      if (gh.mode === 'casa') { if ((gh.wait -= dt) <= 0) { gh.mode = 'salir'; } else continue; }
      const sp = gh.mode === 'ojos' ? 14 : gh.fear ? 3.5 : gh.sp;
      const old = gh.sp; gh.sp = sp;
      pasoEntidad(g, gh, dt, e => {
        let tx, ty;
        if (e.mode === 'salir') { tx = 9; ty = 7; if (e.x === 9 && e.y === 7) e.mode = 'caza'; }
        else if (e.mode === 'ojos') { tx = 9; ty = 9; if (e.x === 9 && e.y === 9) { e.mode = 'salir'; e.fear = 0; } }
        else if (e.i === 0) { tx = p.x; ty = p.y; }
        else if (e.i === 1) { tx = p.x + (p.d >= 0 ? DIRS[p.d][0] * 4 : 0); ty = p.y + (p.d >= 0 ? DIRS[p.d][1] * 4 : 0); }
        else if (e.i === 2) { tx = 2 * p.x - g.ghosts[0].x; ty = 2 * p.y - g.ghosts[0].y; }
        else { const far = Math.hypot(e.x - p.x, e.y - p.y) > 7; tx = far ? p.x : 0; ty = far ? p.y : CH; }
        const opts = [0, 1, 2, 3].filter(d => d !== (e.d + 2) % 4 && !pared(e.x + DIRS[d][0], e.y + DIRS[d][1], e.mode !== 'caza'));
        if (!opts.length) { e.d = (e.d + 2) % 4; return; }
        if (e.fear && e.mode === 'caza') { e.d = Kit.U.pick(opts); return; }
        opts.sort((a, b) => Math.hypot(e.x + DIRS[a][0] - tx, e.y + DIRS[a][1] - ty) - Math.hypot(e.x + DIRS[b][0] - tx, e.y + DIRS[b][1] - ty));
        e.d = opts[0];
      });
      if (gh.mode !== 'ojos') gh.sp = old;
      // colisión
      const px = p.x + (p.d >= 0 ? DIRS[p.d][0] * p.prog : 0), py = p.y + (p.d >= 0 ? DIRS[p.d][1] * p.prog : 0);
      const gx = gh.x + DIRS[gh.d][0] * gh.prog, gy = gh.y + DIRS[gh.d][1] * gh.prog;
      if (gh.mode === 'caza' && Math.hypot(px - gx, py - gy) < 0.7) {
        if (gh.fear) { gh.fear = 0; gh.mode = 'ojos'; g.chain++; const pts = 200 * 2 ** (g.chain - 1); g.add(pts); g.float('' + pts, gx * T + T / 2, gy * T, 'c'); g.sfx('coin'); }
        else {
          g.lives--; g.sfx('lose'); g.shake(10);
          if (g.lives <= 0) return g.over(`Llegaste al nivel ${g.level}`);
          reset(g); return;
        }
      }
    }
    if (!g.dots.size && !g.power.size) { g.level++; g.add(1000); g.sfx('win'); nivel(g); }
    g.hud(`Nivel ${g.level} · Vidas ${g.lives}`);
  },
  draw(g) {
    g.clear('0');
    MAP.forEach((r, y) => [...r].forEach((c, x) => {
      if (c === '#') g.spr('pared', x * T, y * T, { ox: 0, oy: 0 });
      if (c === '-') g.rect(x * T, y * T + T / 2 - 2, T, 4, 'M');
    }));
    for (const d of g.dots) g.rect((d % CW) * T + T / 2 - 2, Math.floor(d / CW) * T + T / 2 - 2, 4, 4, 'K');
    for (const d of g.power) g.spr('pildora', (d % CW) * T + T / 2, Math.floor(d / CW) * T + T / 2, { s: 2 + (Math.floor(g.t * 4) % 2) * 0.5 });
    if (g.fruta && (g.fruta.t > 2 || Math.floor(g.t * 8) % 2)) g.spr('cereza', g.fruta.x * T + T / 2, g.fruta.y * T + T / 2);
    const pos = e => [(e.x + (e.d >= 0 ? DIRS[e.d][0] * e.prog : 0)) * T + T / 2, (e.y + (e.d >= 0 ? DIRS[e.d][1] * e.prog : 0)) * T + T / 2];
    const f = Math.floor(g.t * 6) % 2;
    for (const gh of g.ghosts) {
      const [x, y] = pos(gh);
      if (gh.mode === 'ojos') { g.spr('ojos', x, y); continue; }
      if (gh.fear) g.spr('asustado', x, y, { f: g.fearT < 2 && f ? 1 : 0 });
      else g.spr('virus', x, y, { f, t: GCOL[gh.i] });
      if (!gh.fear) g.spr('ojos', x + DIRS[gh.d][0] * 2, y + DIRS[gh.d][1] * 2 - 1);
    }
    const [px, py] = pos(g.p);
    g.spr('slime', px, py, { f: g.p.d >= 0 ? Math.floor(g.t * 8) % 2 : 0, fx: g.p.d === 2 });
    for (let i = 0; i < g.lives; i++) g.spr('slime', 20 + i * 26, CH * T + 15, { s: 1.5 });
    g.txt(`NIVEL ${g.level}`, CW * T - 60, CH * T + 15, { c: '4' });
    if (g.ready > 0) g.txt('¡Preparado!', CW * T / 2, 9 * T + T / 2 + 48, { c: 'L' });
  },
});
