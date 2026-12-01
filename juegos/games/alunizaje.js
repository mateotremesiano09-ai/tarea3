// Alunizaje: terreno aleatorio con plataformas multiplicadoras, combustible limitado, aterrizaje según velocidad y ángulo.
const W = 640, H = 480, GRAV = 40;

function terreno(g) {
  const pts = [], n = 32;
  let y = g.rnd(320, 420);
  for (let i = 0; i <= n; i++) { y = g.clamp(y + g.rnd(-45, 45), 230, 450); pts.push([i * W / n, y]); }
  g.pads = [];
  const usados = new Set();
  for (const mult of [1, 2, 5]) {
    let i; do i = g.ri(1, n - 3); while ([...usados].some(u => Math.abs(u - i) < 4));
    usados.add(i);
    const w = mult === 5 ? 1 : 2, py = pts[i][1];
    for (let j = 0; j <= w; j++) pts[i + j][1] = py;
    g.pads.push({ x1: pts[i][0], x2: pts[i + w][0], y: py, mult });
  }
  g.ground = pts;
}
function alturaSuelo(g, x) {
  const p = g.ground, i = Math.min(p.length - 2, Math.max(0, Math.floor(x / (W / (p.length - 1)))));
  const t = (x - p[i][0]) / (p[i + 1][0] - p[i][0]);
  return p[i][1] + (p[i + 1][1] - p[i][1]) * t;
}
function nuevo(g) {
  terreno(g);
  g.s = { x: g.rnd(80, W - 80), y: 50, vx: g.rnd(-40, 40), vy: 0, a: 0 };
  g.fuel = Math.max(250, 700 - g.level * 60);
}

Kit.game({
  w: W, h: H, bg: '#03040a',
  controls: '← → rotar · ↑ o Espacio propulsar. Aterrizá derecho y despacio.',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowRight'],
  init(g) { g.level = 1; g.stars = Array.from({ length: 90 }, () => [g.rnd(0, W), g.rnd(0, H)]); nuevo(g); },
  update(g, dt) {
    const s = g.s;
    if (g.down('ArrowLeft', 'a')) s.a -= 2.5 * dt;
    if (g.down('ArrowRight', 'd')) s.a += 2.5 * dt;
    s.a = g.clamp(s.a, -1.6, 1.6);
    g.burn = g.down('ArrowUp', 'w', ' ') && g.fuel > 0;
    if (g.burn) { s.vx += Math.sin(s.a) * 95 * dt; s.vy -= Math.cos(s.a) * 95 * dt; g.fuel -= 60 * dt; if (Math.random() < 0.3) g.tone(80, 0.05, 'sawtooth', 0.02); }
    s.vy += GRAV * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < 0 || s.x > W || s.y < -100) return crash(g, 'Te fuiste del mapa');
    const feet = s.y + 14;
    if (feet >= alturaSuelo(g, s.x - 10) || feet >= alturaSuelo(g, s.x + 10)) {
      const pad = g.pads.find(p => s.x - 10 >= p.x1 && s.x + 10 <= p.x2);
      const ok = pad && Math.abs(s.vy) < 45 && Math.abs(s.vx) < 25 && Math.abs(s.a) < 0.25;
      if (!ok) return crash(g, !pad ? 'Terreno irregular' : Math.abs(s.a) >= 0.25 ? 'Llegaste torcido' : 'Demasiado rápido');
      const pts = 100 * pad.mult + Math.floor(g.fuel / 2);
      g.add(pts); g.float(`+${pts}`, s.x, s.y - 30, '#7dff6b'); g.sfx('win');
      g.level++; nuevo(g);
    }
    g.hud(`Nivel ${g.level} · Combustible ${Math.max(0, g.fuel | 0)}`);
  },
  draw(g, k) {
    g.clear();
    for (const [x, y] of g.stars) g.box(x, y, 1.5, 1.5, '#99a');
    k.fillStyle = '#2b2b33'; k.strokeStyle = '#cfcfe0'; k.lineWidth = 2;
    k.beginPath(); k.moveTo(0, H); g.ground.forEach(([x, y]) => k.lineTo(x, y)); k.lineTo(W, H); k.closePath(); k.fill();
    k.beginPath(); g.ground.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke();
    for (const p of g.pads) { g.box(p.x1, p.y - 2, p.x2 - p.x1, 4, '#7dff6b'); g.text('x' + p.mult, (p.x1 + p.x2) / 2, p.y + 14, 13, '#7dff6b'); }
    const s = g.s;
    k.save(); k.translate(s.x, s.y); k.rotate(s.a);
    if (g.burn) { k.fillStyle = '#ffae3c'; k.beginPath(); k.moveTo(-5, 10); k.lineTo(0, 10 + g.rnd(12, 24)); k.lineTo(5, 10); k.fill(); }
    g.rrect(-10, -12, 20, 16, 5, '#d8dbe6'); g.circle(0, -6, 4, '#3a7bd5');
    g.box(-8, 4, 16, 6, '#b0b0c0');
    g.line(-7, 8, -13, 14, '#d8dbe6'); g.line(7, 8, 13, 14, '#d8dbe6');
    k.restore();
    const ok = (v, lim) => (Math.abs(v) < lim ? '#7dff6b' : '#ff6b6b');
    g.text(`Vel. H: ${s.vx.toFixed(0)}`, 12, 20, 14, ok(s.vx, 25), 'left');
    g.text(`Vel. V: ${s.vy.toFixed(0)}`, 12, 40, 14, ok(s.vy, 45), 'left');
    g.text(`Ángulo: ${(s.a * 57.3).toFixed(0)}°`, 12, 60, 14, ok(s.a, 0.25), 'left');
  },
});

function crash(g, msg) { g.sfx('boom'); g.shake(16); g.burst(g.s.x, g.s.y, '#ffae3c', 40, 250); g.over(msg + ` (nivel ${g.level})`); }
