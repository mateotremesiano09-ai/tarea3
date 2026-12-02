// Pong (Phaser, pixel art) contra CPU: la CPU tiene velocidad limitada y lee la pelota con retraso.
// Rejugable: después de cada punto aparece un bloque que sube y baja en el medio de la cancha (hasta 3),
// así cada partida tiene ángulos y rebotes distintos.
const W = 640, H = 400, PW = 10, PH = 70, META = 7, BR = 7;

function saque(g, dir) { g.ball = { x: W / 2, y: H / 2, vx: 280 * dir, vy: g.rnd(-160, 160) }; g.wait = 0.8; g.estela = []; }
function nuevoBloque(g) {
  if (g.bloques.length >= 3) return;
  g.bloques.push({ x: g.rnd(220, W - 236), y: g.rnd(40, H - 88), w: 16, h: 48, v: g.pick([-1, 1]) * g.rnd(40, 90) });
}

Kit.game({
  w: W, h: H, bg: '1',
  controls: '↑ ↓ / W S o el mouse para mover tu paleta (izquierda) · cuidado con los bloques del medio',
  pad: ['ArrowUp', 'ArrowDown'],
  medallas: [3, 5, 7],
  scoreLabel: 'Goles',
  init(g) { g.pl = H / 2 - PH / 2; g.cpu = H / 2 - PH / 2; g.me = 0; g.ai = 0; g.cpuAim = H / 2; g.bloques = []; saque(g, Math.random() < 0.5 ? 1 : -1); },
  update(g, dt) {
    if (g.down('ArrowUp', 'w')) g.pl -= 420 * dt, g.kb = true;
    if (g.down('ArrowDown', 's')) g.pl += 420 * dt, g.kb = true;
    if (!g.kb && g.mouse.y) g.pl = g.lerp(g.pl, g.mouse.y - PH / 2, 0.35);
    g.pl = g.clamp(g.pl, 0, H - PH);
    const b = g.ball;
    if (Math.random() < 0.08) g.cpuAim = b.vx > 0 ? b.y + g.rnd(-30, 30) : H / 2;
    const cy = g.cpu + PH / 2, sp = 240 + g.ai * 8;
    g.cpu = g.clamp(g.cpu + g.clamp(g.cpuAim - cy, -sp * dt, sp * dt), 0, H - PH);
    for (const k of g.bloques) { k.y += k.v * dt; if (k.y < 20 || k.y > H - 20 - k.h) k.v *= -1; }
    if (g.wait > 0) { g.wait -= dt; return; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    g.estela.push([b.x, b.y]); if (g.estela.length > 8) g.estela.shift();
    if (b.y < BR || b.y > H - BR) { b.vy *= -1; b.y = g.clamp(b.y, BR, H - BR); g.sfx('click'); }
    for (const k of g.bloques) { // círculo contra rectángulo: rebota por el lado de menor penetración
      if (b.x + BR < k.x || b.x - BR > k.x + k.w || b.y + BR < k.y || b.y - BR > k.y + k.h) continue;
      const ox = Math.min(b.x + BR - k.x, k.x + k.w - b.x + BR), oy = Math.min(b.y + BR - k.y, k.y + k.h - b.y + BR);
      if (ox < oy) { b.vx = b.x < k.x + k.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx); b.x += Math.sign(b.vx) * ox; }
      else { b.vy = b.y < k.y + k.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy); b.y += Math.sign(b.vy) * oy; }
      g.sfx('hit'); g.burst(b.x, b.y, 'P', 6);
    }
    const pegar = (py, side) => {
      const rel = (b.y - (py + PH / 2)) / (PH / 2), sp2 = Math.min(Math.hypot(b.vx, b.vy) * 1.06, 820), a = rel * 0.9;
      b.vx = Math.cos(a) * sp2 * side; b.vy = Math.sin(a) * sp2; g.sfx('jump'); g.burst(b.x, b.y, side > 0 ? 'c' : 'O', 6);
    };
    if (b.vx < 0 && b.x - BR < 24 + PW && b.x > 18 && b.y > g.pl - BR && b.y < g.pl + PH + BR) { b.x = 24 + PW + BR; pegar(g.pl, 1); }
    if (b.vx > 0 && b.x + BR > W - 24 - PW && b.x < W - 18 && b.y > g.cpu - BR && b.y < g.cpu + PH + BR) { b.x = W - 24 - PW - BR; pegar(g.cpu, -1); }
    if (b.x < -20) { g.ai++; g.sfx('bad'); g.shake(6); nuevoBloque(g); saque(g, -1); }
    if (b.x > W + 20) { g.me++; g.score = g.me; g.sfx('coin'); nuevoBloque(g); saque(g, 1); }
    if (g.me >= META) return g.win(`${g.me} a ${g.ai}`);
    if (g.ai >= META) return g.over(`${g.me} a ${g.ai}`);
  },
  draw(g) {
    g.mosaico('cancha');
    for (let y = 8; y < H; y += 24) g.rect(W / 2 - 2, y, 4, 12, '2');
    g.txt(g.me, W / 2 - 60, 44, { s: 6, c: '2', sombra: false }); g.txt(g.ai, W / 2 + 60, 44, { s: 6, c: '2', sombra: false });
    for (const k of g.bloques) g.spr('bloque', k.x, k.y, { ox: 0, oy: 0 });
    g.spr('paletaA', 24, g.pl, { ox: 0, oy: 0 }); g.spr('paletaB', W - 24 - PW, g.cpu, { ox: 0, oy: 0 });
    g.estela.forEach(([x, y], i) => g.rect(x - 3, y - 3, 6, 6, '4', i / g.estela.length * 0.4));
    g.spr('pelota', g.ball.x, g.ball.y);
    if (g.wait > 0) g.txt('¡Listos!', W / 2, H / 2 + 40, { c: 'Y' });
  },
});
