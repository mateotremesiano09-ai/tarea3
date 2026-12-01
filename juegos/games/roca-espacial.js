// Roca Espacial: nave con inercia, el mundo "envuelve" en los bordes, rocas que se parten en 3 tamaños.
const W = 640, H = 480;
const wrap = o => { o.x = (o.x + W) % W; o.y = (o.y + H) % H; };

function roca(g, x, y, size) {
  const pts = Array.from({ length: 11 }, () => g.rnd(0.7, 1.15));
  const a = g.rnd(0, 6.28), sp = g.rnd(30, 70) * (4 - size) * 0.7;
  return { x, y, size, r: size * 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, pts, rot: 0, vr: g.rnd(-1, 1) };
}
function oleada(g) {
  g.rocks = [];
  for (let i = 0; i < 3 + g.wave; i++) {
    let x, y; do { x = g.rnd(0, W); y = g.rnd(0, H); } while (g.dist(x, y, g.ship.x, g.ship.y) < 150);
    g.rocks.push(roca(g, x, y, 3));
  }
}

Kit.game({
  w: W, h: H, bg: '#05060d',
  controls: '← → girar · ↑ acelerar · Espacio disparar',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowRight', ' '],
  init(g) {
    g.ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, inv: 2 };
    g.shots = []; g.lives = 3; g.wave = 1; g.cool = 0;
    g.stars = Array.from({ length: 80 }, () => [g.rnd(0, W), g.rnd(0, H), g.rnd(0.3, 1)]);
    oleada(g);
  },
  update(g, dt) {
    const s = g.ship;
    if (g.down('ArrowLeft', 'a')) s.a -= 4.2 * dt;
    if (g.down('ArrowRight', 'd')) s.a += 4.2 * dt;
    g.thrust = g.down('ArrowUp', 'w');
    if (g.thrust) { s.vx += Math.cos(s.a) * 260 * dt; s.vy += Math.sin(s.a) * 260 * dt; }
    s.vx *= 0.992; s.vy *= 0.992;
    s.x += s.vx * dt; s.y += s.vy * dt; wrap(s);
    s.inv -= dt; g.cool -= dt;
    if (g.down(' ') && g.cool <= 0 && g.shots.length < 6) {
      g.cool = 0.18; g.sfx('shoot');
      g.shots.push({ x: s.x + Math.cos(s.a) * 14, y: s.y + Math.sin(s.a) * 14, vx: s.vx + Math.cos(s.a) * 480, vy: s.vy + Math.sin(s.a) * 480, t: 1 });
    }
    for (const b of g.shots) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; wrap(b); }
    for (const r of g.rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; wrap(r); }
    const nuevas = [];
    for (const r of g.rocks) {
      for (const b of g.shots) if (b.t > 0 && g.dist(b.x, b.y, r.x, r.y) < r.r) {
        b.t = 0; r.dead = true; g.add([0, 100, 50, 20][r.size]); g.sfx('boom'); g.burst(r.x, r.y, '#bbb', 14);
        if (r.size > 1) nuevas.push(roca(g, r.x, r.y, r.size - 1), roca(g, r.x, r.y, r.size - 1));
        break;
      }
      if (!r.dead && s.inv <= 0 && g.dist(s.x, s.y, r.x, r.y) < r.r + 9) {
        g.lives--; g.shake(14); g.sfx('boom'); g.burst(s.x, s.y, '#7fd4ff', 30, 220);
        if (g.lives <= 0) return g.over(`Llegaste a la oleada ${g.wave}`);
        Object.assign(s, { x: W / 2, y: H / 2, vx: 0, vy: 0, inv: 2.5 });
      }
    }
    g.rocks = g.rocks.filter(r => !r.dead).concat(nuevas);
    g.shots = g.shots.filter(b => b.t > 0);
    if (!g.rocks.length) { g.wave++; g.sfx('power'); oleada(g); s.inv = 2; }
    g.hud(`Oleada ${g.wave} · Vidas ${g.lives}`);
  },
  draw(g, k) {
    g.clear();
    for (const [x, y, b] of g.stars) g.box(x, y, 2, 2, `rgba(255,255,255,${b * 0.6})`);
    k.lineWidth = 2; k.strokeStyle = '#c9c3b8';
    for (const r of g.rocks) {
      k.beginPath();
      r.pts.forEach((m, i) => { const a = r.rot + (i / r.pts.length) * 6.283; k.lineTo(r.x + Math.cos(a) * r.r * m, r.y + Math.sin(a) * r.r * m); });
      k.closePath(); k.fillStyle = '#2a2520'; k.fill(); k.stroke();
    }
    for (const b of g.shots) g.circle(b.x, b.y, 2.5, '#ffe36e');
    const s = g.ship;
    if (s.inv > 0 && Math.floor(g.t * 10) % 2) return;
    k.save(); k.translate(s.x, s.y); k.rotate(s.a);
    if (g.thrust) { k.fillStyle = '#ff9a3c'; k.beginPath(); k.moveTo(-8, -5); k.lineTo(-8 - g.rnd(8, 16), 0); k.lineTo(-8, 5); k.fill(); }
    k.strokeStyle = '#7fd4ff'; k.fillStyle = '#0d2233'; k.beginPath(); k.moveTo(14, 0); k.lineTo(-10, -9); k.lineTo(-6, 0); k.lineTo(-10, 9); k.closePath(); k.fill(); k.stroke();
    k.restore();
  },
});
