// Sopa de Letras: 8 palabras en 8 direcciones; se selecciona arrastrando en línea recta.
const N = 13, C = 38, SIDE = 170, W = N * C + SIDE, H = N * C;
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];

function armar(g) {
  for (;;) {
    const m = g.grid(N, N, ''), puestas = [];
    const cand = g.shuffle(PALABRAS_TODAS.filter(p => p.length <= 10 && p.length >= 4));
    for (const p of cand) {
      if (puestas.length >= 8) break;
      for (let t = 0; t < 60; t++) {
        const [dx, dy] = g.pick(g.lvl > 1 ? DIRS : DIRS.slice(0, 4)), x = g.ri(0, N - 1), y = g.ri(0, N - 1);
        const ex = x + dx * (p.length - 1), ey = y + dy * (p.length - 1);
        if (ex < 0 || ey < 0 || ex >= N || ey >= N) continue;
        if ([...p].some((c, i) => { const v = m[y + dy * i][x + dx * i]; return v && v !== c; })) continue;
        [...p].forEach((c, i) => (m[y + dy * i][x + dx * i] = c));
        puestas.push({ p, x, y, dx, dy, ok: false }); break;
      }
    }
    if (puestas.length < 8) continue;
    const abc = 'abcdefghijklmnopqrstuvwxyz';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!m[y][x]) m[y][x] = abc[g.ri(0, 25)];
    g.m = m; g.words = puestas; return;
  }
}
function celdas(a, b) {
  const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), lx = Math.abs(b[0] - a[0]), ly = Math.abs(b[1] - a[1]);
  if (lx && ly && lx !== ly) return null;
  const n = Math.max(lx, ly); return [...Array(n + 1)].map((_, i) => [a[0] + dx * i, a[1] + dy * i]);
}

Kit.game({
  w: W, h: H, bg: '#f6f3ea',
  controls: 'Arrastrá desde la primera hasta la última letra de cada palabra (en cualquier dirección en el nivel 2).',
  init(g) { g.lvl = 1; armar(g); g.sel = null; g.encontradas = []; },
  update(g) {
    const cx = Math.floor(g.mouse.x / C), cy = Math.floor(g.mouse.y / C), dentro = cx >= 0 && cy >= 0 && cx < N && cy < N;
    if (g.mouse.click && dentro) g.sel = { a: [cx, cy], b: [cx, cy] };
    if (g.sel && g.mouse.down && dentro) g.sel.b = [cx, cy];
    if (g.sel && !g.mouse.down) {
      const cs = celdas(g.sel.a, g.sel.b);
      if (cs && cs.length > 1) {
        const txt = cs.map(([x, y]) => g.m[y][x]).join('');
        const w = g.words.find(w => !w.ok && (w.p === txt || w.p === [...txt].reverse().join('')));
        if (w) { w.ok = true; g.encontradas.push(cs); g.add(w.p.length * 10); g.sfx('coin'); g.float(w.p, g.mouse.x, g.mouse.y - 20, '#2b7a4b'); }
        else g.sfx('bad');
      }
      g.sel = null;
      if (g.words.every(w => w.ok)) {
        g.add(Math.max(0, 300 - Math.floor(g.t))); g.sfx('win');
        if (g.lvl >= 2) return g.win(`Encontraste todo en ${Math.floor(g.t)} s`);
        g.lvl++; armar(g); g.encontradas = [];
      }
    }
    g.hud(`Nivel ${g.lvl}/2 · ${g.words.filter(w => w.ok).length}/8 · ${Math.floor(g.t)} s`);
  },
  draw(g, k) {
    g.clear();
    const marca = (cs, c) => { const [a, b] = [cs[0], cs[cs.length - 1]]; k.lineCap = 'round'; g.line(a[0] * C + C / 2, a[1] * C + C / 2, b[0] * C + C / 2, b[1] * C + C / 2, c, C * 0.75); };
    g.encontradas.forEach((cs, i) => marca(cs, `hsla(${i * 45},70%,60%,.45)`));
    if (g.sel) { const cs = celdas(g.sel.a, g.sel.b); if (cs) marca(cs, 'rgba(91,140,255,.45)'); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.text(g.m[y][x].toUpperCase(), x * C + C / 2, y * C + C / 2 + 1, 20, '#2a2a3a');
    g.box(N * C, 0, SIDE, H, '#ebe5d6');
    g.text('Palabras', N * C + 16, 26, 16, '#555', 'left');
    g.words.forEach((w, i) => {
      g.text(w.p.toUpperCase(), N * C + 16, 60 + i * 30, 16, w.ok ? '#9a9a9a' : '#2a2a3a', 'left');
      if (w.ok) g.line(N * C + 14, 60 + i * 30, N * C + 20 + w.p.length * 12, 60 + i * 30, '#2b7a4b', 2);
    });
  },
});
