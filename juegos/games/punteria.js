// Puntería (Phaser, pixel art): 40 blancos que aparecen y se achican. Puntos por precisión (centro) y rapidez; fallar resta.
// Rejugable: desde el blanco 12 algunos se mueven, aparecen dianas doradas (triple) y carteles de
// "no disparar" que restan si les pegás (hay que dejarlos pasar).
const W = 720, H = 480, TOTAL = 40;

function nuevo(g) {
  g.n++;
  if (g.n > TOTAL) return;
  const r = Math.max(18, 42 - g.n * 0.5);
  const tipo = g.n > 8 && Math.random() < 0.15 ? 'rehen' : Math.random() < 0.1 ? 'dorada' : 'diana';
  const mueve = g.n >= 12 && Math.random() < 0.5;
  g.target = { x: g.rnd(r + 10, W - r - 10), y: g.rnd(r + 40, H - r - 10), r, max: r, life: Math.max(0.9, 2.2 - g.n * 0.03), t: 0, tipo, vx: mueve ? g.pick([-1, 1]) * g.rnd(80, 160) : 0, vy: mueve ? g.rnd(-60, 60) : 0 };
}

Kit.game({
  w: W, h: H, px: 4, bg: '1', medallas: [1200, 1800, 2400],
  controls: 'Hacé clic en los blancos lo más cerca del centro posible · las doradas valen triple · no le dispares al cartel tachado',
  init(g) { g.n = 0; g.hits = 0; g.shots = 0; g.marks = []; nuevo(g); },
  update(g, dt) {
    const t = g.target;
    if (g.n > TOTAL) { const ac = g.shots ? Math.round(g.hits / g.shots * 100) : 0; return g.win(`${g.hits}/${TOTAL} blancos · precisión ${ac}%`); }
    t.t += dt; t.r = t.max * (1 - t.t / t.life);
    t.x += t.vx * dt; t.y += t.vy * dt; if (t.x < t.r || t.x > W - t.r) t.vx *= -1; if (t.y < t.r + 30 || t.y > H - t.r) t.vy *= -1;
    if (t.r <= 2) { if (t.tipo !== 'rehen') g.sfx('bad'); nuevo(g); return; }
    if (g.mouse.click) {
      g.shots++;
      const d = Math.hypot(g.mouse.x - t.x, g.mouse.y - t.y);
      g.marks.push({ x: g.mouse.x, y: g.mouse.y, a: 1 });
      if (d < t.r && t.tipo === 'rehen') { g.add(-50); if (g.score < 0) g.score = 0; g.sfx('bad'); g.shake(8); g.float('¡No disparar! -50', t.x, t.y - t.r - 10, 'R'); nuevo(g); }
      else if (d < t.r) {
        const centro = 1 - d / t.r, pts = Math.round((10 + centro * 30 + (1 - t.t / t.life) * 20) * (t.tipo === 'dorada' ? 3 : 1));
        g.add(pts); g.hits++; g.sfx(centro > 0.75 ? 'power' : 'coin');
        g.float(centro > 0.75 ? `¡Centro! +${pts}` : `+${pts}`, t.x, t.y - t.r - 10, centro > 0.75 ? 'Y' : '5');
        g.burst(t.x, t.y, t.tipo === 'dorada' ? 'Y' : 'R', 14); nuevo(g);
      } else { g.add(-5); if (g.score < 0) g.score = 0; g.sfx('click'); }
    }
    g.marks.forEach(m => (m.a -= dt)); g.marks = g.marks.filter(m => m.a > 0);
    g.hud(`Blanco ${Math.min(g.n, TOTAL)}/${TOTAL} · Aciertos ${g.hits}`);
  },
  draw(g) {
    for (let x = 0; x < W; x += 40) g.rect(x, 0, 1, H, '2', 0.5);
    for (let y = 0; y < H; y += 40) g.rect(0, y, W, 1, '2', 0.5);
    const t = g.target;
    if (t && t.r > 0 && g.n <= TOTAL) g.spr(t.tipo, t.x, t.y, { s: t.r / 8 });
    for (const m of g.marks) g.spr('agujero', m.x, m.y, { s: 2, a: m.a });
    g.spr('mira', g.mouse.x, g.mouse.y, { s: 3 });
  },
});
