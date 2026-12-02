// Células: mundo grande con cámara; masa = área. La IA huye de las más grandes y persigue a las más chicas.
const W = 640, H = 480, WORLD = 2400, META = 220;

function celula(g, r, nombre) {
  return { x: g.rnd(50, WORLD - 50), y: g.rnd(50, WORLD - 50), r, vx: 0, vy: 0, c: `hsl(${g.ri(0, 359)},70%,55%)`, name: nombre, tx: 0, ty: 0, think: 0 };
}
const NOMBRES = ['Bicho', 'Ameba', 'Coco', 'Neón', 'Blob', 'Pixel', 'Lupa', 'Tito', 'Gota', 'Zeta', 'Mora', 'Kiwi'];

Kit.game({
  w: W, h: H, bg: '#f3f5fb',
  controls: 'Mové el mouse: tu célula lo sigue. Comé lo que sea más chico que vos.',
  scoreLabel: 'Masa',
  init(g) {
    g.me = Object.assign(celula(g, 18, 'Vos'), { x: WORLD / 2, y: WORLD / 2, c: '#2b7bff' });
    g.food = Array.from({ length: 350 }, () => ({ x: g.rnd(0, WORLD), y: g.rnd(0, WORLD), c: `hsl(${g.ri(0, 359)},80%,60%)` }));
    g.bots = NOMBRES.map(n => celula(g, g.rnd(10, 50), n));
  },
  update(g, dt) {
    const me = g.me;
    const tx = me.x + (g.mouse.x - W / 2), ty = me.y + (g.mouse.y - H / 2);
    const mover = (c, tx, ty) => {
      const sp = 260 * Math.pow(18 / c.r, 0.45), dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
      if (d > 4) { c.x += dx / d * Math.min(sp, d * 3) * dt; c.y += dy / d * Math.min(sp, d * 3) * dt; }
      c.x = g.clamp(c.x, c.r, WORLD - c.r); c.y = g.clamp(c.y, c.r, WORLD - c.r);
    };
    mover(me, tx, ty);
    const todas = [me, ...g.bots];
    for (const b of g.bots) {
      if ((b.think -= dt) <= 0) {
        b.think = g.rnd(0.3, 0.8);
        let amenaza = null, presa = null, dA = 1e9, dP = 1e9;
        for (const o of todas) {
          if (o === b) continue;
          const d = Math.hypot(o.x - b.x, o.y - b.y);
          if (o.r > b.r * 1.1 && d < 260 && d < dA) { dA = d; amenaza = o; }
          if (b.r > o.r * 1.1 && d < 350 && d < dP) { dP = d; presa = o; }
        }
        if (amenaza) { b.tx = b.x + (b.x - amenaza.x) * 3; b.ty = b.y + (b.y - amenaza.y) * 3; }
        else if (presa) { b.tx = presa.x; b.ty = presa.y; }
        else { const f = g.pick(g.food); b.tx = f.x; b.ty = f.y; }
      }
      mover(b, b.tx, b.ty);
    }
    const crecer = (c, area) => (c.r = Math.sqrt(c.r * c.r + area));
    for (const c of todas) for (const f of g.food) if (!f.e && Math.hypot(f.x - c.x, f.y - c.y) < c.r) { f.e = true; crecer(c, 9); if (c === me) g.tone(900, 0.03, 'sine', 0.02); }
    g.food.forEach(f => { if (f.e) { f.e = false; f.x = g.rnd(0, WORLD); f.y = g.rnd(0, WORLD); } });
    for (const a of todas) for (const b of todas) {
      if (a === b || a.dead || b.dead || a.r < b.r * 1.1) continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) < a.r - b.r * 0.4) {
        b.dead = true; crecer(a, b.r * b.r);
        if (a === me) { g.sfx('coin'); g.float('+' + Math.round(b.r), W / 2, H / 2 - me.r, '#2b7bff'); }
        if (b === me) { g.sfx('lose'); return g.over(`Te comió ${a.name}`); }
      }
    }
    // las que mueren renacen lejos del jugador (antes se teletransportaba a las chicas cercanas y no se podían comer)
    g.bots = g.bots.map(b => { if (!b.dead) return b; let n; do n = celula(g, g.rnd(10, Math.max(14, me.r * 0.9)), b.name); while (Math.hypot(n.x - me.x, n.y - me.y) < 450); return n; });
    g.score = Math.round(me.r * me.r / 100);
    if (me.r >= META) return g.win('Sos la célula más grande del plato');
    const rank = [...todas].sort((a, b) => b.r - a.r).indexOf(me) + 1;
    g.hud(`Puesto ${rank} de ${todas.length}`);
  },
  draw(g, k) {
    g.clear();
    const me = g.me, z = g.clamp(1.3 - me.r / 250, 0.45, 1.2);
    k.save(); k.translate(W / 2, H / 2); k.scale(z, z); k.translate(-me.x, -me.y);
    k.strokeStyle = '#dde2ee'; k.lineWidth = 1;
    for (let x = 0; x <= WORLD; x += 50) g.line(x, 0, x, WORLD, '#dde2ee', 1);
    for (let y = 0; y <= WORLD; y += 50) g.line(0, y, WORLD, y, '#dde2ee', 1);
    k.strokeStyle = '#aab'; k.lineWidth = 4; k.strokeRect(0, 0, WORLD, WORLD);
    for (const f of g.food) g.circle(f.x, f.y, 5, f.c);
    for (const c of [...g.bots, me].sort((a, b) => a.r - b.r)) {
      g.circle(c.x, c.y, c.r, c.c); k.strokeStyle = 'rgba(0,0,0,.15)'; k.lineWidth = 3; k.beginPath(); k.arc(c.x, c.y, c.r, 0, 6.28); k.stroke();
      if (c.r > 14) g.text(c.name, c.x, c.y, Math.max(10, c.r * 0.35), '#fff');
    }
    k.restore();
    g.box(W - 170, 10, 160, 10, '#dde2ee'); g.box(W - 170, 10, 160 * Math.min(1, me.r / META), 10, '#2b7bff');
    g.text('Meta', W - 190, 15, 12, '#556');
  },
});
