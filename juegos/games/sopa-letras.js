// Sopa de Letras (Phaser, pixel art): 8 palabras en 8 direcciones; se selecciona arrastrando en línea recta.
// Rejugable: tres niveles (solo derecho → todas las direcciones → con una palabra secreta sin lista), sopas nuevas
// cada vez y una lupa por nivel que muestra la primera letra de una palabra.
const N = 13, C = 38, SIDE = 170, W = N * C + SIDE, H = N * C;
const HUE = ['R', 'O', 'Y', 'G', 'c', 'B', 'P', 'M', 'L'];
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];

function armar(g) {
  for (;;) {
    const m = g.grid(N, N, ''), puestas = [];
    const cand = g.shuffle(PALABRAS_TODAS.filter(p => p.length <= 10 && p.length >= 4));
    for (const p of cand) {
      if (puestas.length >= (g.lvl >= 3 ? 9 : 8)) break;
      for (let t = 0; t < 60; t++) {
        const [dx, dy] = g.pick(g.lvl > 1 ? DIRS : DIRS.slice(0, 4)), x = g.ri(0, N - 1), y = g.ri(0, N - 1);
        const ex = x + dx * (p.length - 1), ey = y + dy * (p.length - 1);
        if (ex < 0 || ey < 0 || ex >= N || ey >= N) continue;
        if ([...p].some((c, i) => { const v = m[y + dy * i][x + dx * i]; return v && v !== c; })) continue;
        [...p].forEach((c, i) => (m[y + dy * i][x + dx * i] = c));
        puestas.push({ p, x, y, dx, dy, ok: false }); break;
      }
    }
    if (puestas.length < (g.lvl >= 3 ? 9 : 8)) continue;
    if (g.lvl >= 3) puestas[8].secreta = true;
    const abc = 'abcdefghijklmnopqrstuvwxyz';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!m[y][x]) m[y][x] = abc[g.ri(0, 25)];
    g.m = m; g.words = puestas; g.lupa = 1; g.pistaW = null; return;
  }
}
function celdas(a, b) {
  const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), lx = Math.abs(b[0] - a[0]), ly = Math.abs(b[1] - a[1]);
  if (lx && ly && lx !== ly) return null;
  const n = Math.max(lx, ly); return [...Array(n + 1)].map((_, i) => [a[0] + dx * i, a[1] + dy * i]);
}

Kit.game({
  w: W, h: H, px: 2, bg: '5', medallas: [900, 1500, 2100],
  controls: 'Arrastrá desde la primera hasta la última letra de cada palabra · desde el nivel 2 en cualquier dirección · en el 3 hay una palabra secreta',
  init(g) { g.lvl = 1; armar(g); g.sel = null; g.encontradas = []; g.saltear = false; },
  update(g) {
    const cx = Math.floor(g.mouse.x / C), cy = Math.floor(g.mouse.y / C), dentro = cx >= 0 && cy >= 0 && cx < N && cy < N;
    if (g.mouse.click && dentro) g.sel = { a: [cx, cy], b: [cx, cy] };
    if (g.sel && g.mouse.down && dentro) g.sel.b = [cx, cy];
    if (g.sel && !g.mouse.down) {
      const cs = celdas(g.sel.a, g.sel.b);
      if (cs && cs.length > 1) {
        const txt = cs.map(([x, y]) => g.m[y][x]).join('');
        const w = g.words.find(w => !w.ok && (w.p === txt || w.p === [...txt].reverse().join('')));
        if (w) { w.ok = true; g.encontradas.push(cs); g.add(w.p.length * 10); g.sfx('coin'); g.float(w.secreta ? '¡Secreta! ' + w.p : w.p, g.mouse.x, g.mouse.y - 20, 'g'); if (w.secreta) g.add(200); }
        else g.sfx('bad');
      }
      g.sel = null;
    }
    if (g.words.every(w => w.ok || (w.secreta && g.saltear))) {
      g.add(Math.max(0, 300 - Math.floor(g.t))); g.sfx('win'); g.saltear = false;
      if (g.lvl >= 3) return g.win(`Encontraste todo en ${Math.floor(g.t)} s`);
      g.lvl++; armar(g); g.encontradas = [];
    }
    g.hud(`Nivel ${g.lvl}/3 · ${g.words.filter(w => w.ok).length}/${g.words.length} · ${Math.floor(g.t)} s`);
    if (g.usarLupa && g.lupa) { const w = g.pick(g.words.filter(w => !w.ok && !w.secreta)); if (w) { g.lupa = 0; g.pistaW = w; g.add(-30); g.sfx('power'); } }
    g.usarLupa = false;
  },
  draw(g) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.spr('papel', x * C, y * C, { ox: 0, oy: 0 });
    const marca = (cs, c, a) => { const [p, q] = [cs[0], cs[cs.length - 1]]; g.linea(p[0] * C + C / 2, p[1] * C + C / 2, q[0] * C + C / 2, q[1] * C + C / 2, c, C * 0.7, a); g.circ(p[0] * C + C / 2, p[1] * C + C / 2, C * 0.35, c, a); g.circ(q[0] * C + C / 2, q[1] * C + C / 2, C * 0.35, c, a); };
    g.encontradas.forEach((cs, i) => marca(cs, HUE[i % HUE.length], 0.45));
    if (g.sel) { const cs = celdas(g.sel.a, g.sel.b); if (cs) marca(cs, 'C', 0.5); }
    if (g.pistaW) g.circ(g.pistaW.x * C + C / 2, g.pistaW.y * C + C / 2, C * 0.45 + Math.sin(g.t * 6) * 3, 'Y', 0.6);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.txt(g.m[y][x].toUpperCase(), x * C + C / 2, y * C + C / 2 + 1, { s: 3, c: '1', sombra: false });
    g.rect(N * C, 0, SIDE, H, 'k');
    g.txt('Palabras', N * C + 16, 18, { al: 'l', s: 2, c: 'n', sombra: false });
    g.words.forEach((w, i) => {
      const txt = w.secreta && !w.ok ? '? ? ? (secreta)' : w.p.toUpperCase();
      g.txt(txt, N * C + 16, 48 + i * 30, { al: 'l', s: 2, c: w.ok ? '3' : '0', sombra: false });
      if (w.ok) g.rect(N * C + 14, 47 + i * 30, w.p.length * 12 + 4, 2, 'g');
    });
    g.spr('lupa', N * C + 30, H - 40, { s: 3, a: g.lupa ? 1 : 0.3 });
    if (g.boton(`Lupa ${g.lupa}`, N * C + 56, H - 56, 100, 32, { s: 2, desactivado: !g.lupa || !g.playing })) g.usarLupa = true;
    if (g.lvl >= 3 && g.words.filter(w => !w.secreta).every(w => w.ok) && !g.saltear && g.boton('Rendirme', N * C + 30, H - 100, 120, 30, { s: 1 })) g.saltear = true;
  },
});
