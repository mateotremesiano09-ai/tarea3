// Torre de Hanoi (Phaser, pixel art): de 3 a 7 discos; el mínimo es 2^n − 1 movimientos y da más puntos acercarse.
// Rejugable: la torre arranca y termina en varillas sorteadas, el disco tomado flota sobre la varilla,
// y cada torre da de 1 a 3 estrellas según lo cerca que quedaste del mínimo.
const W = 620, H = 420, BASEY = 340, PX = [110, 310, 510], COLS = ['R', 'O', 'Y', 'G', 'c', 'B', 'P'];

function nivel(g) {
  g.ini = g.ri(0, 2); g.dest = g.pick([0, 1, 2].filter(i => i !== g.ini));
  g.p = [[], [], []]; g.p[g.ini] = [...Array(g.n).keys()].reverse().map(i => i + 1);
  g.sel = -1; g.moves = 0; g.paso = 0;
}
function elegir(g, i) {
  if (g.paso > 0) return;
  if (g.sel < 0) { if (g.p[i].length) { g.sel = i; g.sfx('click'); } return; }
  if (g.sel === i) { g.sel = -1; return; }
  const a = g.p[g.sel], b = g.p[i];
  if (!b.length || b[b.length - 1] > a[a.length - 1]) { b.push(a.pop()); g.moves++; g.tone(200 + b[b.length - 1] * 60, 0.08, 'triangle', 0.06); }
  else { g.sfx('bad'); g.shake(4); }
  g.sel = -1;
  if (g.p[g.dest].length === g.n) {
    const min = 2 ** g.n - 1, est = g.moves === min ? 3 : g.moves <= min * 1.5 ? 2 : 1;
    g.estrellas += est; g.add(Math.max(10, g.n * 50 - (g.moves - min) * 5) + est * 30); g.sfx('win');
    g.float('★'.repeat(est), W / 2, 120, 'Y'); g.paso = 0.9;
  }
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [700, 1000, 1250],
  controls: 'Clic en una varilla para tomar su disco de arriba y clic en otra para soltarlo · teclas 1 2 3 · llevá la torre a la varilla marcada',
  init(g) { g.n = 3; g.estrellas = 0; nivel(g); },
  update(g, dt) {
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) { if (g.n >= 7) return g.win(`Torre de 7 · ${g.estrellas} estrellas`); g.n++; nivel(g); } return; }
    for (let i = 0; i < 3; i++) if (g.hit(String(i + 1))) elegir(g, i);
    if (g.mouse.click) for (let i = 0; i < 3; i++) if (Math.abs(g.mouse.x - PX[i]) < 95 && g.mouse.y > 60) elegir(g, i);
    g.hud(`${g.n} discos · Movimientos ${g.moves} · Mínimo ${2 ** g.n - 1} · Estrellas ${g.estrellas}`);
  },
  draw(g) {
    g.txt(`${g.n} discos · ${g.moves} movimientos · mínimo ${2 ** g.n - 1}`, W / 2, 24, { s: 2 });
    for (let i = 0; i < 3; i++) {
      const x = PX[i];
      if (i === g.dest) { g.rect(x - 95, 60, 190, BASEY - 60, 'L', 0.06 + Math.sin(g.t * 3) * 0.03); g.txt('META', x, 70, { s: 2, c: 'L' }); }
      if (i === g.sel) g.rect(x - 95, 60, 190, BASEY - 60, 'Y', 0.08);
      g.spr('varilla', x, BASEY, { oy: 1, sx: 4, sy: 230 }); g.circ(x, BASEY - 230, 8, 'k');
      g.txt(i + 1, x, BASEY + 46, { s: 2, c: '3' });
      g.p[i].forEach((v, k) => {
        const flota = i === g.sel && k === g.p[i].length - 1, y = flota ? 100 + Math.sin(g.t * 5) * 4 : BASEY - 12 - k * 26;
        g.spr('disco', x, y, { sx: (30 + v * 22) / 40, sy: 4, t: COLS[v - 1] });
      });
    }
    g.spr('base', W / 2, BASEY, { oy: 0, sx: (W - 30) / 48, sy: 4 });
    for (let k = 0; k < Math.min(g.estrellas, 21); k++) g.spr('estrella', W - 20 - k * 22, H - 18, { s: 2 });
  },
});
