// Puente (Phaser, pixel art): estados (crecer → caer → caminar → avanzar). Acertar el centro rojo da bonus.
// Rejugable: racha de perfectos multiplica los puntos, pilares que se encogen con la dificultad,
// monedas flotando sobre el hueco (el palo tiene que pasar por debajo) y ciclo de cielo atardecer → noche.
const W = 480, H = 600, GY = 400;
const CIELOS = [['o', 'O', 'Y'], ['M', 'm', 'O'], ['1', 'p', 'M'], ['0', '1', 'b']];

function pilar(g, x) { const min = Math.max(14, 28 - g.score / 3), max = Math.max(36, 90 - g.score * 1.5); return { x, w: g.ri(min, max) }; }
function moneda(g) {
  const cur = g.pils[0], nxt = g.pils[1], a = cur.x + cur.w + 10, b = nxt.x - 10;
  g.coin = b - a > 30 && Math.random() < 0.5 ? { x: g.rnd(a, b), y: GY - 12 } : null;
}

Kit.game({
  w: W, h: H, px: 3, bg: 'o', medallas: [15, 35, 60],
  controls: 'Mantené apretado (clic, Espacio o toque) para estirar el palo y soltá · centro rojo = perfecto',
  pad: [' '],
  init(g) {
    g.pils = [{ x: 0, w: 90 }]; g.pils.push(pilar(g, 90 + g.ri(60, 200)));
    g.hero = { x: 70 }; g.stick = 0; g.rot = 0; g.st = 'idle'; g.fallY = 0; g.racha = 0; g.paso = 0; g.scroll = 0;
    moneda(g);
  },
  update(g, dt) {
    const cur = g.pils[0], nxt = g.pils[1], tip = cur.x + cur.w;
    const press = g.down(' ') || g.mouse.down;
    if (g.st === 'idle' && press) g.st = 'grow';
    if (g.st === 'grow') { g.stick = Math.min(H, g.stick + (320 + g.score * 4) * dt); if (Math.random() < 0.2) g.tone(300 + g.stick, 0.03, 'square', 0.015); if (!press) g.st = 'fall'; }
    if (g.st === 'fall') {
      g.rot = Math.min(Math.PI / 2, g.rot + 5 * dt);
      if (g.rot >= Math.PI / 2) {
        const end = tip + g.stick;
        g.ok = end >= nxt.x && end <= nxt.x + nxt.w;
        g.perfect = g.ok && Math.abs(end - (nxt.x + nxt.w / 2)) < 4;
        g.st = 'walk'; g.sfx('click');
      }
    }
    if (g.st === 'walk') {
      const dest = g.ok ? nxt.x + nxt.w - 14 : tip + g.stick + 10;
      g.hero.x = Math.min(dest, g.hero.x + 260 * dt); g.paso += dt;
      if (g.coin && Math.abs(g.hero.x - g.coin.x) < 8) { g.add(1); g.sfx('coin'); g.float('+1', g.coin.x, g.coin.y - 10, 'Y'); g.coin = null; }
      if (g.hero.x >= dest) {
        if (!g.ok) { g.st = 'drop'; g.sfx('lose'); g.shake(6); }
        else {
          g.racha = g.perfect ? g.racha + 1 : 0;
          const pts = 1 + (g.perfect ? g.racha : 0); g.add(pts); g.sfx(g.perfect ? 'power' : 'coin');
          if (g.perfect) { g.float(`¡Perfecto! +${pts}`, nxt.x + nxt.w / 2, GY - 80, 'R'); g.burst(nxt.x + nxt.w / 2, GY, 'Y', 12); }
          g.st = 'shift'; g.target = nxt.x - 20;
        }
      }
    }
    if (g.st === 'drop') { g.fallY += 700 * dt; g.rot = Math.min(Math.PI, g.rot + 4 * dt); if (g.fallY > 260) return g.over(`Cruzaste ${g.score} pilares`); }
    if (g.st === 'shift') {
      const d = Math.min(g.target, 600 * dt); g.target -= d; g.scroll += d;
      for (const p of g.pils) p.x -= d; g.hero.x -= d;
      if (g.target <= 0) {
        g.pils.shift(); const last = g.pils[0];
        g.pils.push(pilar(g, last.x + last.w + g.ri(40, 230 - Math.min(80, g.score * 3))));
        g.stick = 0; g.rot = 0; g.st = 'idle'; moneda(g);
      }
    }
    g.hud(g.racha > 1 ? `Racha perfecta ×${g.racha}` : '');
  },
  draw(g) {
    const cielo = CIELOS[Math.min(3, Math.floor(g.score / 12))];
    g.sky(cielo[0], cielo[1]);
    g.circ(360, 160, 40, cielo[2], 0.5);
    if (g.score >= 36) for (let i = 0; i < 25; i++) g.rect((i * 97) % W, (i * 53) % 300, 2, 2, '5', 0.7);
    g.mosaico('montanas', 0, GY - 16 * 3, W, 16 * 3, { s: 3, dx: g.scroll * 0.2, a: 0.6 });
    for (const p of g.pils) {
      g.mosaico('piedra', p.x, GY, p.w, H - GY, { s: 2 });
      g.rect(p.x, GY, p.w, 3, '4');
      g.rect(p.x + p.w / 2 - 2, GY, 4, 3, 'R');
    }
    const cur = g.pils[0], tip = cur.x + cur.w;
    if (g.stick > 0) g.spr('palo', tip, GY, { ox: 0.5, oy: 1, sx: 4, sy: g.stick / 3, r: g.rot });
    if (g.coin) g.spr('moneda', g.coin.x, g.coin.y + Math.sin(g.t * 4) * 3, { f: Math.floor(g.t * 8) % 4, s: 2 });
    const hy = GY + (g.st === 'drop' ? g.fallY : 0);
    g.spr('ninja', g.hero.x, hy, { oy: 1, s: 3, f: g.st === 'walk' ? Math.floor(g.paso * 10) % 2 : 0, r: g.st === 'drop' ? g.fallY / 60 : 0 });
    g.txt(g.score, W / 2, 70, { s: 6, c: '0', a: 0.6 });
  },
});
