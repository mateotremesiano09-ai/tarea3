// Carrera Pseudo 3D (Phaser, pixel art): ruta por segmentos proyectados en perspectiva, curvas con fuerza centrífuga y tráfico.
// Rejugable: nitro en la ruta (pasás el límite de velocidad 2 s), el momento del día cambia en cada punto de control
// (día, atardecer, noche) y pinos al costado que marcan la velocidad.
const W = 640, H = 400, SEG = 200, DRAW = 160, ROADW = 1200, CAMH = 1000, CAMD = 0.84, PZ = 1200, MAXV = 12000;

function pista(g) {
  g.segs = [];
  let c = 0;
  while (g.segs.length < 2400) {
    const len = g.ri(40, 120), curve = Math.random() < 0.3 ? 0 : g.rnd(-4, 4);
    for (let i = 0; i < len; i++) g.segs.push({ curve: g.lerp(c, curve, Math.min(1, i / 20)), pino: Math.random() < 0.08 ? g.pick([-1, 1]) : 0, nitro: Math.random() < 0.004 ? g.pick([-0.6, 0, 0.6]) : null });
    c = curve;
  }
  g.len = g.segs.length * SEG;
}
const CIELOS = [['B', 'C', 'G', 'g'], ['o', 'M', 'g', 'n'], ['0', 'b', '1', '0']];
const proj = (rz, rx) => { const s = CAMD / rz; return { s, x: W / 2 + s * rx * W / 2, y: H / 2 + s * CAMH * H / 2 }; };

