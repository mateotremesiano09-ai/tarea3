// Cruzar la Calle (Phaser, pixel art): saltos por casilla, autos y troncos que te arrastran, 5 metas por nivel.
// Rejugable: cada nivel arma carriles nuevos (velocidad, sentido, autos o camiones, largo de troncos)
// y aparece una mosca en alguna meta libre que da bonus si llegás mientras está.
const T = 40, CW = 13, CH = 13, W = CW * T, H = CH * T + 30;
const GOALS = [1, 4, 6, 8, 11], COLORES = ['R', 'Y', 'c', 'P', 'O', 'L', 'M'];

function carriles(g) {
  const v = 1 + (g.level - 1) * 0.15;
  g.lanes = [];
  for (let y = 1; y <= 5; y++) {
    const dir = g.lanes.length % 2 ? -1 : 1, len = g.ri(2, 4);
    g.lanes.push({ y, kind: 'log', sp: dir * g.rnd(45, 90) * v, len, w: len * T, gap: g.ri(len + 1, len + 3) });
  }
  for (let y = 7; y <= 11; y++) {
    const dir = g.pick([-1, 1]), camion = Math.random() < 0.3 + g.level * 0.05;
    g.lanes.push({ y, kind: 'car', camion, sp: dir * g.rnd(55, 125) * v, w: camion ? 88 : 48, gap: g.ri(3, 6) });
  }
  for (const l of g.lanes) {
    l.objs = [];
    for (let x = -T * 2; x < W + T * 6; x += l.w + l.gap * T * g.rnd(0.8, 1.2)) l.objs.push({ x, c: g.pick(COLORES) });
  }
  g.mosca = null; g.moscaT = g.rnd(3, 8);
}
function respawn(g) { g.f = { x: 6 * T, y: 12 }; g.timer = 30; g.maxY = 12; g.salto = 0; }
function morir(g, msg) {
  g.lives--; g.sfx('hit'); g.shake(10); g.burst(g.f.x + T / 2, g.f.y * T + T / 2, 'G', 20);
  if (g.lives <= 0) return g.over(msg + ` · Nivel ${g.level}`);
  g.float(msg, W / 2, H / 2, '5');
  respawn(g);
}

Kit.game({
  w: W, h: H, px: 2, bg: '0',
  controls: 'Flechas o WASD para saltar de a una casilla · llegá a las 5 metas · la mosca da bonus',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  medallas: [1500, 4000, 9000],
  init(g) { g.level = 1; g.lives = 3; g.filled = new Set(); carriles(g); respawn(g); },
  update(g, dt) {
    const f = g.f;
    g.salto = Math.max(0, g.salto - dt);
    const mv = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    for (const k in mv) if (g.hit(k)) {
      const nx = f.x + mv[k][0] * T, ny = f.y + mv[k][1];
      if (nx >= -T / 2 && nx <= W - T / 2 && ny >= 0 && ny <= 12) { f.x = nx; f.y = ny; f.dir = mv[k]; g.salto = 0.12; g.sfx('jump'); if (ny < g.maxY) { g.maxY = ny; g.add(10); } }
    }
    for (const l of g.lanes) {
      const span = W + T * 8 + l.w;
      for (const o of l.objs) { o.x += l.sp * dt; if (l.sp > 0 && o.x > W + T * 2) o.x -= span; if (l.sp < 0 && o.x < -l.w - T * 2) o.x += span; }
    }
    if ((g.moscaT -= dt) <= 0) {
      const libres = GOALS.filter(c => !g.filled.has(c));
      g.mosca = libres.length ? { c: g.pick(libres), t: 6 } : null; g.moscaT = g.rnd(8, 14);
    }
    if (g.mosca && (g.mosca.t -= dt) <= 0) g.mosca = null;
    const lane = g.lanes.find(l => l.y === f.y), x1 = f.x + 8, x2 = f.x + T - 8, cx = f.x + T / 2;
    if (lane && lane.kind === 'car' && lane.objs.some(o => x2 > o.x + 4 && x1 < o.x + lane.w - 4)) return morir(g, 'Te atropellaron');
    if (lane && lane.kind === 'log') {
      if (!lane.objs.some(o => cx > o.x && cx < o.x + lane.w)) return morir(g, 'Caíste al agua');
      f.x += lane.sp * dt;
      if (f.x < -T / 2 || f.x > W - T / 2) return morir(g, 'El río te llevó');
    }
    if (f.y === 0) {
      const slot = GOALS.find(c => Math.abs(cx - (c * T + T / 2)) < T * 0.6);
      if (slot === undefined || g.filled.has(slot)) return morir(g, 'No era una meta libre');
      g.filled.add(slot); g.add(100 + Math.floor(g.timer) * 5); g.sfx('coin'); g.burst(slot * T + T / 2, T / 2, 'L', 20);
      if (g.mosca && g.mosca.c === slot) { g.add(200); g.float('+200 mosca', slot * T + T / 2, T + 10, 'C'); g.sfx('power'); g.mosca = null; }
      if (g.filled.size === 5) { g.level++; g.add(500); g.sfx('win'); g.filled.clear(); carriles(g); g.float(`Nivel ${g.level}`, W / 2, H / 2, 'Y'); }
      respawn(g);
    }
    if ((g.timer -= dt) <= 0) return morir(g, 'Se acabó el tiempo');
    g.hud(`Nivel ${g.level} · Vidas ${g.lives}`);
  },
  draw(g) {
    const af = Math.floor(g.t * 2) % 2;
    for (let x = 0; x < W; x += T) {
      g.spr('agua', x, 0, { ox: 0, oy: 0, f: af });
      for (let y = 1; y <= 5; y++) g.spr('agua', x, y * T, { ox: 0, oy: 0, f: (af + y) % 2 });
      g.spr('vereda', x, 6 * T, { ox: 0, oy: 0 }); g.spr('vereda', x, 12 * T, { ox: 0, oy: 0 });
      for (let y = 7; y <= 11; y++) g.spr('calle', x, y * T, { ox: 0, oy: 0, fy: y === 11 });
    }
    for (const c of GOALS) { g.spr('nenufar', c * T + T / 2, T / 2); if (g.filled.has(c)) g.spr('rana', c * T + T / 2, T / 2, { t: 'Y' }); }
    if (g.mosca) g.spr('mosca', g.mosca.c * T + T / 2, T / 2 + Math.sin(g.t * 9) * 3, { f: Math.floor(g.t * 12) % 2 });
    for (const l of g.lanes) for (const o of l.objs) {
      const y = l.y * T + T / 2;
      if (l.kind === 'log') { for (let i = 0; i < l.len; i++) g.spr('tronco', o.x + i * T, y - 12, { ox: 0, oy: 0, f: i === 0 ? 0 : i === l.len - 1 ? 2 : 1 }); }
      else g.spr(l.camion ? 'camion' : 'auto', o.x + l.w / 2, y, { t: l.camion ? null : o.c, fx: l.sp < 0 });
    }
    const f = g.f, ang = f.dir ? Math.atan2(f.dir[1], f.dir[0]) + Math.PI / 2 : 0;
    g.spr('rana', f.x + T / 2, f.y * T + T / 2, { f: g.salto > 0 ? 1 : 0, r: ang });
    g.rect(0, CH * T, W, 30, '0');
    g.rect(4, CH * T + 8, (W - 8) * Math.max(0, g.timer / 30), 14, g.timer < 8 ? 'R' : 'G');
    for (let i = 0; i < g.lives; i++) g.spr('corazon', W - 20 - i * 22, CH * T + 15);
  },
});
