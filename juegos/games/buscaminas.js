// Buscaminas: primer clic siempre seguro, apertura en cascada, acorde (clic en número con banderas completas)
// y botón de modo bandera para pantallas táctiles.
const N = 16, MINAS = 40, C = 30, TOP = 40, W = N * C, H = N * C + TOP;
const NUMC = ['', '#4d9bff', '#4ad991', '#ff5d5d', '#b46bff', '#ff9a3c', '#3dd0c0', '#eee', '#999'];

function vecinos(x, y) { const r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && y + dy >= 0 && x + dx < N && y + dy < N) r.push([x + dx, y + dy]); return r; }
function sembrar(g, sx, sy) {
  const prohibidas = new Set([sy * N + sx, ...vecinos(sx, sy).map(([x, y]) => y * N + x)]);
  let n = 0;
  while (n < MINAS) { const i = g.ri(0, N * N - 1); if (prohibidas.has(i) || g.c[i].mine) continue; g.c[i].mine = true; n++; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.c[y * N + x].n = vecinos(x, y).filter(([a, b]) => g.c[b * N + a].mine).length;
  g.sembrado = true;
}
function abrir(g, x, y) {
  const st = [[x, y]];
  while (st.length) {
    const [cx, cy] = st.pop(), c = g.c[cy * N + cx];
    if (c.open || c.flag) continue;
    c.open = true; g.abiertas++;
    if (c.mine) return perder(g, cx, cy);
    if (c.n === 0) st.push(...vecinos(cx, cy));
  }
  if (g.abiertas === N * N - MINAS) { g.score = Math.floor(g.t); g.c.forEach(c => { if (c.mine) c.flag = true; }); g.win(`Despejaste el campo en ${Math.floor(g.t)} segundos`); }
}
function perder(g, x, y) {
  g.c.forEach(c => { if (c.mine) c.open = true; }); g.boom = y * N + x;
  g.sfx('boom'); g.shake(14); g.burst(x * C + C / 2, TOP + y * C + C / 2, '#ff6b3c', 40, 260);
  g.score = 0; g.over('Pisaste una mina');
}

Kit.game({
  w: W, h: H, bg: '#1a1f36',
  controls: 'Clic: descubrir · Clic derecho: bandera · Clic en un número con sus banderas: abre alrededor',
  scoreLabel: 'Segundos', lowerIsBetter: true,
  init(g) { g.c = Array.from({ length: N * N }, () => ({ mine: false, open: false, flag: false, n: 0 })); g.sembrado = false; g.abiertas = 0; g.flagMode = false; g.boom = -1; },
  update(g) {
    if (!g.sembrado) g.t = 0;
    const m = g.mouse;
    if ((m.click || m.rclick) && m.y < TOP) { if (m.click && m.x > W - 170) { g.flagMode = !g.flagMode; g.sfx('click'); } return; }
    if (!(m.click || m.rclick)) { g.hud(`Minas: ${MINAS - g.c.filter(c => c.flag).length} · Tiempo ${Math.floor(g.t)}`); return; }
    const x = Math.floor(m.x / C), y = Math.floor((m.y - TOP) / C);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const c = g.c[y * N + x];
    if (m.rclick || g.flagMode) { if (!c.open) { c.flag = !c.flag; g.sfx('click'); } return; }
    if (!g.sembrado) sembrar(g, x, y);
    if (c.open && c.n) {
      const vs = vecinos(x, y), flags = vs.filter(([a, b]) => g.c[b * N + a].flag).length;
      if (flags === c.n) for (const [a, b] of vs) if (g.playing) abrir(g, a, b);
      return;
    }
    if (!c.flag) { abrir(g, x, y); if (g.playing) g.sfx('click'); }
  },
  draw(g, k) {
    g.clear();
    g.rrect(W - 166, 6, 160, 28, 6, g.flagMode ? '#ff5d5d' : '#2a3050');
    g.text(g.flagMode ? 'Modo: bandera' : 'Modo: descubrir', W - 86, 21, 14, '#fff');
    g.text(`Minas ${MINAS - g.c.filter(c => c.flag).length}`, 14, 21, 15, '#fff', 'left');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = g.c[y * N + x], px = x * C, py = TOP + y * C;
      if (!c.open) {
        g.rrect(px + 1, py + 1, C - 2, C - 2, 4, '#3b4470'); g.box(px + 2, py + 2, C - 4, 3, 'rgba(255,255,255,.12)');
        if (c.flag) { g.box(px + 10, py + 6, 2, 18, '#ddd'); k.fillStyle = '#ff4d4d'; k.beginPath(); k.moveTo(px + 12, py + 6); k.lineTo(px + 23, py + 11); k.lineTo(px + 12, py + 16); k.fill(); }
      } else {
        g.box(px + 1, py + 1, C - 2, C - 2, (y * N + x) === g.boom ? '#a32' : '#141829');
        if (c.mine) { g.circle(px + C / 2, py + C / 2, 8, '#111'); g.circle(px + C / 2 - 3, py + C / 2 - 3, 2.5, '#888'); }
        else if (c.n) g.text(c.n, px + C / 2, py + C / 2 + 1, 17, NUMC[c.n]);
      }
    }
  },
});
