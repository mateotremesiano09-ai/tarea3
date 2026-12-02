// Cortar Frutas: estela del mouse; el corte es la intersección segmento-círculo. Combos por cortes en un mismo trazo.
const W = 640, H = 480;
const FR = [['#ff4d4d', '#ffd6d6'], ['#ffb020', '#fff0c8'], ['#7dd34a', '#f4ffe0'], ['#b46bff', '#eedcff'], ['#ffe14a', '#fffbe0']];

function segCirc(ax, ay, bx, by, cx, cy, r) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / l2));
  return Math.hypot(ax + dx * t - cx, ay + dy * t - cy) < r;
}

Kit.game({
  w: W, h: H, bg: '#2a1a12',
  controls: 'Mantené apretado el mouse (o el dedo) y arrastrá para cortar',
  init(g) { g.items = []; g.halves = []; g.trail = []; g.spawn = 1; g.lives = 3; g.combo = 0; },
  update(g, dt) {
    if (g.mouse.down) { g.trail.push({ x: g.mouse.x, y: g.mouse.y, t: 0.15 }); }
    else if (g.combo) { if (g.combo >= 3) { g.add(g.combo); g.float(`Combo x${g.combo}`, g.mouse.x, g.mouse.y, '#ffd84a'); g.sfx('power'); } g.combo = 0; }
    g.trail.forEach(p => (p.t -= dt)); g.trail = g.trail.filter(p => p.t > 0);
    if ((g.spawn -= dt) <= 0) {
      g.spawn = Math.max(0.5, 1.5 - g.t / 80);
      const n = g.ri(1, Math.min(4, 1 + Math.floor(g.t / 25)));
      for (let i = 0; i < n; i++) {
        const x = g.rnd(100, W - 100);
        g.items.push({ x, y: H + 30, vx: (W / 2 - x) * g.rnd(0.3, 0.6), vy: -g.rnd(520, 640), r: 26, bomb: Math.random() < 0.13 + Math.min(0.1, g.t / 600), c: g.ri(0, FR.length - 1), rot: 0 });
      }
    }
    const tr = g.trail;
    for (const it of g.items) {
      it.vy += 520 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += dt * 2;
      if (tr.length >= 2 && g.mouse.down) {
        const a = tr[tr.length - 2], b = tr[tr.length - 1];
        if (Math.hypot(b.x - a.x, b.y - a.y) > 4 && segCirc(a.x, a.y, b.x, b.y, it.x, it.y, it.r)) {
          it.cut = true;
          if (it.bomb) { g.sfx('boom'); g.shake(20); g.burst(it.x, it.y, '#ff8a00', 50, 350); return g.over('Cortaste una bomba'); }
          g.add(1); g.combo++; g.sfx('coin'); g.burst(it.x, it.y, FR[it.c][0], 14);
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          for (const s of [-1, 1]) g.halves.push({ x: it.x, y: it.y, vx: it.vx + Math.cos(ang + s * 1.57) * 120, vy: it.vy * 0.4, rot: ang, vr: s * 3, c: it.c, s });
        }
      }
      if (!it.cut && it.y > H + 40 && it.vy > 0) { it.cut = true; if (!it.bomb) { g.lives--; g.sfx('bad'); } }
    }
    g.items = g.items.filter(i => !i.cut);
    for (const h of g.halves) { h.vy += 600 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; }
    g.halves = g.halves.filter(h => h.y < H + 60);
    if (g.lives <= 0) return g.over('Se te escaparon 3 frutas');
    g.hud(`Vidas ${'●'.repeat(g.lives)}`);
  },
  draw(g, k) {
    g.sky('#5a3a22', '#3b2414'); // tabla de madera: tablones, juntas y vetas (posiciones fijas)
    for (let x = 0; x < W; x += 80) { g.box(x, 0, 3, H, '#2a180c'); g.box(x + 3, 0, 2, H, 'rgba(255,220,170,.06)'); }
    for (let i = 0; i < 24; i++) { const x = (i * 83) % W + 10, y = (i * 137) % H; k.strokeStyle = 'rgba(0,0,0,.18)'; k.lineWidth = 2; k.beginPath(); k.ellipse(x + 30, y, 26, 6, 0, 0, 6.283); k.stroke(); }
    for (const it of g.items) {
      if (it.bomb) {
        g.circle(it.x, it.y, it.r, '#1a1a1a'); g.circle(it.x - 8, it.y - 8, 6, '#444');
        g.line(it.x + 10, it.y - 20, it.x + 18, it.y - 32, '#aaa', 3); g.circle(it.x + 18, it.y - 33, 4 + Math.random() * 3, '#ffb000');
      } else { g.circle(it.x, it.y, it.r, FR[it.c][0]); g.circle(it.x - 8, it.y - 9, 7, 'rgba(255,255,255,.3)'); }
    }
    for (const h of g.halves) {
      k.save(); k.translate(h.x, h.y); k.rotate(h.rot);
      k.fillStyle = FR[h.c][0]; k.beginPath(); k.arc(0, 0, 26, h.s > 0 ? 0 : Math.PI, h.s > 0 ? Math.PI : Math.PI * 2); k.fill();
      k.fillStyle = FR[h.c][1]; k.beginPath(); k.arc(0, 0, 20, h.s > 0 ? 0 : Math.PI, h.s > 0 ? Math.PI : Math.PI * 2); k.fill();
      k.restore();
    }
    if (g.trail.length > 1) {
      k.lineCap = 'round';
      for (let i = 1; i < g.trail.length; i++) { const a = g.trail[i - 1], b = g.trail[i]; g.line(a.x, a.y, b.x, b.y, `rgba(220,240,255,${b.t / 0.15})`, 2 + i * 0.6); }
    }
  },
});
