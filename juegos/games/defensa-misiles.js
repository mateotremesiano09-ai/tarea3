// Defensa de Misiles (Phaser, pixel art): 3 baterías con munición, explosiones que crecen y destruyen misiles.
// Rejugable: entre oleadas elegís una mejora (explosión más grande, contramisiles más rápidos,
// reconstruir una ciudad o más munición); desde la oleada 3 pasan bombarderos que sueltan misiles en vuelo.
const W = 640, H = 480, GY = 440;

function oleada(g) {
  g.bases.forEach(b => { if (b.alive) b.ammo = g.municion; });
  g.toSpawn = 10 + g.wave * 4; g.spawnT = 0.5; g.pause = 0; g.eligiendo = false;
  g.bomberT = g.wave >= 3 ? g.rnd(4, 8) : 1e9;
}
function misil(g, sx, sy) {
  const targets = [...g.cities.filter(c => c.alive), ...g.bases.filter(b => b.alive)];
  const t = g.pick(targets.length ? targets : g.cities), sp = 30 + g.wave * 7, d = Math.hypot(t.x - sx, GY - sy);
  g.missiles.push({ sx, sy, x: sx, y: sy, vx: (t.x - sx) / d * sp, vy: (GY - sy) / d * sp, split: g.wave > 2 && Math.random() < 0.15 });
}

