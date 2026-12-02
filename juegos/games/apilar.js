// Apilar (Phaser, pixel art): el bloque se corta según la superposición; 4 perfectos seguidos lo agrandan.
// Rejugable: la torre atraviesa zonas (suelo, nubes, atardecer, espacio) que se ven distinto y van más rápido,
// y aparecen bloques dorados que valen triple si los clavás perfecto.
const W = 400, H = 600, BH = 26;
const ZONAS = [['B', 'C'], ['c', 'C', '5'], ['o', 'M', 'p'], ['0', '1', 'p']];
const zona = n => Math.min(3, Math.floor(n / 15));
const color = i => `hsl(${(i * 9 + 200) % 360},65%,58%)`;

Kit.game({
  w: W, h: H, px: 2, bg: 'B',
  controls: 'Clic, Espacio o toque para soltar el bloque · los dorados valen triple si son perfectos',
  pad: [' '],
  scoreLabel: 'Altura',
  medallas: [15, 30, 50],
  init(g) {
    g.stack = [{ x: 100, w: 200 }]; g.cur = { x: 0, w: 200, dir: 1, oro: false }; g.cam = 0; g.perf = 0; g.falling = []; g.bonus = 0;
    g.nubes = Array.from({ length: 6 }, (_, i) => ({ x: g.rnd(0, W), y: -i * 140 - 200 }));
  },
  update(g, dt) {
    const c = g.cur, sp = (180 + g.stack.length * 6) * (1 + zona(g.stack.length) * 0.1);
    c.x += c.dir * sp * dt;
    if (c.x < -c.w * 0.5) { c.x = -c.w * 0.5; c.dir = 1; }
    if (c.x > W - c.w * 0.5) { c.x = W - c.w * 0.5; c.dir = -1; }
    for (const f of g.falling) { f.vy += 900 * dt; f.y += f.vy * dt; }
    g.falling = g.falling.filter(f => f.y < H + 400);
    g.cam = g.lerp(g.cam, Math.max(0, g.stack.length - 12) * BH, 0.1);
    if (!(g.hit(' ') || g.mouse.click)) return;
    const top = g.stack[g.stack.length - 1];
    const l = Math.max(c.x, top.x), r = Math.min(c.x + c.w, top.x + top.w);
    const yTop = H - (g.stack.length + 1) * BH;
    if (r - l <= 0) { g.falling.push({ x: c.x, w: c.w, y: yTop, vy: 0, i: g.stack.length }); g.sfx('lose'); return g.over(`Torre de ${g.stack.length - 1} bloques`); }
    let nb;
    if (Math.abs(c.x - top.x) < 5) {
      g.perf++; nb = { x: top.x, w: top.w }; g.sfx('coin');
      if (c.oro) { g.bonus += 2; g.float('¡Dorado! +3', top.x + top.w / 2, yTop + g.cam - 10, 'Y'); g.sfx('power'); }
      else g.float('¡Perfecto!', top.x + top.w / 2, yTop + g.cam - 10, 'Y');
      if (g.perf >= 4) { nb.w = Math.min(240, nb.w + 16); nb.x = Math.max(0, nb.x - 8); }
    } else {
      g.perf = 0; nb = { x: l, w: r - l }; g.sfx('click');
      const cutX = c.x < top.x ? c.x : r, cutW = c.w - nb.w;
      g.falling.push({ x: cutX, w: cutW, y: yTop, vy: 0, i: g.stack.length });
    }
    nb.oro = c.oro;
    g.stack.push(nb); g.score = g.stack.length - 1 + g.bonus;
    if (zona(g.stack.length) > zona(g.stack.length - 1)) { g.float(['', 'Zona: nubes', 'Zona: atardecer', 'Zona: espacio'][zona(g.stack.length)], W / 2, 120, 'C'); g.sfx('win'); }
    g.cur = { x: g.stack.length % 2 ? -nb.w : W, w: nb.w, dir: g.stack.length % 2 ? 1 : -1, oro: Math.random() < 0.12 };
  },
  draw(g) {
    const z = zona(g.stack.length);
    g.sky(...ZONAS[z]);
    if (z === 3) for (let i = 0; i < 50; i++) g.rect((i * 97) % W, (i * 53 + g.cam * 0.2) % H, 2, 2, '5', 0.7);
    if (z === 1) for (const n of g.nubes) g.spr('nube', (n.x + g.t * 12) % (W + 80) - 40, ((n.y + g.cam * 0.6) % (H + 100) + H + 100) % (H + 100) - 50, { a: 0.8 });
    if (z >= 2) g.spr('planeta', 320, 110, { s: 3 });
    const sueloY = H - BH + g.cam;
    if (sueloY < H + 40) { g.rect(0, sueloY + BH, W, H, 'g'); g.rect(0, sueloY + BH, W, 6, 'G'); }
    g.stack.forEach((b, i) => {
      const y = H - (i + 1) * BH + g.cam;
      if (y > H || y < -BH) return;
      g.mosaico('bloque', b.x, y, b.w, BH, { t: b.oro ? 'Y' : color(i) });
    });
    for (const f of g.falling) g.mosaico('bloque', f.x, f.y + g.cam, f.w, BH, { t: color(f.i) });
    if (g.playing) {
      const y = H - (g.stack.length + 1) * BH + g.cam, c = g.cur;
      g.mosaico('bloque', c.x, y, c.w, BH, { t: c.oro ? 'Y' : color(g.stack.length) });
      if (c.oro) g.rect(c.x, y - 4, c.w, 2, 'Y', 0.5 + Math.sin(g.t * 10) * 0.4);
    }
    g.txt(g.score, W / 2, 60, { s: 6 });
  },
});
