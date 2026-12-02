// Células (Phaser, pixel art): mundo grande con cámara que se aleja cuando crecés; masa = área.
// La IA huye de las más grandes y persigue a las más chicas.
// Rejugable: virus fijos (si sos grande y los tocás, perdés un tercio de tu masa; chico, te esconden)
// y rayos que dan velocidad por 3 s.
const W = 640, H = 480, WORLD = 2400, META = 220, VR = 26;
const NOMBRES = ['Bicho', 'Ameba', 'Coco', 'Neón', 'Blob', 'Pixel', 'Lupa', 'Tito', 'Gota', 'Zeta', 'Mora', 'Kiwi'];
const COLORES = ['R', 'O', 'Y', 'P', 'm', 't', 'c', 'L', 'M', 'N'];

function celula(g, r, nombre) {
  return { x: g.rnd(50, WORLD - 50), y: g.rnd(50, WORLD - 50), r, c: g.pick(COLORES), name: nombre, tx: 0, ty: 0, think: 0, turbo: 0 };
}
const lejos = (g, o, d) => Math.hypot(o.x - g.me.x, o.y - g.me.y) > d;

Kit.game({
  w: W, h: H, px: 2, bg: 'C',
  controls: 'Mové el mouse: tu célula lo sigue · comé lo más chico · los virus te achican si sos grande · los rayos dan velocidad',
  scoreLabel: 'Masa',
  medallas: [40, 120, 300],
  init(g) {
    g.me = Object.assign(celula(g, 18, 'Vos'), { x: WORLD / 2, y: WORLD / 2, c: 'B' });
    g.food = Array.from({ length: 350 }, () => ({ x: g.rnd(0, WORLD), y: g.rnd(0, WORLD), c: g.pick(COLORES) }));
    g.bots = NOMBRES.map(n => celula(g, g.rnd(10, 50), n));
    g.virus = []; while (g.virus.length < 12) { const v = { x: g.rnd(80, WORLD - 80), y: g.rnd(80, WORLD - 80) }; if (lejos(g, v, 200)) g.virus.push(v); }
    g.rayos = Array.from({ length: 6 }, () => ({ x: g.rnd(50, WORLD - 50), y: g.rnd(50, WORLD - 50) }));
  },
  update(g, dt) {
    const me = g.me, z = g.clamp(1.3 - me.r / 250, 0.45, 1.2);
    const tx = me.x + (g.mouse.x - W / 2) / z, ty = me.y + (g.mouse.y - H / 2) / z;
    const mover = (c, tx, ty) => {
      c.turbo = Math.max(0, c.turbo - dt);
      const sp = 260 * Math.pow(18 / c.r, 0.45) * (c.turbo > 0 ? 1.8 : 1), dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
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
    for (const c of todas) for (const f of g.food) if (!f.e && Math.abs(f.x - c.x) < c.r && Math.hypot(f.x - c.x, f.y - c.y) < c.r) { f.e = true; crecer(c, 9); if (c === me) g.tone(900, 0.03, 'sine', 0.02); }
    g.food.forEach(f => { if (f.e) { f.e = false; f.x = g.rnd(0, WORLD); f.y = g.rnd(0, WORLD); } });
    for (const v of g.virus) for (const c of todas) {
      if (c.r > VR * 1.3 && Math.hypot(v.x - c.x, v.y - c.y) < c.r - VR * 0.3) {
        c.r *= 0.82; if (c === me) { g.sfx('hit'); g.shake(8); g.float('¡virus!', W / 2, H / 2 - me.r * z - 10, 'G'); }
        g.burst((v.x - me.x) * z + W / 2, (v.y - me.y) * z + H / 2, 'G', 16);
        do { v.x = g.rnd(80, WORLD - 80); v.y = g.rnd(80, WORLD - 80); } while (!lejos(g, v, 250));
      }
    }
    for (const r of g.rayos) for (const c of todas) if (Math.hypot(r.x - c.x, r.y - c.y) < c.r) { c.turbo = 3; if (c === me) { g.sfx('power'); g.float('¡velocidad!', W / 2, H / 2 - me.r * z - 10, 'Y'); } r.x = g.rnd(50, WORLD - 50); r.y = g.rnd(50, WORLD - 50); }
    for (const a of todas) for (const b of todas) {
      if (a === b || a.dead || b.dead || a.r < b.r * 1.1) continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) < a.r - b.r * 0.4) {
        b.dead = true; crecer(a, b.r * b.r);
        if (a === me) { g.sfx('coin'); g.float('+' + Math.round(b.r), W / 2, H / 2 - me.r * z, 'B'); }
        if (b === me) { g.sfx('lose'); return g.over(`Te comió ${a.name}`); }
      }
    }
    g.bots = g.bots.map(b => { if (!b.dead) return b; let n; do n = celula(g, g.rnd(10, Math.max(14, me.r * 0.9)), b.name); while (!lejos(g, n, 450)); return n; });
    g.score = Math.round(me.r * me.r / 100);
    if (me.r >= META) return g.win('Sos la célula más grande del plato');
    g.hud(`Puesto ${[...todas].sort((a, b) => b.r - a.r).indexOf(me) + 1} de ${todas.length}${me.turbo > 0 ? ' · Turbo' : ''}`);
  },
  draw(g) {
    g.clear('C');
    const me = g.me, z = g.clamp(1.3 - me.r / 250, 0.45, 1.2);
    const sx = x => (x - me.x) * z + W / 2, sy = y => (y - me.y) * z + H / 2, vis = (x, y, r) => sx(x) > -r * z && sx(x) < W + r * z && sy(y) > -r * z && sy(y) < H + r * z;
    for (let x = Math.ceil((me.x - W / 2 / z) / 50) * 50; x < me.x + W / 2 / z; x += 50) g.rect(sx(x), 0, 1, H, '4', 0.5);
    for (let y = Math.ceil((me.y - H / 2 / z) / 50) * 50; y < me.y + H / 2 / z; y += 50) g.rect(0, sy(y), W, 1, '4', 0.5);
    g.rect(sx(0) - 4, sy(0) - 4, WORLD * z + 8, 4, '3'); g.rect(sx(0) - 4, sy(WORLD), WORLD * z + 8, 4, '3');
    g.rect(sx(0) - 4, sy(0), 4, WORLD * z, '3'); g.rect(sx(WORLD), sy(0), 4, WORLD * z, '3');
    for (const f of g.food) if (vis(f.x, f.y, 6)) g.rect(sx(f.x) - 4 * z, sy(f.y) - 4 * z, 8 * z, 8 * z, f.c);
    for (const r of g.rayos) if (vis(r.x, r.y, 20)) g.spr('rayo', sx(r.x), sy(r.y), { s: 3 * z });
    const orden = [...g.bots, me].sort((a, b) => a.r - b.r);
    for (const c of orden) {
      if (!vis(c.x, c.y, c.r)) continue;
      g.circ(sx(c.x), sy(c.y), c.r * z + 3, '0'); g.circ(sx(c.x), sy(c.y), c.r * z, c.c);
      g.circ(sx(c.x) - c.r * z * 0.35, sy(c.y) - c.r * z * 0.35, c.r * z * 0.25, '5', 0.35);
      const esc = Math.max(1, Math.round(c.r * z / 10));
      g.spr('cara', sx(c.x), sy(c.y) - c.r * z * 0.15, { s: esc, f: Math.floor(g.t * 0.7 + c.r) % 9 === 0 ? 1 : 0 });
      if (c.r * z > 20) g.txt(c.name, sx(c.x), sy(c.y) + c.r * z * 0.45, { s: Math.max(1, Math.round(c.r * z / 30)), c: '5' });
      if (c.turbo > 0) g.circ(sx(c.x), sy(c.y), c.r * z + 6, 'Y', 0.3);
    }
    for (const v of g.virus) if (vis(v.x, v.y, VR)) g.spr('virus', sx(v.x), sy(v.y), { s: 3 * z, r: g.t * 0.5 });
    g.rect(W - 172, 8, 164, 14, '0'); g.rect(W - 170, 10, 160 * Math.min(1, me.r / META), 10, 'B');
    g.txt('META', W - 196, 15, { c: '2', sombra: false });
  },
});
