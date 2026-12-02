// Air Hockey (Phaser, pixel art): colisión círculo-círculo con transferencia de velocidad del mazo; CPU defiende y ataca.
// Rejugable: cada partida pone dos postes al azar en la mesa que desvían el disco.
const W = 400, H = 640, GOAL = 140, PR = 16, MR = 26, POR = 16;

function saque(g, haciaCpu) { g.puck = { x: W / 2, y: haciaCpu ? H / 2 - 60 : H / 2 + 60, vx: 0, vy: 0 }; g.wait = 0.6; }

Kit.game({
  w: W, h: H, px: 4, bg: 'C',
  controls: 'Mové tu mazo (abajo) con el mouse o el dedo. Primero a 7. Los postes cambian en cada partida.',
  medallas: [3, 5, 7], scoreLabel: 'Goles',
  init(g) {
    g.me = { x: W / 2, y: H - 80, vx: 0, vy: 0 }; g.cpu = { x: W / 2, y: 80, vx: 0, vy: 0 };
    g.a = 0; g.b = 0; saque(g, Math.random() < 0.5);
    // un poste en cada mitad, espejados en x para que sea justo
    const px = g.rnd(80, W - 80), py = g.rnd(150, 240);
    g.postes = [{ x: px, y: py }, { x: W - px, y: H - py }];
  },
  update(g, dt) {
    const me = g.me, cpu = g.cpu;
    // mazo del jugador: sigue el mouse con velocidad máxima, limitado a su mitad
    const mx = g.clamp(g.mouse.x || W / 2, MR, W - MR), my = g.clamp(g.mouse.y || H - 80, H / 2 + MR, H - MR);
    const mov = (m, tx, ty, max) => {
      let dx = tx - m.x, dy = ty - m.y; const d = Math.hypot(dx, dy), lim = max * dt;
      if (d > lim) { dx = dx / d * lim; dy = dy / d * lim; }
      m.vx = dx / dt; m.vy = dy / dt; m.x += dx; m.y += dy;
    };
    mov(me, mx, my, 1400);
    // CPU: si el disco está en su mitad lo ataca, si no vuelve a defender
    const p = g.puck, lvl = 450 + g.b * 25;
    if (p.y < H / 2) mov(cpu, p.x + g.rnd(-6, 6), Math.max(MR, Math.min(H / 2 - MR, p.y - (p.vy < 0 ? 30 : 10))), lvl);
    else mov(cpu, g.lerp(W / 2, p.x, 0.5), 90, lvl * 0.7);
    if (g.wait > 0) { g.wait -= dt; return; }
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      p.x += p.vx * dt / steps; p.y += p.vy * dt / steps;
      if (p.x < PR) { p.x = PR; p.vx = Math.abs(p.vx) * 0.9; g.sfx('click'); }
      if (p.x > W - PR) { p.x = W - PR; p.vx = -Math.abs(p.vx) * 0.9; g.sfx('click'); }
      const inGoal = Math.abs(p.x - W / 2) < GOAL / 2;
      if (p.y < PR && !inGoal) { p.y = PR; p.vy = Math.abs(p.vy) * 0.9; g.sfx('click'); }
      if (p.y > H - PR && !inGoal) { p.y = H - PR; p.vy = -Math.abs(p.vy) * 0.9; g.sfx('click'); }
      for (const po of g.postes) {
        const dx = p.x - po.x, dy = p.y - po.y, d = Math.hypot(dx, dy);
        if (d < PR + POR && d > 0) { const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; p.x = po.x + nx * (PR + POR); p.y = po.y + ny * (PR + POR); if (vn < 0) { p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny; g.sfx('click'); } }
      }
      for (const m of [me, cpu]) {
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
        if (d < PR + MR && d > 0) {
          const nx = dx / d, ny = dy / d;
          p.x = m.x + nx * (PR + MR); p.y = m.y + ny * (PR + MR);
          const rvx = p.vx - m.vx, rvy = p.vy - m.vy, vn = rvx * nx + rvy * ny;
          if (vn < 0) { p.vx -= 1.9 * vn * nx; p.vy -= 1.9 * vn * ny; g.sfx('hit'); }
          const sp = Math.hypot(p.vx, p.vy); if (sp > 1100) { p.vx *= 1100 / sp; p.vy *= 1100 / sp; }
        }
      }
    }
    p.vx *= 0.995; p.vy *= 0.995;
    // destrabe: si el disco queda casi quieto (p. ej. contra una pared detrás de un mazo), empujoncito al centro
    g.quieto = Math.hypot(p.vx, p.vy) < 25 ? (g.quieto || 0) + dt : 0;
    if (g.quieto > 1.2) { const a = Math.atan2(H / 2 - p.y, W / 2 - p.x); p.vx = Math.cos(a) * 160; p.vy = Math.sin(a) * 160; g.quieto = 0; }
    if (p.y < -PR) { g.a++; g.score = g.a; g.sfx('coin'); g.burst(W / 2, 10, 'R', 30); saque(g, true); }
    if (p.y > H + PR) { g.b++; g.sfx('bad'); g.shake(8); saque(g, false); }
    if (g.a >= 7) return g.win(`${g.a} a ${g.b}`);
    if (g.b >= 7) return g.over(`${g.a} a ${g.b}`);
    g.hud(`Vos ${g.a} - ${g.b} CPU`);
  },
  draw(g) {
    g.clear('C');
    g.rect(0, 0, W, 8, 'c'); g.rect(0, H - 8, W, 8, 'c'); g.rect(0, 0, 8, H, 'c'); g.rect(W - 8, 0, 8, H, 'c');
    g.rect(8, H / 2 - 2, W - 16, 4, 'M');
    for (let a = 0; a < 6.28; a += 0.2) g.rect(W / 2 + Math.cos(a) * 60 - 2, H / 2 + Math.sin(a) * 60 - 2, 4, 4, 'c');
    g.rect(W / 2 - GOAL / 2, 0, GOAL, 8, '0'); g.rect(W / 2 - GOAL / 2, H - 8, GOAL, 8, '0');
    g.txt(g.b, W - 30, H / 2 - 30, { s: 4, c: 'c', sombra: false }); g.txt(g.a, W - 30, H / 2 + 30, { s: 4, c: 'c', sombra: false });
    for (const po of g.postes) g.spr('poste', po.x, po.y);
    g.spr('mazoRojo', g.cpu.x, g.cpu.y); g.spr('mazo', g.me.x, g.me.y);
    g.spr('disco', g.puck.x, g.puck.y);
  },
});
