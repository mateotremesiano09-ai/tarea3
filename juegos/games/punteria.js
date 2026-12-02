// Puntería: 40 blancos que aparecen y se achican. Puntos por precisión (centro) y rapidez; fallar resta.
const W = 720, H = 480, TOTAL = 40;

function nuevo(g) {
  g.n++;
  if (g.n > TOTAL) return;
  const r = Math.max(18, 42 - g.n * 0.5);
  g.target = { x: g.rnd(r + 10, W - r - 10), y: g.rnd(r + 40, H - r - 10), r, max: r, life: Math.max(0.9, 2.2 - g.n * 0.03), t: 0 };
}

Kit.game({
  w: W, h: H, bg: '#101522',
  controls: 'Hacé clic en los blancos lo más cerca del centro posible, antes de que desaparezcan',
  init(g) { g.n = 0; g.hits = 0; g.shots = 0; g.marks = []; nuevo(g); },
  update(g, dt) {
    const t = g.target;
    if (g.n > TOTAL) { const ac = g.shots ? Math.round(g.hits / g.shots * 100) : 0; return g.win(`${g.hits}/${TOTAL} blancos · precisión ${ac}%`); }
    t.t += dt; t.r = t.max * (1 - t.t / t.life);
    if (t.r <= 2) { g.sfx('bad'); nuevo(g); return; }
    if (g.mouse.click) {
      g.shots++;
      const d = Math.hypot(g.mouse.x - t.x, g.mouse.y - t.y);
      g.marks.push({ x: g.mouse.x, y: g.mouse.y, a: 1 });
      if (d < t.r) {
        const centro = 1 - d / t.r, pts = Math.round(10 + centro * 30 + (1 - t.t / t.life) * 20);
        g.add(pts); g.hits++; g.sfx(centro > 0.75 ? 'power' : 'coin');
        g.float(centro > 0.75 ? `¡Centro! +${pts}` : `+${pts}`, t.x, t.y - t.r - 10, centro > 0.75 ? '#ffd23d' : '#fff');
        g.burst(t.x, t.y, '#ff5d5d', 14); nuevo(g);
      } else { g.add(-5); if (g.score < 0) g.score = 0; g.sfx('click'); }
    }
    g.marks.forEach(m => (m.a -= dt)); g.marks = g.marks.filter(m => m.a > 0);
    g.hud(`Blanco ${Math.min(g.n, TOTAL)}/${TOTAL} · Aciertos ${g.hits}`);
  },
  draw(g, k) {
    g.sky('#0b1020', '#1b2846');
    for (let x = 0; x < W; x += 40) g.line(x, 0, x, H, '#151c2e', 1);
    for (let y = 0; y < H; y += 40) g.line(0, y, W, y, '#151c2e', 1);
    const t = g.target;
    if (t && t.r > 0) { [1, 0.75, 0.5, 0.25].forEach((f, i) => g.circle(t.x, t.y, t.r * f, i % 2 ? '#fff' : '#e03131')); }
    for (const m of g.marks) { k.globalAlpha = m.a; g.circle(m.x, m.y, 3, '#999'); }
    k.globalAlpha = 1;
    k.strokeStyle = '#7fff9f'; k.lineWidth = 1.5; k.beginPath(); k.arc(g.mouse.x, g.mouse.y, 12, 0, 6.28); k.stroke();
    g.line(g.mouse.x - 18, g.mouse.y, g.mouse.x - 6, g.mouse.y, '#7fff9f', 1.5); g.line(g.mouse.x + 6, g.mouse.y, g.mouse.x + 18, g.mouse.y, '#7fff9f', 1.5);
    g.line(g.mouse.x, g.mouse.y - 18, g.mouse.x, g.mouse.y - 6, '#7fff9f', 1.5); g.line(g.mouse.x, g.mouse.y + 6, g.mouse.x, g.mouse.y + 18, '#7fff9f', 1.5);
  },
});
