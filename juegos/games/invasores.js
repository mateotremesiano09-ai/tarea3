// Invasores (Phaser, pixel art): formación que acelera cuando quedan menos, escudos destructibles y platillo.
// Rejugable: cada oleada usa una formación distinta (completa, V, tablero, huecos al azar),
// desde la oleada 3 algunos aliens se lanzan en picada, y el platillo suelta disparo doble.
const W = 560, H = 600, TIPOS = ['alienA', 'alienB', 'alienC'], COL = ['m', 'Y', 'G'];
const FORMAS = [() => true, (r, c) => Math.abs(c - 4.5) >= r * 0.8 - 0.5, (r, c) => (r + c) % 2 === 0, () => Math.random() > 0.2];

function oleada(g) {
  g.aliens = [];
  const forma = g.wave === 1 ? FORMAS[0] : g.pick(FORMAS);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) if (forma(r, c)) g.aliens.push({ x: 50 + c * 42, y: 70 + r * 36 + Math.min(g.wave - 1, 5) * 12, t: r < 1 ? 0 : r < 3 ? 1 : 2 });
  g.dir = 1; g.ashots = []; g.stepT = 0; g.picados = [];
}
function golpe(g) {
  g.lives--; g.hitT = 1; g.shake(12); g.sfx('boom'); g.burst(g.jx, H - 38, 'c', 30); g.ashots = []; g.doble = 0;
}

