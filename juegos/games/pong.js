// Pong contra CPU: la CPU tiene velocidad limitada y "lee" la pelota con retraso, así se le puede ganar.
const W = 640, H = 400, PW = 10, PH = 70, META = 7;

function saque(g, dir) {
  g.ball = { x: W / 2, y: H / 2, vx: 280 * dir, vy: g.rnd(-160, 160) };
  g.wait = 0.8;
}

Kit.game({
  w: W, h: H, bg: '#06121c',
  controls: '↑ ↓ / W S o el mouse para mover tu paleta (izquierda)',
  pad: ['ArrowUp', 'ArrowDown'],
  init(g) {
    g.pl = H / 2 - PH / 2; g.cpu = H / 2 - PH / 2; g.me = 0; g.ai = 0; g.cpuAim = H / 2;
    saque(g, Math.random() < 0.5 ? 1 : -1);
  },
  update(g, dt) {
    if (g.down('ArrowUp', 'w')) g.pl -= 420 * dt, g.kb = true;
    if (g.down('ArrowDown', 's')) g.pl += 420 * dt, g.kb = true;
    if (!g.kb && g.mouse.y) g.pl = g.lerp(g.pl, g.mouse.y - PH / 2, 0.35);
    g.pl = g.clamp(g.pl, 0, H - PH);
    const b = g.ball;
    // CPU: actualiza su objetivo cada tanto, con error
    if (Math.random() < 0.08) g.cpuAim = b.vx > 0 ? b.y + g.rnd(-30, 30) : H / 2;
    const cy = g.cpu + PH / 2, sp = 240 + g.ai * 8;
    g.cpu += g.clamp(g.cpuAim - cy, -sp * dt, sp * dt);
    g.cpu = g.clamp(g.cpu, 0, H - PH);
    if (g.wait > 0) { g.wait -= dt; return; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < 7 || b.y > H - 7) { b.vy *= -1; b.y = g.clamp(b.y, 7, H - 7); g.sfx('click'); }
    const pegar = (py, side) => {
      const rel = (b.y - (py + PH / 2)) / (PH / 2);
      const sp2 = Math.min(Math.hypot(b.vx, b.vy) * 1.06, 820);
      const a = rel * 0.9;
      b.vx = Math.cos(a) * sp2 * side; b.vy = Math.sin(a) * sp2; g.sfx('jump'); g.burst(b.x, b.y, '#7fd4ff', 6);
    };
    if (b.vx < 0 && b.x - 7 < 24 + PW && b.x > 18 && b.y > g.pl - 7 && b.y < g.pl + PH + 7) { b.x = 24 + PW + 7; pegar(g.pl, 1); }
    if (b.vx > 0 && b.x + 7 > W - 24 - PW && b.x < W - 18 && b.y > g.cpu - 7 && b.y < g.cpu + PH + 7) { b.x = W - 24 - PW - 7; pegar(g.cpu, -1); }
    if (b.x < -20) { g.ai++; g.sfx('bad'); g.shake(6); saque(g, -1); }
    if (b.x > W + 20) { g.me++; g.score = g.me; g.sfx('coin'); saque(g, 1); }
    if (g.me >= META) return g.win(`${g.me} a ${g.ai}`);
    if (g.ai >= META) return g.over(`${g.me} a ${g.ai}`);
  },
  draw(g) {
    g.clear();
    for (let y = 10; y < H; y += 26) g.box(W / 2 - 2, y, 4, 14, '#1c3346');
    g.text(g.me, W / 2 - 60, 50, 48, '#2f5470'); g.text(g.ai, W / 2 + 60, 50, 48, '#2f5470');
    g.rrect(24, g.pl, PW, PH, 4, '#7fd4ff');
    g.rrect(W - 24 - PW, g.cpu, PW, PH, 4, '#ff7f9f');
    g.circle(g.ball.x, g.ball.y, 7, '#fff');
  },
});