Kit.game({
  w: W, h: H, px: 2, bg: '0',
  controls: 'Clic para disparar al punto (dispara la batería viva más cercana) · entre oleadas elegís una mejora',
  medallas: [3000, 9000, 20000],
  init(g) {
    g.cities = [110, 170, 230, 410, 470, 530].map(x => ({ x, alive: true }));
    g.bases = [40, 320, 600].map(x => ({ x, alive: true, ammo: 10 }));
    g.wave = 1; g.missiles = []; g.mine = []; g.exps = []; g.radio = 38; g.velMisil = 520; g.municion = 10; g.bomber = null;
    oleada(g);
  },
  update(g, dt) {
    if (g.eligiendo) return; // la elección se hace con botones en draw
    if (g.pause > 0) { if ((g.pause -= dt) <= 0) { g.eligiendo = true; } return; }
    if (g.mouse.click && g.mouse.y < GY - 20) {
      const bs = g.bases.filter(b => b.alive && b.ammo > 0).sort((a, b) => Math.abs(a.x - g.mouse.x) - Math.abs(b.x - g.mouse.x));
      if (bs.length) { const b = bs[0]; b.ammo--; g.sfx('shoot'); g.mine.push({ x: b.x, y: GY - 16, tx: g.mouse.x, ty: g.mouse.y, sx: b.x, sy: GY - 16 }); }
      else g.sfx('bad');
    }
    if (g.toSpawn > 0 && (g.spawnT -= dt) <= 0) { g.spawnT = Math.max(0.25, 1.4 - g.wave * 0.12) * g.rnd(0.5, 1.2); g.toSpawn--; misil(g, g.rnd(0, W), 0); }
    // bombardero: cruza a media altura y suelta misiles; derribarlo da 300
    if ((g.bomberT -= dt) <= 0 && !g.bomber) { const izq = Math.random() < 0.5; g.bomber = { x: izq ? -30 : W + 30, y: g.rnd(60, 140), v: izq ? 70 : -70, suelta: 1.2 }; g.bomberT = g.rnd(8, 14); }
    if (g.bomber) {
      const b = g.bomber; b.x += b.v * dt;
      if ((b.suelta -= dt) <= 0) { b.suelta = g.rnd(1.2, 2.2); misil(g, b.x, b.y + 8); }
      if (g.exps.some(e => Math.hypot(e.x - b.x, e.y - b.y) < e.r + 12)) { g.add(300); g.float('+300', b.x, b.y, 'Y'); g.burst(b.x, b.y, 'O', 30); g.sfx('boom'); g.bomber = null; }
      else if (b.x < -40 || b.x > W + 40) g.bomber = null;
    }
    for (const m of g.mine) {
      const d = Math.hypot(m.tx - m.x, m.ty - m.y), st = g.velMisil * dt;
      if (d <= st) { m.done = true; g.exps.push({ x: m.tx, y: m.ty, r: 0, t: 0 }); g.sfx('boom'); }
      else { m.x += (m.tx - m.x) / d * st; m.y += (m.ty - m.y) / d * st; }
    }
    g.mine = g.mine.filter(m => !m.done);
    for (const e of g.exps) { e.t += dt; e.r = e.t < 0.6 ? e.t / 0.6 * g.radio : Math.max(0, g.radio - (e.t - 0.6) / 0.5 * g.radio); }
    g.exps = g.exps.filter(e => e.t < 1.1);
    const nuevos = [];
    for (const m of g.missiles) {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.split && m.y > 140) { m.split = false; for (const off of [-80, 80]) { const tx = g.clamp(m.x + off, 0, W), d = Math.hypot(tx - m.x, GY - m.y), sp = Math.hypot(m.vx, m.vy); nuevos.push({ sx: m.x, sy: m.y, x: m.x, y: m.y, vx: (tx - m.x) / d * sp, vy: (GY - m.y) / d * sp }); } }
      if (g.exps.some(e => Math.hypot(e.x - m.x, e.y - m.y) < e.r)) { m.dead = true; g.add(25); g.exps.push({ x: m.x, y: m.y, r: 0, t: 0.2 }); continue; }
      if (m.y >= GY) {
        m.dead = true; g.exps.push({ x: m.x, y: GY, r: 0, t: 0 }); g.shake(10); g.sfx('boom');
        for (const c of g.cities) if (c.alive && Math.abs(c.x - m.x) < 26) { c.alive = false; g.burst(c.x, GY - 10, 'O', 30); }
        for (const b of g.bases) if (b.alive && Math.abs(b.x - m.x) < 26) { b.alive = false; b.ammo = 0; }
      }
    }
    g.missiles = g.missiles.filter(m => !m.dead).concat(nuevos);
    if (!g.cities.some(c => c.alive)) return g.over(`Resististe ${g.wave - 1} oleadas`);
    if (g.toSpawn <= 0 && !g.missiles.length && !g.exps.length && !g.bomber) {
      const bonus = g.cities.filter(c => c.alive).length * 100 + g.bases.reduce((s, b) => s + b.ammo * 5, 0);
      g.add(bonus); g.float(`Bonus +${bonus}`, W / 2, H / 2 - 60, 'Y'); g.sfx('win');
      g.bases.forEach(b => (b.alive = true)); // las baterías se reconstruyen entre oleadas
      g.pause = 1.5; g.bomberT = 1e9;
    }
    g.hud(`Oleada ${g.wave} · Ciudades ${g.cities.filter(c => c.alive).length}`);
  },
  draw(g) {
    g.sky('0', '1', 'p');
    for (let i = 0; i < 70; i++) g.rect((i * 97) % W, (i * 53) % (GY - 80), 2, 2, i % 3 ? '2' : '4');
    g.rect(0, GY, W, H - GY, 'n'); g.rect(0, GY, W, 4, 'N');
    for (const c of g.cities) g.spr('ciudad', c.x, GY - 12, { f: c.alive ? 0 : 1 });
    for (const b of g.bases) { g.spr('bateria', b.x, GY - 12, { t: b.alive ? null : '2' }); if (b.alive) g.txt(b.ammo, b.x, GY + 18, { c: b.ammo ? '5' : 'R' }); }
    for (const m of g.missiles) { g.linea(m.sx, m.sy, m.x, m.y, 'R', 2, 0.5); g.spr('misil', m.x, m.y); }
    for (const m of g.mine) { g.linea(m.sx, m.sy, m.x, m.y, 'c', 2, 0.6); g.rect(m.x - 2, m.y - 2, 4, 4, '5'); g.spr('mira', m.tx, m.ty, { s: 1 }); }
    if (g.bomber) g.spr('bombardero', g.bomber.x, g.bomber.y, { fx: g.bomber.v > 0 });
    for (const e of g.exps) { g.circ(e.x, e.y, e.r, Math.floor(e.t * 20) % 2 ? 'Y' : 'O', 0.85); g.circ(e.x, e.y, e.r * 0.5, '5', 0.8); }
    g.spr('mira', g.mouse.x, g.mouse.y);
    if (g.eligiendo) {
      g.panel(W / 2 - 170, 120, 340, 220, '1');
      g.txt(`Oleada ${g.wave} superada: elegí una mejora`, W / 2, 146, { c: 'Y' });
      const ops = [['Explosión más grande', () => (g.radio *= 1.2)], ['Contramisiles más rápidos', () => (g.velMisil *= 1.3)],
        g.cities.some(c => !c.alive) ? ['Reconstruir una ciudad', () => (g.cities.find(c => !c.alive).alive = true)] : ['+3 de munición', () => (g.municion += 3)]];
      ops.forEach(([t, f], i) => { if (g.boton(t, W / 2 - 150, 170 + i * 52, 300, 40)) { f(); g.sfx('power'); g.wave++; oleada(g); } });
    }
  },
});
