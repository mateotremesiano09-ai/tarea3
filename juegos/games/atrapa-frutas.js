// Atrapa Frutas: combo por atrapadas seguidas, bombas, fruta dorada y caída que acelera.
const W = 480, H = 600;
const TIPOS = [
  { c: '#ff4d4d', p: 1, n: 'manzana' }, { c: '#ffa500', p: 1, n: 'naranja' }, { c: '#b46bff', p: 2, n: 'uva' },
  { c: '#ffd700', p: 5, n: 'dorada' }, { c: '#222', p: 0, n: 'bomba' },
];

Kit.game({
  w: W, h: H, bg: '#1a2340',
  controls: 'Mouse o ← → para mover la canasta',
  pad: ['ArrowLeft', 'ArrowRight'],
  init(g) { g.x = W / 2; g.items = []; g.spawn = 0; g.lives = 3; g.combo = 0; },
  update(g, dt) {
    if (g.down('ArrowLeft', 'a')) g.x -= 480 * dt, g.kb = true;
    if (g.down('ArrowRight', 'd')) g.x += 480 * dt, g.kb = true;
    if (!g.kb && g.mouse.x) g.x = g.lerp(g.x, g.mouse.x, 0.4);
    g.x = g.clamp(g.x, 40, W - 40);
    const lvl = 1 + g.t / 20;
    if ((g.spawn -= dt) <= 0) {
      g.spawn = Math.max(0.3, 0.9 - g.t / 90);
      const r = Math.random();
      const t = r < 0.18 + Math.min(0.12, g.t / 400) ? 4 : r < 0.24 ? 3 : g.ri(0, 2);
      g.items.push({ x: g.rnd(20, W - 20), y: -20, vy: g.rnd(110, 170) * lvl, t, rot: 0 });
    }
    for (const it of g.items) {
      it.y += it.vy * dt; it.rot += dt * 3;
      if (it.y > H - 70 && it.y < H - 40 && Math.abs(it.x - g.x) < 46) {
        it.done = true;
        const T = TIPOS[it.t];
        if (it.t === 4) { g.lives--; g.combo = 0; g.sfx('boom'); g.shake(12); g.burst(it.x, it.y, '#ff6a00', 25); }
        else { g.combo++; const pts = T.p * (1 + Math.floor(g.combo / 10)); g.add(pts); g.sfx('coin'); g.float('+' + pts, it.x, it.y - 20, T.c); }
      } else if (it.y > H + 20) {
        it.done = true;
        if (it.t !== 4) { g.lives--; g.combo = 0; g.sfx('bad'); }
      }
    }
    g.items = g.items.filter(i => !i.done);
    if (g.lives <= 0) return g.over('Se te cayeron demasiadas');
    g.hud(`Vidas ${g.lives} · Combo x${1 + Math.floor(g.combo / 10)}`);
  },
  draw(g, k) {
    g.sky('#2f6fc4', '#8fd0ff');
    g.circle(400, 90, 36, '#ffe066'); g.circle(400, 90, 50, 'rgba(255,224,102,.18)');
    for (const [x, r, c] of [[60, 170, '#3f8a3a'], [300, 230, '#357a33'], [520, 160, '#3f8a3a']]) g.circle(x, H - 30 + r * 0.6, r, c);
    g.box(0, H - 30, W, 30, '#2c6e3f');
    for (const it of g.items) {
      const T = TIPOS[it.t];
      k.save(); k.translate(it.x, it.y); k.rotate(it.rot * 0.3);
      if (it.t === 4) { g.circle(0, 0, 15, '#222'); g.box(-2, -22, 4, 8, '#888'); g.circle(0, -23, 3 + Math.sin(g.t * 30), '#ffb000'); }
      else if (it.t === 2) for (const [dx, dy] of [[-6, -4], [6, -4], [0, 6], [-6, 8], [6, 8], [0, -12]]) g.circle(dx, dy, 6, T.c);
      else { g.circle(0, 0, 15, T.c); g.box(-1, -20, 3, 7, '#6b3'); g.circle(-5, -5, 4, 'rgba(255,255,255,.35)'); }
      k.restore();
    }
    // canasta
    k.fillStyle = '#c8873a'; k.beginPath(); k.moveTo(g.x - 46, H - 70); k.lineTo(g.x + 46, H - 70); k.lineTo(g.x + 36, H - 36); k.lineTo(g.x - 36, H - 36); k.fill();
    for (let i = -36; i <= 36; i += 12) g.line(g.x + i, H - 68, g.x + i * 0.8, H - 38, '#8a5a24', 2);
    g.box(g.x - 48, H - 74, 96, 6, '#a86b2a');
  },
});
