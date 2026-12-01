// Carrera Pseudo 3D: ruta por segmentos proyectados en perspectiva, curvas con fuerza centrífuga y tráfico.
const W = 640, H = 400, SEG = 200, DRAW = 160, ROADW = 1200, CAMH = 1000, CAMD = 0.84, PZ = 1200, MAXV = 12000;

function pista(g) {
  g.segs = [];
  let c = 0;
  while (g.segs.length < 2400) {
    const len = g.ri(40, 120), curve = Math.random() < 0.3 ? 0 : g.rnd(-4, 4);
    for (let i = 0; i < len; i++) g.segs.push({ curve: g.lerp(c, curve, Math.min(1, i / 20)) });
    c = curve;
  }
  g.len = g.segs.length * SEG;
}
const proj = (rz, rx) => { const s = CAMD / rz; return { s, x: W / 2 + s * rx * W / 2, y: H / 2 + s * CAMH * H / 2 }; };

Kit.game({
  w: W, h: H, bg: '#6fb8ff',
  controls: '↑ acelerar · ↓ frenar · ← → doblar. Pasá los puntos de control antes de que se acabe el tiempo.',
  pad: ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'],
  scoreLabel: 'Metros',
  init(g) {
    pista(g);
    g.pos = 0; g.v = 0; g.px = 0; g.time = 40; g.nextCp = 60000;
    g.cars = Array.from({ length: 60 }, () => ({ z: g.rnd(5000, g.len), off: g.pick([-0.6, 0, 0.6]), v: g.rnd(2500, 6500), c: g.pick(['#ff4d4d', '#ffd23d', '#3dd0ff', '#ffffff', '#9b5cff']) }));
  },
  update(g, dt) {
    const pct = g.v / MAXV;
    if (g.down('ArrowUp', 'w')) g.v += 5200 * dt; else if (g.down('ArrowDown', 's')) g.v -= 12000 * dt; else g.v -= 2500 * dt;
    if (g.down('ArrowLeft', 'a')) g.px -= 2.2 * pct * dt;
    if (g.down('ArrowRight', 'd')) g.px += 2.2 * pct * dt;
    const seg = g.segs[Math.floor((g.pos + PZ) / SEG) % g.segs.length];
    g.px -= seg.curve * pct * pct * 0.55 * dt; // fuerza centrífuga
    if (Math.abs(g.px) > 1 && g.v > MAXV / 3) g.v -= 14000 * dt; // pasto
    g.px = g.clamp(g.px, -2, 2);
    g.v = g.clamp(g.v, 0, MAXV);
    g.pos = (g.pos + g.v * dt);
    for (const c of g.cars) {
      c.z = (c.z + c.v * dt) % g.len;
      let rz = (c.z - g.pos) % g.len; if (rz < 0) rz += g.len;
      if (Math.abs(rz - PZ) < 120 && Math.abs(c.off - g.px) < 0.42 && g.v > c.v) {
        g.v = c.v * 0.5; g.pos -= 80; g.shake(10); g.sfx('hit');
      }
    }
    g.score = Math.floor(g.pos / 100);
    if (g.pos > g.nextCp) { g.nextCp += 60000; g.time += 20; g.sfx('win'); g.float('+20 s', W / 2, H / 2 - 40, '#ffd84a'); }
    if ((g.time -= dt) <= 0) return g.over(`Recorriste ${g.score} metros`);
    if (Math.random() < pct * 0.25) g.tone(60 + pct * 140, 0.06, 'sawtooth', 0.015);
    g.hud(`Tiempo ${Math.ceil(g.time)} · ${Math.round(pct * 220)} km/h`);
  },
  draw(g, k) {
    const sky = k.createLinearGradient(0, 0, 0, H / 2); sky.addColorStop(0, '#2a6fd8'); sky.addColorStop(1, '#bfe3ff');
    k.fillStyle = sky; k.fillRect(0, 0, W, H);
    const base = Math.floor(g.pos / SEG), frac = g.pos % SEG;
    const sh = (g.segs[base % g.segs.length].curve * 20 + g.pos / 300) % W;
    for (let i = -1; i < 3; i++) { k.fillStyle = '#5a7f5a'; k.beginPath(); k.moveTo(i * 320 - sh, H / 2); k.lineTo(i * 320 + 160 - sh, H / 2 - 60); k.lineTo(i * 320 + 320 - sh, H / 2); k.fill(); }
    let x = 0, dx = -g.segs[base % g.segs.length].curve * (frac / SEG), maxy = H;
    const xs = [];
    for (let n = 1; n < DRAW; n++) {
      const i = (base + n) % g.segs.length, seg = g.segs[i];
      const z1 = n * SEG - frac, z2 = z1 + SEG;
      const p1 = proj(z1, x - g.px * ROADW), p2 = proj(z2, x + dx - g.px * ROADW);
      xs[n] = x;
      x += dx; dx += seg.curve;
      if (p2.y >= maxy) continue;
      const alt = Math.floor((base + n) / 3) % 2;
      k.fillStyle = alt ? '#3f9b3f' : '#47a847'; k.fillRect(0, p2.y, W, p1.y - p2.y + 1);
      const quad = (xa, wa, xb, wb, c) => { k.fillStyle = c; k.beginPath(); k.moveTo(xa - wa, p1.y + 1); k.lineTo(xa + wa, p1.y + 1); k.lineTo(xb + wb, p2.y); k.lineTo(xb - wb, p2.y); k.fill(); };
      const w1 = p1.s * ROADW * W / 2, w2 = p2.s * ROADW * W / 2;
      quad(p1.x, w1 * 1.15, p2.x, w2 * 1.15, alt ? '#fff' : '#d33');
      quad(p1.x, w1, p2.x, w2, alt ? '#6b6b6b' : '#696969');
      if (alt) quad(p1.x, w1 * 0.03, p2.x, w2 * 0.03, '#fff');
      if ((base + n) * SEG % 60000 < SEG) quad(p1.x, w1, p2.x, w2, '#ffd23d');
      maxy = p2.y;
    }
    // autos del tráfico, de lejos a cerca
    const vis = g.cars.map(c => { let rz = (c.z - g.pos) % g.len; if (rz < 0) rz += g.len; return { c, rz }; }).filter(o => o.rz > 150 && o.rz < (DRAW - 2) * SEG).sort((a, b) => b.rz - a.rz);
    for (const { c, rz } of vis) {
      const n = Math.floor((rz + frac) / SEG); if (xs[n] == null) continue;
      const p = proj(rz, xs[n] + c.off * ROADW - g.px * ROADW), w = p.s * 500 * W / 2;
      if (w < 2) continue;
      g.rrect(p.x - w / 2, p.y - w * 0.6, w, w * 0.6, w * 0.08, c.c); g.box(p.x - w * 0.35, p.y - w * 0.55, w * 0.7, w * 0.2, 'rgba(20,30,60,.8)');
      g.box(p.x - w * 0.45, p.y - w * 0.12, w * 0.15, w * 0.08, '#ff2020'); g.box(p.x + w * 0.3, p.y - w * 0.12, w * 0.15, w * 0.08, '#ff2020');
    }
    // auto propio
    const py = H - 20, bump = g.v > 100 ? Math.sin(g.t * 40) * 1.5 : 0;
    const turn = (g.down('ArrowLeft', 'a') ? -1 : 0) + (g.down('ArrowRight', 'd') ? 1 : 0);
    k.save(); k.translate(W / 2, py + bump); k.rotate(turn * 0.04);
    g.rrect(-55, -46, 110, 40, 8, '#e8202a'); g.rrect(-40, -66, 80, 26, 8, '#c01820'); g.box(-34, -62, 68, 16, '#1a2a4a');
    g.box(-60, -12, 26, 14, '#111'); g.box(34, -12, 26, 14, '#111'); g.box(-48, -38, 16, 8, '#ffde5a'); g.box(32, -38, 16, 8, '#ffde5a');
    k.restore();
  },
});
