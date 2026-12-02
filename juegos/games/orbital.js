// Orbital (Phaser, pixel art): tirachinas con gravedad de varios planetas (a = G·m/d²), vista previa corta de la trayectoria.
// Rejugable: misiones generadas al azar con tres tipos de planeta, estrellitas para juntar en el camino
// (bonus de puntos y +1 intento cada 3) y planetas que orbitan a partir de la misión 6.
const W = 720, H = 480, G = 6000, START = { x: 60, y: H / 2 };
const TIPOS = ['rocoso', 'gaseoso', 'helado'];

function nivel(g) {
  g.planets = [];
  const n = Math.min(2 + Math.floor(g.level / 2), 5);
  for (let i = 0; i < n; i++) {
    let p, tries = 0;
    do { const r = g.ri(18, 44); p = { x: g.rnd(180, W - 180), y: g.rnd(60, H - 60), r, m: r * r * 0.9, tipo: g.pick(TIPOS), giro: g.rnd(-0.3, 0.3) }; }
    while (tries++ < 50 && g.planets.some(q => Math.hypot(q.x - p.x, q.y - p.y) < q.r + p.r + 50));
    if (g.level >= 6 && i === 0) { p.orbita = { cx: p.x, cy: p.y, rad: 40, a: 0, v: g.pick([-0.6, 0.6]) }; }
    g.planets.push(p);
  }
  g.target = { x: W - 60, y: g.rnd(80, H - 80), r: 24 };
  g.estrellas = [];
  for (let i = 0, t = 0; i < 3 && t < 200; t++) {
    const e = { x: g.rnd(140, W - 120), y: g.rnd(40, H - 40) };
    if (g.planets.every(p => Math.hypot(p.x - e.x, p.y - e.y) > p.r + 50)) { g.estrellas.push(e); i++; }
  }
  g.tries = Math.max(g.tries || 0, 5); g.probe = null; g.trail = [];
}
function acel(g, x, y) {
  let ax = 0, ay = 0;
  for (const p of g.planets) { const dx = p.x - x, dy = p.y - y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2); ax += G * p.m / 100 * dx / (d2 * d); ay += G * p.m / 100 * dy / (d2 * d); }
  return [ax, ay];
}
function fallo(g, msg) {
  g.sfx('boom'); g.burst(g.probe.x, g.probe.y, 'O', 20); g.shake(6); g.probe = null; g.tries--;
  if (g.tries <= 0) return g.over(`${msg}. Llegaste a la misión ${g.level}`);
  g.float(msg, W / 2, 40, 'O');
}

