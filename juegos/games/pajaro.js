// Pájaro Saltarín (Phaser, pixel art): gravedad + impulso, tubos con hueco al azar que se achica con el puntaje.
// Rejugable: monedas en los huecos (bonus), tubos que se mueven desde los 15 puntos
// y el cielo que pasa de día a atardecer y a noche según cuánto avances.
const W = 400, H = 600, GROUND = 552, PW = 24; // PW = medio ancho del tubo
const CIELOS = [['c', 'C'], ['o', 'O', 'M'], ['1', 'p', 'b']];

Kit.game({
  w: W, h: H, px: 3, bg: 'c',
  controls: 'Espacio, ↑ o clic para aletear · juntá monedas en los huecos',
  pad: [' '],
  medallas: [10, 25, 50],
  init(g) {
    g.b = { x: 110, y: H / 2, vy: 0 }; g.listo = false; // espera el primer aleteo
    g.pipes = []; g.coins = []; g.next = 0.6; g.dist = 0; g.monedas = 0;
    g.clouds = Array.from({ length: 4 }, () => ({ x: g.rnd(0, W), y: g.rnd(30, 260), v: g.rnd(0.15, 0.35) }));
  },
  update(g, dt) {
    const b = g.b;
    if (g.hit(' ', 'ArrowUp', 'w') || g.mouse.click) { b.vy = -330; g.sfx('jump'); g.listo = true; }
    if (!g.listo) { b.y = H / 2 + Math.sin(g.t * 4) * 8; return; }
    b.vy += 1100 * dt; b.y += b.vy * dt;
    const sp = 150 + Math.min(g.score, 40) * 2;
    g.dist += sp * dt;
    for (const c of g.clouds) { c.x -= sp * c.v * dt; if (c.x < -70) { c.x = W + 20; c.y = g.rnd(30, 260); } }
    if ((g.next -= dt) <= 0) {
      const gap = Math.max(120, 165 - g.score * 1.5), top = g.rnd(70, GROUND - gap - 70);
      const mueve = g.score >= 15 && Math.random() < 0.5;
      g.pipes.push({ x: W + 30, top, base: top, gap, passed: false, mueve, fase: g.rnd(0, 6) });
      if (Math.random() < 0.6) g.coins.push({ x: W + 30, dy: gap / 2 + g.rnd(-gap * 0.25, gap * 0.25), pipe: g.pipes[g.pipes.length - 1] });
      g.next = 1.45;
    }
    for (const p of g.pipes) {
      p.x -= sp * dt;
      if (p.mueve) p.top = g.clamp(p.base + Math.sin(g.t * 1.6 + p.fase) * 50, 50, GROUND - p.gap - 50);
      if (!p.passed && p.x + PW < b.x) { p.passed = true; g.add(1); g.sfx('click'); }
      const inX = b.x + 14 > p.x - PW && b.x - 14 < p.x + PW;
      if (inX && (b.y - 11 < p.top || b.y + 11 > p.top + p.gap)) return die(g);
    }
    for (const c of g.coins) {
      c.x = c.pipe.x; const cy = c.pipe.top + c.dy;
      if (!c.got && Math.abs(c.x - b.x) < 20 && Math.abs(cy - b.y) < 20) { c.got = true; g.add(2); g.monedas++; g.sfx('coin'); g.float('+2', c.x, cy - 16, 'Y'); }
    }
    g.coins = g.coins.filter(c => !c.got && c.x > -40);
    g.pipes = g.pipes.filter(p => p.x > -60);
    if (b.y + 12 > GROUND) return die(g);
    if (b.y < -20) b.y = -20, b.vy = 0;
    g.hud(`Monedas ${g.monedas}`);
  },
  draw(g) {
    const fase = g.score < 15 ? 0 : g.score < 30 ? 1 : 2;
    g.sky(...CIELOS[fase]);
    if (fase === 2) for (let i = 0; i < 40; i++) g.rect((i * 97) % W, (i * 61) % 300, 3, 3, '5', 0.6);
    for (const c of g.clouds) g.spr('nube', c.x, c.y, { a: fase === 2 ? 0.25 : 0.85 });
    g.mosaico('ciudad', 0, GROUND - 36, W, 36, { dx: g.dist * 0.1, t: fase === 2 ? '1' : null, a: 0.9 });
    for (const p of g.pipes) {
      g.mosaico('tubo', p.x - PW, 0, PW * 2, p.top - 18);
      g.spr('tapa', p.x, p.top - 9);
      g.mosaico('tubo', p.x - PW, p.top + p.gap + 18, PW * 2, GROUND - p.top - p.gap - 18);
      g.spr('tapa', p.x, p.top + p.gap + 9);
    }
    for (const c of g.coins) g.spr('moneda', c.x, c.pipe.top + c.dy, { f: Math.floor(g.t * 8) % 4 });
    g.mosaico('piso', 0, GROUND, W, H - GROUND, { dx: g.dist / 3 });
    const b = g.b;
    g.spr('pajaro', b.x, b.y, { r: g.clamp(b.vy / 600, -0.5, 1.2), f: g.listo ? Math.floor(g.t * 12) % 3 : 1 });
    if (g.score) g.txt(g.score, W / 2, 60, { s: 5 });
    if (!g.listo) g.txt('Tocá para empezar', W / 2, H / 2 + 80, { s: 2 });
  },
});

function die(g) { g.sfx('hit'); g.shake(10); g.burst(g.b.x, g.b.y, 'R', 20); g.over(`Pasaste ${g.score} puntos con ${g.monedas} monedas`); }