Kit.game({
  w: W, h: H, px: 3, bg: 'C', medallas: [3000, 8000, 15000],
  controls: '↑ acelerar · ↓ frenar · ← → doblar · pasá los puntos de control a tiempo · juntá nitro',
  pad: ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'],
  scoreLabel: 'Metros',
  init(g) {
    pista(g);
    g.pos = 0; g.v = 0; g.jx = 0; g.time = 40; g.nextCp = 60000;
    g.cars = Array.from({ length: 60 }, () => ({ z: g.rnd(5000, g.len), off: g.pick([-0.6, 0, 0.6]), v: g.rnd(2500, 6500), c: g.pick(['Y', 'c', '5', 'P', 'L', 'O']) }));
    g.nitro = 0; g.cp = 0;
  },
  update(g, dt) {
    const pct = g.v / MAXV;
    if (g.down('ArrowUp', 'w')) g.v += 5200 * dt; else if (g.down('ArrowDown', 's')) g.v -= 12000 * dt; else g.v -= 2500 * dt;
    if (g.down('ArrowLeft', 'a')) g.jx -= 2.2 * pct * dt;
    if (g.down('ArrowRight', 'd')) g.jx += 2.2 * pct * dt;
    const seg = g.segs[Math.floor((g.pos + PZ) / SEG) % g.segs.length];
    g.jx -= seg.curve * pct * pct * 0.55 * dt; // fuerza centrífuga
    if (Math.abs(g.jx) > 1 && g.v > MAXV / 3) g.v -= 14000 * dt; // pasto
    g.jx = g.clamp(g.jx, -2, 2);
    const segJ = g.segs[Math.floor((g.pos + PZ) / SEG) % g.segs.length];
    if (segJ.nitro != null && Math.abs(segJ.nitro - g.jx) < 0.35) { segJ.nitro = null; g.nitro = 2; g.sfx('power'); g.float('¡NITRO!', W / 2, H / 2 - 60, 'c'); }
    g.nitro = Math.max(0, g.nitro - dt);
    g.v = g.clamp(g.v + (g.nitro > 0 ? 9000 * dt : 0), 0, g.nitro > 0 ? MAXV * 1.35 : MAXV);
    g.pos = (g.pos + g.v * dt);
    for (const c of g.cars) {
      c.z = (c.z + c.v * dt) % g.len;
      let rz = (c.z - g.pos) % g.len; if (rz < 0) rz += g.len;
      if (Math.abs(rz - PZ) < 120 && Math.abs(c.off - g.jx) < 0.42 && g.v > c.v) {
        g.v = c.v * 0.5; g.pos -= 80; g.shake(10); g.sfx('hit');
      }
    }
    g.score = Math.floor(g.pos / 100);
    if (g.pos > g.nextCp) { g.nextCp += 60000; g.time += 20; g.cp++; g.sfx('win'); g.float('+20 s', W / 2, H / 2 - 40, '#ffd84a'); }
    if ((g.time -= dt) <= 0) return g.over(`Recorriste ${g.score} metros`);
    if (Math.random() < pct * 0.25) g.tone(60 + pct * 140, 0.06, 'sawtooth', 0.015);
    g.hud(`Tiempo ${Math.ceil(g.time)} · ${Math.round(pct * 220)} km/h`);
  },
  draw(g) {
    const [c1, c2, pasto, pasto2] = CIELOS[g.cp % 3], noche = g.cp % 3 === 2;
    g.sky(c1, c2); g.rect(0, H / 2, W, H / 2, pasto);
    if (noche) for (let i = 0; i < 30; i++) g.rect((i * 97) % W, (i * 37) % (H / 2 - 20), 3, 3, '4');
    const base = Math.floor(g.pos / SEG), frac = g.pos % SEG;
    const sh = ((g.segs[base % g.segs.length].curve * 20 + g.pos / 300) % 320 + 320) % 320;
    const gr = g.gfx();
    gr.fillStyle(g.color(noche ? '1' : 'g')[0]);
    for (let i = -1; i < 4; i++) gr.fillTriangle(i * 320 - sh, H / 2, i * 320 + 160 - sh, H / 2 - 70, i * 320 + 320 - sh, H / 2);
    let x = 0, dx = -g.segs[base % g.segs.length].curve * (frac / SEG), maxy = H;
    const xs = [], tramos = [];
    for (let n = 1; n < DRAW; n++) {
      const i = (base + n) % g.segs.length, seg = g.segs[i];
      const z1 = n * SEG - frac, z2 = z1 + SEG;
      const p1 = proj(z1, x - g.jx * ROADW), p2 = proj(z2, x + dx - g.jx * ROADW);
      xs[n] = x; x += dx; dx += seg.curve;
      if (p2.y >= maxy) continue;
      tramos.push({ p1, p2, alt: Math.floor((base + n) / 3) % 2, cp: (base + n) * SEG % 60000 < SEG, seg, n });
      maxy = p2.y;
    }
    const C = c => g.color(c)[0];
    const quad = (p1, p2, w1, w2, c) => gr.fillStyle(C(c)).fillPoints([{ x: p1.x - w1, y: p1.y + 1 }, { x: p1.x + w1, y: p1.y + 1 }, { x: p2.x + w2, y: p2.y }, { x: p2.x - w2, y: p2.y }], true);
    for (const { p1, p2, alt, cp } of tramos) {
      gr.fillStyle(C(alt ? pasto : pasto2)).fillRect(0, p2.y, W, p1.y - p2.y + 1);
      const w1 = p1.s * ROADW * W / 2, w2 = p2.s * ROADW * W / 2;
      quad(p1, p2, w1 * 1.15, w2 * 1.15, alt ? '5' : 'R');
      quad(p1, p2, w1, w2, alt ? '3' : '2');
      if (alt) quad(p1, p2, w1 * 0.03, w2 * 0.03, '5');
      if (cp) quad(p1, p2, w1, w2, 'Y');
    }
    // objetos con perspectiva (de lejos a cerca): pinos, nitro y autos
    const objs = [];
    for (const { p1, seg, n } of tramos) {
      if (seg.pino) objs.push({ z: n * SEG, key: 'pino', x: p1.x + seg.pino * p1.s * ROADW * W / 2 * 1.6, y: p1.y, s: p1.s * 900 });
      if (seg.nitro != null) objs.push({ z: n * SEG, key: 'nitro', x: p1.x + seg.nitro * p1.s * ROADW * W / 2, y: p1.y, s: p1.s * 500 });
    }
    for (const c of g.cars) {
      let rz = (c.z - g.pos) % g.len; if (rz < 0) rz += g.len;
      if (rz < 150 || rz > (DRAW - 2) * SEG) continue;
      const n = Math.floor((rz + frac) / SEG); if (xs[n] == null) continue;
      const p = proj(rz, xs[n] + c.off * ROADW - g.jx * ROADW);
      objs.push({ z: rz, key: 'rival', x: p.x, y: p.y, s: p.s * 1300, t: c.c });
    }
    objs.sort((a, b) => b.z - a.z);
    for (const o of objs) if (o.s > 0.15) g.spr(o.key, o.x, o.y, { s: o.s, oy: 1, t: o.t });
    if (noche) g.rect(0, 0, W, H, 'b', 0.25);
    const turn = (g.down('ArrowLeft', 'a') ? -1 : 0) + (g.down('ArrowRight', 'd') ? 1 : 0), bump = g.v > 100 ? Math.sin(g.t * 40) * 1.5 : 0;
    g.spr('auto', W / 2, H - 4 + bump, { oy: 1, r: turn * 0.04, f: g.nitro > 0 && Math.floor(g.t * 20) % 2 ? 1 : 0 });
    if (g.nitro > 0) g.txt('NITRO', W / 2, H - 70, { c: 'c' });
  },
});