Kit.game({
  w: W, h: H, px: 2, bg: '0', medallas: [500, 1200, 2000],
  controls: 'Arrastrá desde la sonda hacia atrás y soltá · la gravedad curva el vuelo · juntá estrellitas',
  init(g) { g.level = 1; g.tries = 5; g.juntadas = 0; g.stars = Array.from({ length: 120 }, () => [g.rnd(0, W), g.rnd(0, H), Math.random()]); nivel(g); },
  update(g, dt) {
    for (const p of g.planets) if (p.orbita) { const o = p.orbita; o.a += o.v * dt; p.x = o.cx + Math.cos(o.a) * o.rad; p.y = o.cy + Math.sin(o.a) * o.rad; }
    g.hud(`Misión ${g.level}/10 · Intentos ${g.tries} · Estrellitas ${g.juntadas}`);
    if (!g.probe) {
      if (g.mouse.click && Math.hypot(g.mouse.x - START.x, g.mouse.y - START.y) < 60) g.drag = true;
      if (g.drag && !g.mouse.down) {
        g.drag = false;
        const vx = (START.x - g.mouse.x) * 2.2, vy = (START.y - g.mouse.y) * 2.2;
        if (Math.hypot(vx, vy) > 20) { g.probe = { x: START.x, y: START.y, vx, vy, t: 0 }; g.trail = []; g.sfx('shoot'); }
      }
      return;
    }
    const p = g.probe, steps = 8, h = dt / steps;
    for (let s = 0; s < steps; s++) {
      const [ax, ay] = acel(g, p.x, p.y);
      p.vx += ax * h; p.vy += ay * h; p.x += p.vx * h; p.y += p.vy * h;
      for (const pl of g.planets) if (Math.hypot(pl.x - p.x, pl.y - p.y) < pl.r) return fallo(g, 'Chocaste un planeta');
      g.estrellas = g.estrellas.filter(e => {
        if (Math.hypot(e.x - p.x, e.y - p.y) > 14) return true;
        g.add(30); g.juntadas++; g.sfx('coin'); g.burst(e.x, e.y, 'Y', 10);
        if (g.juntadas % 3 === 0) { g.tries++; g.float('+1 intento', e.x, e.y - 14, 'G'); } else g.float('+30', e.x, e.y - 14, 'Y');
        return false;
      });
      if (Math.hypot(g.target.x - p.x, g.target.y - p.y) < g.target.r) {
        g.add(100 + g.tries * 20); g.sfx('win'); g.burst(p.x, p.y, 'G', 30);
        g.level++; if (g.level > 10) return g.win('Completaste las 10 misiones');
        return nivel(g);
      }
    }
    p.t += dt;
    const ult = g.trail[g.trail.length - 1];
    if (!ult || Math.hypot(ult[0] - p.x, ult[1] - p.y) > 6) { g.trail.push([p.x, p.y]); if (g.trail.length > 200) g.trail.shift(); }
    if (p.x < -200 || p.x > W + 200 || p.y < -200 || p.y > H + 200 || p.t > 12) fallo(g, 'Sonda perdida');
  },
  draw(g) {
    for (const [x, y, b] of g.stars) g.rect(x, y, 2, 2, '5', 0.25 + b * 0.5 * (0.7 + 0.3 * Math.sin(g.t * 2 + b * 9)));
    for (const p of g.planets) {
      for (let r = 2; r < 5; r++) g.circ(p.x, p.y, p.r * r, '5', 0.025);
      if (p.orbita) g.circ(p.orbita.cx, p.orbita.cy, 3, '3');
      g.spr(p.tipo, p.x, p.y, { s: p.r / 8, r: g.t * p.giro });
    }
    const t = g.target;
    g.spr('portal', t.x, t.y, { s: 4 + Math.sin(g.t * 4) * 0.3, f: Math.floor(g.t * 4) % 2, r: g.t });
    g.txt('META', t.x, t.y + t.r + 14, { c: 'G' });
    for (const e of g.estrellas) g.spr('estrellita', e.x, e.y + Math.sin(g.t * 3 + e.x) * 2, { s: 2 });
    g.trail.forEach(([x, y], i) => g.rect(x - 1, y - 1, 2, 2, 'c', 0.2 + 0.5 * i / g.trail.length));
    if (g.drag) {
      // vista previa: simula solo los primeros pasos
      let x = START.x, y = START.y, vx = (START.x - g.mouse.x) * 2.2, vy = (START.y - g.mouse.y) * 2.2;
      for (let i = 0; i < 45; i++) { const [ax, ay] = acel(g, x, y); vx += ax / 60; vy += ay / 60; x += vx / 60; y += vy / 60; if (i % 3 === 0) g.rect(x - 1, y - 1, 3, 3, '5', 0.6); }
      g.linea(START.x, START.y, g.mouse.x, g.mouse.y, 'O', 2);
    }
    const p = g.probe || START, ang = g.probe ? Math.atan2(p.vy, p.vx) + Math.PI / 2 : (g.drag ? Math.atan2(START.y - g.mouse.y, START.x - g.mouse.x) + Math.PI / 2 : 0);
    g.spr('sonda', p.x, p.y, { s: 2, r: ang, f: g.probe && Math.floor(g.t * 12) % 2 ? 1 : 0 });
    if (!g.probe && !g.drag) g.circ(START.x, START.y, 20 + Math.sin(g.t * 3) * 4, 'c', 0.15);
  },
});