Kit.game({
  w: W, h: H, px: 3, bg: '0',
  controls: '← → mover · Espacio disparar · cuidado con los que bajan en picada',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  medallas: [1500, 5000, 12000],
  init(g) {
    g.jx = W / 2; g.lives = 3; g.wave = 1; g.shots = []; g.ufo = null; g.hitT = 0; g.doble = 0; g.items = [];
    g.shields = [];
    for (let s = 0; s < 4; s++) for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if (!(y > 2 && x > 2 && x < 6)) g.shields.push({ x: 60 + s * 125 + x * 6, y: H - 140 + y * 6, w: 6, h: 6 });
    g.stars = Array.from({ length: 50 }, () => [g.rnd(0, W), g.rnd(0, H)]);
    oleada(g);
  },
  update(g, dt) {
    if (g.hitT > 0) { g.hitT -= dt; return; }
    if (g.down('ArrowLeft', 'a')) g.jx -= 260 * dt;
    if (g.down('ArrowRight', 'd')) g.jx += 260 * dt;
    g.jx = g.clamp(g.jx, 24, W - 24); g.doble = Math.max(0, g.doble - dt);
    if (g.down(' ') && g.shots.length < (g.doble > 0 ? 2 : 1)) { g.shots.push({ x: g.jx + (g.doble > 0 && g.shots.length ? 12 : g.doble > 0 ? -12 : 0), y: H - 50 }); g.sfx('shoot'); }
    for (const s of g.shots) s.y -= 560 * dt;
    g.shots = g.shots.filter(s => s.y > 0);
    const interval = 0.04 + g.aliens.length / 50 * 0.5 / (1 + g.wave * 0.15);
    if ((g.stepT += dt) > interval) {
      g.stepT = 0; g.frame = !g.frame;
      const edge = g.aliens.some(a => !a.pica && ((g.dir > 0 && a.x > W - 40) || (g.dir < 0 && a.x < 40)));
      for (const a of g.aliens) if (!a.pica) edge ? (a.y += 16) : (a.x += 8 * g.dir);
      if (edge) g.dir *= -1;
      g.tone(g.frame ? 90 : 70, 0.05, 'square', 0.03);
    }
    // picada: un alien de la formación baja en zigzag hacia el cañón
    if (g.wave >= 3 && Math.random() < dt * 0.25 * Math.min(3, g.wave - 2) && g.aliens.length > 3) {
      const a = g.pick(g.aliens.filter(a => !a.pica)); if (a) { a.pica = true; a.t0 = g.t; a.x0 = a.x; }
    }
    for (const a of g.aliens) if (a.pica) {
      a.y += (140 + g.wave * 8) * dt; a.x = a.x0 + Math.sin((g.t - a.t0) * 3) * 70 + (g.jx - a.x0) * Math.min(1, (g.t - a.t0) * 0.4);
      if (a.y > H + 20) { a.y = 40; a.pica = false; }
      if (Math.abs(a.x - g.jx) < 24 && Math.abs(a.y - (H - 38)) < 18) { g.aliens.splice(g.aliens.indexOf(a), 1); golpe(g); break; }
    }
    if (Math.random() < dt * (0.8 + g.wave * 0.3) && g.aliens.length) { const a = g.pick(g.aliens); g.ashots.push({ x: a.x, y: a.y + 12 }); }
    for (const s of g.ashots) s.y += 230 * dt;
    if (!g.ufo && Math.random() < dt * 0.06) g.ufo = { x: -30, v: 120 };
    if (g.ufo && (g.ufo.x += g.ufo.v * dt) > W + 40) g.ufo = null;
    for (const it of g.items) { it.y += 120 * dt; if (Math.abs(it.x - g.jx) < 24 && it.y > H - 56 && it.y < H - 20) { it.y = H + 99; g.doble = 12; g.sfx('power'); g.float('disparo doble', g.jx, H - 70, 'Y'); } }
    g.items = g.items.filter(i => i.y < H);
    const hitShield = o => { const i = g.shields.findIndex(b => o.x > b.x && o.x < b.x + b.w && o.y > b.y && o.y < b.y + b.h); if (i >= 0) { g.shields.splice(i, 1); return true; } return false; };
    g.shots = g.shots.filter(s => {
      if (hitShield(s)) return false;
      if (g.ufo && Math.abs(s.x - g.ufo.x) < 24 && Math.abs(s.y - 40) < 12) { g.add(300); g.float('+300', g.ufo.x, 40, 'M'); g.sfx('power'); g.items.push({ x: g.ufo.x, y: 50 }); g.ufo = null; return false; }
      const a = g.aliens.find(a => Math.abs(a.x - s.x) < 16 && Math.abs(a.y - s.y) < 13);
      if (a) { g.aliens.splice(g.aliens.indexOf(a), 1); g.add([30, 20, 10][a.t] * (a.pica ? 3 : 1)); g.burst(a.x, a.y, COL[a.t], 12); g.sfx('hit'); return false; }
      return true;
    });
    g.ashots = g.ashots.filter(s => {
      if (s.y > H || hitShield(s)) return false;
      if (Math.abs(s.x - g.jx) < 20 && s.y > H - 50 && s.y < H - 25) { golpe(g); return false; }
      return true;
    });
    if (g.lives <= 0) return g.over(`Oleada ${g.wave}`);
    if (g.aliens.some(a => !a.pica && a.y > H - 80)) return g.over('Los invasores aterrizaron');
    if (!g.aliens.length) { g.wave++; g.add(500); g.sfx('win'); g.float(`Oleada ${g.wave}`, W / 2, H / 2, 'Y'); oleada(g); }
    g.hud(`Oleada ${g.wave}${g.doble > 0 ? ' · Disparo doble' : ''}`);
  },
  draw(g) {
    g.clear('0');
    for (const [x, y] of g.stars) g.rect(x, y, 2, 2, '2');
    for (const a of g.aliens) g.spr(TIPOS[a.t], a.x, a.y, { f: g.frame ? 1 : 0 });
    for (const b of g.shields) g.spr('escudo', b.x, b.y, { ox: 0, oy: 0 });
    if (g.ufo) g.spr('platillo', g.ufo.x, 40);
    for (const it of g.items) g.spr('estrella', it.x, it.y);
    for (const s of g.shots) g.spr('bala', s.x, s.y, { s: 3 });
    for (const s of g.ashots) g.spr('balaMala', s.x, s.y, { f: 0, fx: Math.floor(g.t * 10) % 2 === 0 });
    if (!(g.hitT > 0 && Math.floor(g.t * 12) % 2)) g.spr('canon', g.jx, H - 38);
    g.rect(0, H - 20, W, 3, 'G');
    for (let i = 0; i < g.lives; i++) g.spr('corazon', 18 + i * 28, H - 8, { s: 2 });
  },
});
