// Defensa de Misiles: 3 baterías con munición, explosiones que crecen y destruyen misiles, bonus por ciudad.
const W = 640, H = 480, GY = 440;

function oleada(g) {
  g.bases.forEach(b => { if (b.alive) b.ammo = 10; });
  g.toSpawn = 10 + g.wave * 4; g.spawnT = 0.5; g.pause = 0;
}

Kit.game({
  w: W, h: H, bg: '#050816',
  controls: 'Clic para disparar al punto. Dispara la batería viva más cercana con munición.',
  init(g) {
    g.cities = [110, 170, 230, 410, 470, 530].map(x => ({ x, alive: true }));
    g.bases = [40, 320, 600].map(x => ({ x, alive: true, ammo: 10 }));
    g.wave = 1; g.missiles = []; g.mine = []; g.exps = [];
    oleada(g);
  },
  update(g, dt) {
    if (g.pause > 0) { if ((g.pause -= dt) <= 0) { g.wave++; oleada(g); } return; }
    if (g.mouse.click && g.mouse.y < GY - 20) {
      const bs = g.bases.filter(b => b.alive && b.ammo > 0).sort((a, b) => Math.abs(a.x - g.mouse.x) - Math.abs(b.x - g.mouse.x));
      if (bs.length) {
        const b = bs[0]; b.ammo--; g.sfx('shoot');
        g.mine.push({ x: b.x, y: GY - 10, tx: g.mouse.x, ty: g.mouse.y, sx: b.x, sy: GY - 10 });
      } else g.sfx('bad');
    }
    if (g.toSpawn > 0 && (g.spawnT -= dt) <= 0) {
      g.spawnT = Math.max(0.25, 1.4 - g.wave * 0.12) * g.rnd(0.5, 1.2);
      g.toSpawn--;
      const targets = [...g.cities.filter(c => c.alive), ...g.bases.filter(b => b.alive)];
      const t = g.pick(targets.length ? targets : g.cities);
      const sx = g.rnd(0, W), sp = 30 + g.wave * 7;
      const d = Math.hypot(t.x - sx, GY);
      g.missiles.push({ sx, sy: 0, x: sx, y: 0, vx: (t.x - sx) / d * sp, vy: GY / d * sp, split: g.wave > 2 && Math.random() < 0.15 });
    }
    for (const m of g.mine) {
      const d = Math.hypot(m.tx - m.x, m.ty - m.y), st = 520 * dt;
      if (d <= st) { m.done = true; g.exps.push({ x: m.tx, y: m.ty, r: 0, t: 0 }); g.sfx('boom'); }
      else { m.x += (m.tx - m.x) / d * st; m.y += (m.ty - m.y) / d * st; }
    }
    g.mine = g.mine.filter(m => !m.done);
    for (const e of g.exps) { e.t += dt; e.r = e.t < 0.6 ? e.t / 0.6 * 38 : Math.max(0, 38 - (e.t - 0.6) / 0.5 * 38); }
    g.exps = g.exps.filter(e => e.t < 1.1);
    const nuevos = [];
    for (const m of g.missiles) {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.split && m.y > 140) { m.split = false; for (const off of [-80, 80]) { const tx = g.clamp(m.x + off, 0, W), d = Math.hypot(tx - m.x, GY - m.y), sp = Math.hypot(m.vx, m.vy); nuevos.push({ sx: m.x, sy: m.y, x: m.x, y: m.y, vx: (tx - m.x) / d * sp, vy: (GY - m.y) / d * sp }); } }
      if (g.exps.some(e => Math.hypot(e.x - m.x, e.y - m.y) < e.r)) { m.dead = true; g.add(25); g.exps.push({ x: m.x, y: m.y, r: 0, t: 0.2 }); continue; }
      if (m.y >= GY) {
        m.dead = true; g.exps.push({ x: m.x, y: GY, r: 0, t: 0 }); g.shake(10); g.sfx('boom');
        for (const c of g.cities) if (c.alive && Math.abs(c.x - m.x) < 26) { c.alive = false; g.burst(c.x, GY - 10, '#ffb347', 30); }
        for (const b of g.bases) if (b.alive && Math.abs(b.x - m.x) < 26) { b.alive = false; b.ammo = 0; }
      }
    }
    g.missiles = g.missiles.filter(m => !m.dead).concat(nuevos);
    if (!g.cities.some(c => c.alive)) return g.over(`Resististe ${g.wave - 1} oleadas`);
    if (g.toSpawn <= 0 && !g.missiles.length && !g.exps.length) {
      const bonus = g.cities.filter(c => c.alive).length * 100 + g.bases.reduce((s, b) => s + b.ammo * 5, 0);
      g.add(bonus); g.float(`Bonus +${bonus}`, W / 2, H / 2, '#ffd84a'); g.sfx('win');
      g.bases.forEach(b => (b.alive = true)); // las baterías se reconstruyen entre oleadas
      g.pause = 2;
    }
    g.hud(`Oleada ${g.wave}`);
  },
  draw(g, k) {
    g.sky('#01020a', '#121a3a', '#2a2350');
    for (let i = 0; i < 70; i++) g.box((i * 97) % W, (i * 53) % (GY - 80), 1.5, 1.5, `rgba(255,255,255,${0.3 + (i % 5) * 0.12})`);
    g.box(0, GY, W, H - GY, '#3b2b1a');
    for (const c of g.cities) {
      if (c.alive) { g.box(c.x - 18, GY - 14, 10, 14, '#4aa8ff'); g.box(c.x - 6, GY - 22, 12, 22, '#4aa8ff'); g.box(c.x + 8, GY - 10, 10, 10, '#4aa8ff'); }
      else g.box(c.x - 18, GY - 4, 36, 4, '#555');
    }
    for (const b of g.bases) {
      k.fillStyle = b.alive ? '#7dff6b' : '#444'; k.beginPath(); k.moveTo(b.x - 22, GY); k.lineTo(b.x, GY - 20); k.lineTo(b.x + 22, GY); k.fill();
      if (b.alive) g.text(b.ammo, b.x, GY + 20, 14, '#fff');
    }
    for (const m of g.missiles) { g.line(m.sx, m.sy, m.x, m.y, 'rgba(255,80,80,.6)', 1.5); g.box(m.x - 1.5, m.y - 1.5, 3, 3, '#fff'); }
    for (const m of g.mine) { g.line(m.sx, m.sy, m.x, m.y, 'rgba(120,200,255,.6)', 1.5); g.line(m.tx - 5, m.ty - 5, m.tx + 5, m.ty + 5, '#fff', 1); g.line(m.tx + 5, m.ty - 5, m.tx - 5, m.ty + 5, '#fff', 1); }
    for (const e of g.exps) g.circle(e.x, e.y, e.r, `hsl(${(g.t * 900) % 360},90%,65%)`);
    g.line(g.mouse.x - 8, g.mouse.y, g.mouse.x + 8, g.mouse.y, '#7fd4ff', 1); g.line(g.mouse.x, g.mouse.y - 8, g.mouse.x, g.mouse.y + 8, '#7fd4ff', 1);
    if (g.pause > 0) g.text(`Oleada ${g.wave + 1}`, W / 2, H / 2 + 30, 24, '#fff');
  },
});
