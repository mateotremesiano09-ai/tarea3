// Buscaminas (Phaser, pixel art): primer clic siempre seguro, apertura en cascada, acorde (clic en número con banderas
// completas) y botón de modo bandera para pantallas táctiles.
// Rejugable: tres dificultades, puntaje = base de la dificultad − segundos, y un detector por partida que marca
// una celda segura al azar.
const W = 480, TOP = 44, H = W + TOP;
const DIF = [{ n: 'Fácil', N: 8, minas: 10, base: 600 }, { n: 'Media', N: 12, minas: 24, base: 1400 }, { n: 'Difícil', N: 16, minas: 40, base: 2600 }];
const NUMC = ['', 'B', 'G', 'R', 'P', 'O', 't', '5', '3'];

function vecinos(g, x, y) { const r = [], N = g.N; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && y + dy >= 0 && x + dx < N && y + dy < N) r.push([x + dx, y + dy]); return r; }
function tablero(g, d) {
  g.dif = d; g.N = DIF[d].N; g.MINAS = DIF[d].minas; g.C = W / g.N;
  g.c = Array.from({ length: g.N * g.N }, () => ({ mine: false, open: false, flag: false, n: 0, marca: false }));
  g.sembrado = false; g.abiertas = 0; g.boom = -1;
}
function sembrar(g, sx, sy) {
  const N = g.N, prohibidas = new Set([sy * N + sx, ...vecinos(g, sx, sy).map(([x, y]) => y * N + x)]);
  let n = 0;
  while (n < g.MINAS) { const i = g.ri(0, N * N - 1); if (prohibidas.has(i) || g.c[i].mine) continue; g.c[i].mine = true; n++; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.c[y * N + x].n = vecinos(g, x, y).filter(([a, b]) => g.c[b * N + a].mine).length;
  g.sembrado = true; g.t = 0;
}
function abrir(g, x, y) {
  const st = [[x, y]], N = g.N;
  while (st.length) {
    const [cx, cy] = st.pop(), c = g.c[cy * N + cx];
    if (c.open || c.flag) continue;
    c.open = true; g.abiertas++;
    if (c.mine) return perder(g, cx, cy);
    if (c.n === 0) st.push(...vecinos(g, cx, cy));
  }
  if (g.abiertas === N * N - g.MINAS) {
    g.score = Math.max(10, DIF[g.dif].base - Math.floor(g.t)); g.c.forEach(c => { if (c.mine) c.flag = true; });
    g.win(`${DIF[g.dif].n}: despejaste el campo en ${Math.floor(g.t)} segundos`);
  }
}
function perder(g, x, y) {
  g.c.forEach(c => { if (c.mine) c.open = true; }); g.boom = y * g.N + x;
  g.sfx('boom'); g.shake(14); g.burst(x * g.C + g.C / 2, TOP + y * g.C + g.C / 2, 'O', 40, 260);
  g.score = 0; g.over('Pisaste una mina');
}

Kit.game({
  w: W, h: H, px: 2, bg: '0', medallas: [400, 1100, 2200],
  controls: 'Clic: descubrir · Clic derecho: bandera · Clic en un número con sus banderas: abre alrededor · elegí dificultad antes de empezar',
  init(g) { tablero(g, g.dif ?? 1); g.flagMode = false; g.detector = 1; },
  update(g) {
    if (!g.sembrado) g.t = 0;
    const m = g.mouse, N = g.N, C = g.C;
    g.hud(`Minas: ${g.MINAS - g.c.filter(c => c.flag).length} · Tiempo ${Math.floor(g.t)}`);
    if (!(m.click || m.rclick) || m.y < TOP) return;
    const x = Math.floor(m.x / C), y = Math.floor((m.y - TOP) / C);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const c = g.c[y * N + x];
    if (m.rclick || g.flagMode) { if (!c.open) { c.flag = !c.flag; g.sfx('click'); } return; }
    if (!g.sembrado) sembrar(g, x, y);
    if (c.open && c.n) {
      const vs = vecinos(g, x, y), flags = vs.filter(([a, b]) => g.c[b * N + a].flag).length;
      if (flags === c.n) for (const [a, b] of vs) if (g.playing) abrir(g, a, b);
      return;
    }
    if (!c.flag) { abrir(g, x, y); if (g.playing) g.sfx('click'); }
  },
  draw(g) {
    const N = g.N, C = g.C, s = C / 10;
    // barra superior: dificultad (solo antes del primer clic), detector y modo bandera
    if (!g.sembrado) {
      DIF.forEach((d, i) => { if (g.boton(d.n, 4 + i * 84, 6, 80, 30, { c: g.dif === i ? 'b' : null, s: 1 }) && g.dif !== i) { tablero(g, i); g.sfx('click'); } });
    } else g.txt(`${DIF[g.dif].n} · Minas ${g.MINAS - g.c.filter(c => c.flag).length}`, 10, 22, { al: 'l', s: 1 });
    if (g.boton(`Detector ${g.detector}`, 262, 6, 100, 30, { s: 1, desactivado: !g.detector || !g.sembrado || !g.playing })) {
      const seguras = g.c.map((c, i) => (!c.mine && !c.open && !c.marca ? i : -1)).filter(i => i >= 0);
      if (seguras.length) { g.c[g.pick(seguras)].marca = true; g.detector--; g.sfx('power'); }
    }
    if (g.boton(g.flagMode ? 'Bandera' : 'Descubrir', 366, 6, 110, 30, { c: g.flagMode ? 'r' : null, s: 1 })) { g.flagMode = !g.flagMode; g.sfx('click'); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = g.c[y * N + x], px = x * C, py = TOP + y * C;
      if (!c.open) {
        g.spr('tapada', px, py, { ox: 0, oy: 0, s });
        if (c.flag) g.spr('bandera', px, py, { ox: 0, oy: 0, s });
        else if (c.marca) g.spr('detector', px, py, { ox: 0, oy: 0, s, a: 0.6 + Math.sin(g.t * 5) * 0.3 });
      } else {
        g.spr('abierta', px, py, { ox: 0, oy: 0, s, t: (y * N + x) === g.boom ? 'R' : null });
        if (c.mine) g.spr('mina', px, py, { ox: 0, oy: 0, s });
        else if (c.n) g.txt(c.n, px + C / 2, py + C / 2 + 1, { c: NUMC[c.n], s: Math.max(2, Math.round(C / 14)) });
      }
    }
  },
});
