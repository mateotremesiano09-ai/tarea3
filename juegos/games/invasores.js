// Invasores: formación que acelera cuando quedan menos, escudos destructibles por bloques y platillo bonus.
const W = 560, H = 600;
const SPR = [ // sprites 8x6 por fila de alien
  ['00111100', '01111110', '11011011', '11111111', '00100100', '01011010'],
  ['00100100', '00011000', '00111100', '01011010', '11111111', '10100101'],
  ['01000010', '00100100', '01111110', '11011011', '11111111', '01000010'],
];
const COL = ['#ff6b9a', '#ffd84a', '#4ad991'];

function oleada(g) {
  g.aliens = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) g.aliens.push({ x: 50 + c * 42, y: 70 + r * 36 + Math.min(g.wave - 1, 5) * 12, t: r < 1 ? 0 : r < 3 ? 1 : 2 });
  g.dir = 1; g.ashots = []; g.stepT = 0;
}

Kit.game({
  w: W, h: H, bg: '#070814',
  controls: '← → mover · Espacio disparar',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  init(g) {
    g.px = W / 2; g.lives = 3; g.wave = 1; g.shot = null; g.ufo = null; g.hitT = 0;
    g.shields = [];
    for (let s = 0; s < 4; s++) for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if (!(y > 2 && x > 2 && x < 6)) g.shields.push({ x: 60 + s * 125 + x * 6, y: H - 140 + y * 6, w: 6, h: 6 });
    oleada(g);
  },
  update(g, dt) {
    if (g.hitT > 0) { g.hitT -= dt; return; }
    if (g.down('ArrowLeft', 'a')) g.px -= 260 * dt;
    if (g.down('ArrowRight', 'd')) g.px += 260 * dt;
    g.px = g.clamp(g.px, 20, W - 20);
    if (g.down(' ') && !g.shot) { g.shot = { x: g.px, y: H - 50 }; g.sfx('shoot'); }
    if (g.shot && (g.shot.y -= 560 * dt) < 0) g.shot = null;
    // formación: se mueve en pasos discretos, más rápido con menos aliens
    const interval = 0.04 + g.aliens.length / 50 * 0.5 / (1 + g.wave * 0.15);
    if ((g.stepT += dt) > interval) {
      g.stepT = 0; g.frame = !g.frame;
      const edge = g.aliens.some(a => (g.dir > 0 && a.x > W - 40) || (g.dir < 0 && a.x < 40));
      for (const a of g.aliens) edge ? (a.y += 16) : (a.x += 8 * g.dir);
      if (edge) g.dir *= -1;
      g.tone(g.frame ? 90 : 70, 0.05, 'square', 0.03);
    }
    if (Math.random() < dt * (0.8 + g.wave * 0.3) && g.aliens.length) {
      const a = g.pick(g.aliens); g.ashots.push({ x: a.x, y: a.y + 10 });
    }
    for (const s of g.ashots) s.y += 230 * dt;
    if (!g.ufo && Math.random() < dt * 0.06) g.ufo = { x: -30, v: 120 };
    if (g.ufo && (g.ufo.x += g.ufo.v * dt) > W + 40) g.ufo = null;
    // colisiones
    const hitShield = o => { const i = g.shields.findIndex(b => o.x > b.x && o.x < b.x + b.w && o.y > b.y && o.y < b.y + b.h); if (i >= 0) { g.shields.splice(i, 1); return true; } return false; };
    if (g.shot) {
      if (hitShield(g.shot)) g.shot = null;
      else if (g.ufo && Math.abs(g.shot.x - g.ufo.x) < 22 && Math.abs(g.shot.y - 40) < 12) { g.add(300); g.float('+300', g.ufo.x, 40, '#ff6bff'); g.sfx('power'); g.ufo = null; g.shot = null; }
      else {
        const a = g.aliens.find(a => Math.abs(a.x - g.shot.x) < 16 && Math.abs(a.y - g.shot.y) < 12);
        if (a) { g.aliens.splice(g.aliens.indexOf(a), 1); g.add([30, 20, 10][a.t]); g.burst(a.x, a.y, COL[a.t], 12); g.sfx('hit'); g.shot = null; }
      }
    }
    g.ashots = g.ashots.filter(s => {
      if (s.y > H || hitShield(s)) return false;
      if (Math.abs(s.x - g.px) < 18 && s.y > H - 50 && s.y < H - 25) {
        g.lives--; g.hitT = 1; g.shake(12); g.sfx('boom'); g.burst(g.px, H - 38, '#7fd4ff', 30);
        g.ashots = []; return false;
      }
      return true;
    });
    if (g.lives <= 0) return g.over(`Oleada ${g.wave}`);
    if (g.aliens.some(a => a.y > H - 80)) return g.over('Los invasores aterrizaron');
    if (!g.aliens.length) { g.wave++; g.add(500); g.sfx('win'); oleada(g); }
    g.hud(`Oleada ${g.wave} · Vidas ${g.lives}`);
  },
  draw(g) {
    g.clear();
    for (const a of g.aliens) {
      const spr = SPR[a.t];
      for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) {
        const row = g.frame && y === 5 ? spr[y].split('').reverse().join('') : spr[y];
        if (row[x] === '1') g.box(a.x - 12 + x * 3, a.y - 9 + y * 3, 3, 3, COL[a.t]);
      }
    }
    for (const b of g.shields) g.box(b.x, b.y, b.w, b.h, '#3fbf6a');
    if (g.ufo) { g.rrect(g.ufo.x - 20, 34, 40, 12, 6, '#ff6bff'); g.rrect(g.ufo.x - 9, 28, 18, 8, 4, '#ffb3ff'); }
    if (g.shot) g.box(g.shot.x - 1.5, g.shot.y, 3, 12, '#fff');
    for (const s of g.ashots) g.box(s.x - 1.5, s.y, 3, 10, '#ff7a5a');
    if (!(g.hitT > 0 && Math.floor(g.t * 12) % 2)) {
      g.box(g.px - 18, H - 38, 36, 10, '#7fd4ff'); g.box(g.px - 4, H - 46, 8, 8, '#7fd4ff');
    }
    g.box(0, H - 20, W, 2, '#3fbf6a');
  },
});
