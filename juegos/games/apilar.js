// Apilar: el bloque se corta según la superposición; 4 perfectos seguidos agrandan el bloque.
const W = 400, H = 600, BH = 26;

Kit.game({
  w: W, h: H, bg: '#101428',
  controls: 'Clic, Espacio o toque para soltar el bloque',
  pad: [' '],
  scoreLabel: 'Altura',
  init(g) {
    g.stack = [{ x: 100, w: 200 }]; g.cur = { x: 0, w: 200, dir: 1 }; g.cam = 0; g.perf = 0; g.falling = [];
  },
  update(g, dt) {
    const c = g.cur, sp = 180 + g.stack.length * 6;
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
      g.perf++; nb = { x: top.x, w: top.w }; g.sfx('coin'); g.float('¡Perfecto!', top.x + top.w / 2, yTop + g.cam - 10, '#ffd84a');
      if (g.perf >= 4) { nb.w = Math.min(240, nb.w + 16); nb.x = Math.max(0, nb.x - 8); }
    } else {
      g.perf = 0; nb = { x: l, w: r - l }; g.sfx('click');
      const cutX = c.x < top.x ? c.x : r, cutW = c.w - nb.w;
      g.falling.push({ x: cutX, w: cutW, y: yTop, vy: 0, i: g.stack.length });
    }
    g.stack.push(nb); g.score = g.stack.length - 1;
    g.cur = { x: g.stack.length % 2 ? -nb.w : W, w: nb.w, dir: g.stack.length % 2 ? 1 : -1 };
  },
  draw(g, k) {
    const hue = i => `hsl(${(i * 9 + 200) % 360},70%,60%)`;
    const grd = k.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, `hsl(${(g.stack.length * 9 + 220) % 360},40%,18%)`); grd.addColorStop(1, '#0b0e1c');
    k.fillStyle = grd; k.fillRect(0, 0, W, H);
    g.stack.forEach((b, i) => {
      const y = H - (i + 1) * BH + g.cam;
      if (y > H || y < -BH) return;
      g.box(b.x, y, b.w, BH - 2, hue(i)); g.box(b.x, y, b.w, 4, 'rgba(255,255,255,.25)');
    });
    for (const f of g.falling) g.box(f.x, f.y + g.cam, f.w, BH - 2, hue(f.i));
    if (g.playing) { const y = H - (g.stack.length + 1) * BH + g.cam; g.box(g.cur.x, y, g.cur.w, BH - 2, hue(g.stack.length)); }
    g.text(g.score, W / 2, 60, 48, 'rgba(255,255,255,.85)');
  },
});
