// Alunizaje (Phaser, pixel art): terreno aleatorio con plataformas multiplicadoras, combustible limitado,
// aterrizaje según velocidad y ángulo.
// Rejugable: viento distinto en cada nivel, tanques de combustible flotando (para agarrar en el aire)
// y bonus de precisión si aterrizás en el centro de la plataforma.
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
  g.viento = g.level === 1 ? 0 : g.rnd(-1, 1) * Math.min(30, 6 + g.level * 4);
  g.tanques = Array.from({ length: g.level > 1 ? g.ri(1, 2) : 0 }, () => ({ x: g.rnd(60, W - 60), y: g.rnd(110, 210), got: false }));
}
function crash(g, msg) { g.sfx('boom'); g.shake(16); g.burst(g.s.x, g.s.y, 'O', 40, 250); g.over(msg + ` (nivel ${g.level})`); }

Kit.game({
  w: W, h: H, px: 2, bg: '0',
  controls: '← → rotar · ↑ o Espacio propulsar · aterrizá derecho, despacio y en el centro · ojo con el viento',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowRight'],
  medallas: [800, 2500, 6000],
  init(g) { g.level = 1; g.stars = Array.from({ length: 90 }, () => [g.rnd(0, W), g.rnd(0, H * 0.8), g.ri(1, 2)]); nuevo(g); },
  update(g, dt) {
    const s = g.s;
    if (g.down('ArrowLeft', 'a')) s.a -= 2.5 * dt;
    if (g.down('ArrowRight', 'd')) s.a += 2.5 * dt;
    s.a = g.clamp(s.a, -1.6, 1.6);
    g.burn = g.down('ArrowUp', 'w', ' ') && g.fuel > 0;
    if (g.burn) { s.vx += Math.sin(s.a) * 95 * dt; s.vy -= Math.cos(s.a) * 95 * dt; g.fuel -= 60 * dt; if (Math.random() < 0.3) g.tone(80, 0.05, 'sawtooth', 0.02); }
    s.vx += g.viento * dt; s.vy += GRAV * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    for (const t of g.tanques) if (!t.got && g.dist(t.x, t.y, s.x, s.y) < 22) { t.got = true; g.fuel += 150; g.sfx('power'); g.float('+150 combustible', t.x, t.y - 16, 'Y'); }
    if (s.x < 0 || s.x > W || s.y < -100) return crash(g, 'Te fuiste del mapa');
    const feet = s.y + 14;
    if (feet >= alturaSuelo(g, s.x - 10) || feet >= alturaSuelo(g, s.x + 10)) {
      const pad = g.pads.find(p => s.x - 10 >= p.x1 && s.x + 10 <= p.x2);
      const ok = pad && Math.abs(s.vy) < 45 && Math.abs(s.vx) < 25 && Math.abs(s.a) < 0.25;
      if (!ok) return crash(g, !pad ? 'Terreno irregular' : Math.abs(s.a) >= 0.25 ? 'Llegaste torcido' : 'Demasiado rápido');
      const centro = 1 - Math.abs(s.x - (pad.x1 + pad.x2) / 2) / ((pad.x2 - pad.x1) / 2), precision = Math.round(centro * 100);
      const pts = 100 * pad.mult + Math.floor(g.fuel / 2) + precision;
      g.add(pts); g.float(`+${pts}${precision > 80 ? ' ¡en el centro!' : ''}`, s.x, s.y - 30, 'L'); g.sfx('win');
      g.level++; nuevo(g);
    }
    g.hud(`Nivel ${g.level} · Combustible ${Math.max(0, g.fuel | 0)}${g.viento ? ` · Viento ${g.viento > 0 ? '→' : '←'} ${Math.abs(Math.round(g.viento))}` : ''}`);
  },
  draw(g) {
    g.clear('0');
    for (const [x, y, b] of g.stars) g.rect(x, y, b, b, b > 1 ? '4' : '2');
    g.spr('planeta', 540, 90, { s: 3, a: 0.9 });
    // terreno en escalones de 8 px (look pixel) con borde claro arriba
    for (let x = 0; x < W; x += 8) { const y = Math.round(alturaSuelo(g, x + 4) / 4) * 4; g.rect(x, y, 8, H - y, '2'); g.rect(x, y, 8, 4, '4'); }
    for (const p of g.pads) {
      g.rect(p.x1, p.y - 4, p.x2 - p.x1, 6, p.mult === 5 ? 'Y' : 'L');
      for (const lx of [p.x1 + 2, p.x2 - 6]) g.rect(lx, p.y - 10, 4, 6, Math.floor(g.t * 3) % 2 ? 'R' : 'r');
      g.txt('x' + p.mult, (p.x1 + p.x2) / 2, p.y + 14, { c: p.mult === 5 ? 'Y' : 'L' });
    }
    for (const t of g.tanques) if (!t.got) g.spr('tanque', t.x, t.y + Math.sin(g.t * 2 + t.x) * 4);
    const s = g.s;
    g.spr('modulo', s.x, s.y, { r: s.a, f: g.burn && Math.floor(g.t * 20) % 2 ? 1 : 0 });
    const ok = (v, lim) => (Math.abs(v) < lim ? 'L' : 'R');
    g.txt(`VEL H ${s.vx.toFixed(0)}`, 12, 20, { al: 'l', c: ok(s.vx, 25) });
    g.txt(`VEL V ${s.vy.toFixed(0)}`, 12, 38, { al: 'l', c: ok(s.vy, 45) });
    g.txt(`ANG ${(s.a * 57.3).toFixed(0)}°`, 12, 56, { al: 'l', c: ok(s.a, 0.25) });
    g.rect(12, 70, 120, 8, '1'); g.rect(12, 70, 120 * g.clamp(g.fuel / 700, 0, 1), 8, g.fuel < 150 ? 'R' : 'Y');
    if (g.viento) g.txt(`VIENTO ${g.viento > 0 ? '→' : '←'}`, W / 2, 20, { c: 'C' });
  },
});
