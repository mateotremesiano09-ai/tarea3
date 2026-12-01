// Orbital: tirachinas con gravedad de varios planetas (a = G·m/d²), vista previa corta de la trayectoria.
const W = 720, H = 480, G = 6000, START = { x: 60, y: H / 2 };

function nivel(g) {
  g.planets = [];
  const n = Math.min(2 + Math.floor(g.level / 2), 5);
  for (let i = 0; i < n; i++) {
    let p, tries = 0;
    do { const r = g.ri(18, 44); p = { x: g.rnd(180, W - 180), y: g.rnd(60, H - 60), r, m: r * r * 0.9, c: `hsl(${g.ri(0, 359)},55%,55%)` }; }
    while (tries++ < 50 && g.planets.some(q => Math.hypot(q.x - p.x, q.y - p.y) < q.r + p.r + 50));
    g.planets.push(p);
  }
  g.target = { x: W - 60, y: g.rnd(80, H - 80), r: 24 };
  g.tries = 5; g.probe = null; g.trail = [];
}
function acel(g, x, y) {
  let ax = 0, ay = 0;
  for (const p of g.planets) { const dx = p.x - x, dy = p.y - y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2); ax += G * p.m / 100 * dx / (d2 * d); ay += G * p.m / 100 * dy / (d2 * d); }
  return [ax, ay];
}

Kit.game({
  w: W, h: H, bg: '#04040e',
  controls: 'Arrastrá desde la sonda hacia atrás y soltá. La gravedad curva el vuelo.',
  init(g) { g.level = 1; g.stars = Array.from({ length: 120 }, () => [g.rnd(0, W), g.rnd(0, H), Math.random()]); nivel(g); },
  update(g, dt) {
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
      if (Math.hypot(g.target.x - p.x, g.target.y - p.y) < g.target.r) {
        g.add(100 + g.tries * 20); g.sfx('win'); g.burst(p.x, p.y, '#7dff6b', 30);
        g.level++; if (g.level > 10) return g.win('Completaste las 10 misiones');
        return nivel(g);
      }
    }
    p.t += dt;
    if (g.trail.length === 0 || Math.hypot(g.trail[g.trail.length - 1][0] - p.x, g.trail[g.trail.length - 1][1] - p.y) > 6) g.trail.push([p.x, p.y]);
    if (p.x < -200 || p.x > W + 200 || p.y < -200 || p.y > H + 200 || p.t > 12) fallo(g, 'Sonda perdida');
    g.hud(`Misión ${g.level}/10 · Intentos ${g.tries}`);
  },
  draw(g, k) {
    g.clear();
    for (const [x, y, b] of g.stars) g.box(x, y, 1.5, 1.5, `rgba(255,255,255,${0.3 + b * 0.5})`);
    for (const p of g.planets) {
      k.strokeStyle = 'rgba(255,255,255,.05)'; k.lineWidth = 1;
      for (let r = 2; r < 5; r++) { k.beginPath(); k.arc(p.x, p.y, p.r * r, 0, 6.28); k.stroke(); }
      g.circle(p.x, p.y, p.r, p.c); g.circle(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.35, 'rgba(255,255,255,.18)');
    }
    const t = g.target;
    k.strokeStyle = '#7dff6b'; k.lineWidth = 3; k.setLineDash([6, 6]); k.beginPath(); k.arc(t.x, t.y, t.r + Math.sin(g.t * 4) * 3, 0, 6.28); k.stroke(); k.setLineDash([]);
    g.text('META', t.x, t.y, 11, '#7dff6b');
    k.strokeStyle = 'rgba(127,212,255,.5)'; k.lineWidth = 2; k.beginPath(); g.trail.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke();
    if (g.drag) {
      // vista previa: simula solo los primeros pasos
      let x = START.x, y = START.y, vx = (START.x - g.mouse.x) * 2.2, vy = (START.y - g.mouse.y) * 2.2;
      for (let i = 0; i < 45; i++) { const [ax, ay] = acel(g, x, y); vx += ax / 60; vy += ay / 60; x += vx / 60; y += vy / 60; if (i % 3 === 0) g.circle(x, y, 2, 'rgba(255,255,255,.6)'); }
      g.line(START.x, START.y, g.mouse.x, g.mouse.y, '#ff9a3c', 2);
    }
    const p = g.probe || START;
    g.circle(p.x, p.y, 6, '#7fd4ff'); g.circle(p.x, p.y, 3, '#fff');
    if (!g.probe && !g.drag) { k.strokeStyle = 'rgba(127,212,255,.4)'; k.beginPath(); k.arc(START.x, START.y, 20 + Math.sin(g.t * 3) * 4, 0, 6.28); k.stroke(); }
  },
});

function fallo(g, msg) {
  g.sfx('boom'); g.burst(g.probe.x, g.probe.y, '#ff9a3c', 20); g.probe = null; g.tries--;
  if (g.tries <= 0) return g.over(`${msg}. Llegaste a la misión ${g.level}`);
  g.float(msg, W / 2, 40, '#ff9a3c');
}
