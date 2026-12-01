// Color Saltarín: anillos de 4 colores que giran; la bola solo puede cruzar por el sector de su color.
const W = 400, H = 640, COLS = ['#ff3d7f', '#3de0ff', '#ffd23d', '#9b5cff'];

function agregar(g, y) {
  const r = g.rnd(80, 100);
  g.rings.push({ y, r, rot: Math.random() * 6.28, sp: (Math.random() < 0.5 ? -1 : 1) * g.rnd(1.2, 1.8 + g.score * 0.05), star: true, sw: true });
}

Kit.game({
  w: W, h: H, bg: '#141018',
  controls: 'Clic, Espacio o toque para saltar',
  pad: [' '],
  init(g) {
    g.b = { y: H - 120, vy: 0, c: 0 }; g.cam = 0; g.rings = []; g.started = false;
    for (let i = 0; i < 4; i++) agregar(g, H - 380 - i * 330);
    g.b.c = 0;
  },
  update(g, dt) {
    const b = g.b;
    if (g.hit(' ', 'ArrowUp') || g.mouse.click) { b.vy = -420; g.started = true; g.sfx('jump'); }
    if (g.started) { b.vy += 1250 * dt; b.y += b.vy * dt; }
    g.cam = Math.min(g.cam, b.y - H * 0.55);
    if (b.y - g.cam > H + 20) return morir(g);
    for (const r of g.rings) {
      r.rot += r.sp * dt;
      if (r.star && Math.abs(b.y - r.y) < 16) { r.star = false; g.add(1); g.sfx('coin'); g.float('+1', W / 2, r.y - g.cam - 20, '#fff'); }
      const sy = r.y - 165; // cambiador de color, a mitad de camino al anillo siguiente
      if (r.sw && Math.abs(b.y - sy) < 14) { r.sw = false; let n; do n = g.ri(0, 3); while (n === b.c); b.c = n; g.sfx('power'); }
      // la bola cruza la banda del anillo arriba (ang = -90°) o abajo (ang = 90°)
      for (const ang of [-Math.PI / 2, Math.PI / 2]) {
        const py = r.y + Math.sin(ang) * r.r;
        if (Math.abs(b.y - py) < 10 + 7) {
          const local = ((ang - r.rot) % 6.283 + 6.283) % 6.283;
          const sector = Math.floor(local / (Math.PI / 2));
          if (sector !== b.c) return morir(g);
        }
      }
    }
    g.rings = g.rings.filter(r => r.y - g.cam < H + 200);
    while (g.rings.length < 4) agregar(g, g.rings[g.rings.length - 1].y - 330);
  },
  draw(g, k) {
    g.clear();
    for (const r of g.rings) {
      const y = r.y - g.cam;
      k.lineWidth = 16;
      for (let i = 0; i < 4; i++) { k.strokeStyle = COLS[i]; k.beginPath(); k.arc(W / 2, y, r.r, r.rot + i * Math.PI / 2, r.rot + (i + 1) * Math.PI / 2); k.stroke(); }
      if (r.star) {
        k.fillStyle = '#fff'; k.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 6 : 14; k.lineTo(W / 2 + Math.cos(a) * rr, y + Math.sin(a) * rr); }
        k.fill();
      }
      if (r.sw) { const sy = r.y - 165 - g.cam; for (let i = 0; i < 4; i++) { k.fillStyle = COLS[i]; k.beginPath(); k.moveTo(W / 2, sy); k.arc(W / 2, sy, 12, i * Math.PI / 2, (i + 1) * Math.PI / 2); k.fill(); } }
    }
    g.circle(W / 2, g.b.y - g.cam, 10, COLS[g.b.c]);
    if (!g.started) g.text('Tocá para empezar', W / 2, H - 60, 18, '#aaa');
    g.text(g.score, 30, 36, 30, '#fff');
  },
});

function morir(g) { g.sfx('hit'); g.shake(10); g.burst(W / 2, g.b.y - g.cam, COLS[g.b.c], 40, 300); g.over(`${g.score} estrellas`); }
