// Pájaro Saltarín: gravedad + impulso, tubos con hueco al azar que se achica con el puntaje.
const W = 400, H = 600, GROUND = 540;

Kit.game({
  w: W, h: H, bg: '#2a1f4a',
  controls: 'Espacio, ↑ o clic para aletear',
  pad: [' '],
  init(g) {
    g.b = { x: 110, y: H / 2, vy: 0 }; g.listo = false; // espera el primer aleteo
    g.pipes = []; g.next = 0.6; g.gx = 0;
    g.clouds = Array.from({ length: 5 }, () => ({ x: g.rnd(0, W), y: g.rnd(30, 240), s: g.rnd(0.6, 1.3) }));
  },
  update(g, dt) {
    const b = g.b;
    if (g.hit(' ', 'ArrowUp', 'w') || g.mouse.click) { b.vy = -330; g.sfx('jump'); g.listo = true; }
    if (!g.listo) { b.y = H / 2 + Math.sin(g.t * 4) * 8; return; }
    b.vy += 1100 * dt; b.y += b.vy * dt;
    const sp = 150 + Math.min(g.score, 40) * 2;
    g.gx = (g.gx + sp * dt) % 24;
    for (const c of g.clouds) { c.x -= sp * 0.2 * c.s * dt; if (c.x < -80) c.x = W + 40; }
    if ((g.next -= dt) <= 0) {
      const gap = Math.max(120, 165 - g.score * 1.5);
      g.pipes.push({ x: W + 30, top: g.rnd(70, GROUND - gap - 70), gap, passed: false });
      g.next = 1.45;
    }
    for (const p of g.pipes) {
      p.x -= sp * dt;
      if (!p.passed && p.x + 30 < b.x) { p.passed = true; g.add(1); g.sfx('coin'); }
      const inX = b.x + 14 > p.x - 30 && b.x - 14 < p.x + 30;
      if (inX && (b.y - 12 < p.top || b.y + 12 > p.top + p.gap)) return die(g);
    }
    g.pipes = g.pipes.filter(p => p.x > -60);
    if (b.y + 12 > GROUND) return die(g);
    if (b.y < -20) b.y = -20, b.vy = 0;
  },
  draw(g, k) {
    g.clear();
    for (const c of g.clouds) { for (const [dx, r] of [[0, 18], [18, 24], [40, 16]]) g.circle(c.x + dx * c.s, c.y, r * c.s, 'rgba(190,170,255,.18)'); }
    for (const p of g.pipes) {
      for (const [y, h, capY] of [[0, p.top, p.top - 24], [p.top + p.gap, GROUND - p.top - p.gap, p.top + p.gap]]) {
        g.box(p.x - 28, y, 56, h, '#5b5f7a'); g.box(p.x - 20, y, 8, h, '#7d82a3');
        g.rrect(p.x - 34, capY, 68, 24, 4, '#43465c'); g.box(p.x - 34, capY + 10, 68, 3, '#c49bff');
      }
    }
    g.box(0, GROUND, W, H - GROUND, '#1b1530');
    for (let x = -g.gx; x < W; x += 24) g.box(x, GROUND, 12, 6, '#c49bff');
    const b = g.b;
    k.save(); k.translate(b.x, b.y); k.rotate(g.clamp(b.vy / 600, -0.5, 1.2));
    g.circle(0, 0, 15, '#ff5d73'); g.circle(6, -5, 5, '#fff'); g.circle(7, -5, 2.5, '#000');
    k.fillStyle = '#ff7b2e'; k.beginPath(); k.moveTo(11, 0); k.lineTo(22, 3); k.lineTo(11, 7); k.fill();
    k.fillStyle = '#d83a55'; k.beginPath(); k.ellipse(-6, 3, 8, 5, Math.sin(g.t * 20) * 0.6, 0, 6.28); k.fill();
    k.restore();
    if (g.score) g.text(g.score, W / 2, 70, 52, '#fff');
    if (!g.listo) g.text('Tocá para empezar', W / 2, H / 2 + 80, 20, '#fff');
  },
});

function die(g) { g.sfx('hit'); g.shake(10); g.burst(g.b.x, g.b.y, '#ff5d73', 20); g.over(`Pasaste ${g.score} tubos`); }
