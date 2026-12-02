// Roca Espacial (Phaser, pixel art): nave con inercia, el mundo "envuelve" en los bordes, rocas en 3 tamaños.
// Rejugable: desde la oleada 2 aparece un ovni que dispara, las rocas grandes pueden soltar bonus
// (escudo / disparo triple) y Shift hace un salto al hiperespacio (arriesgado: aparecés en cualquier lado).
const W = 640, H = 480, RADIO = [0, 10, 20, 29], SPR = [null, 'rocaS', 'rocaM', 'rocaG'];
const wrap = o => { o.x = (o.x + W) % W; o.y = (o.y + H) % H; };

function roca(g, x, y, size) {
  const a = g.rnd(0, 6.28), sp = g.rnd(30, 70) * (4 - size) * 0.7 * (1 + g.wave * 0.05);
  return { x, y, size, r: RADIO[size], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: g.rnd(0, 6.28), vr: g.rnd(-1, 1) };
}
function oleada(g) {
  g.rocks = [];
  for (let i = 0; i < 3 + g.wave; i++) {
    let x, y; do { x = g.rnd(0, W); y = g.rnd(0, H); } while (g.dist(x, y, g.ship.x, g.ship.y) < 150);
    g.rocks.push(roca(g, x, y, 3));
  }
  g.ovniT = g.wave >= 2 ? g.rnd(6, 12) : 1e9;
}
function morir(g) {
  const s = g.ship;
  if (s.escudo > 0) { s.escudo = 0; s.inv = 1.5; g.sfx('hit'); g.float('escudo roto', s.x, s.y - 20, 'c'); return; }
  g.lives--; g.shake(14); g.sfx('boom'); g.burst(s.x, s.y, 'c', 30, 220); g.triple = 0;
  if (g.lives <= 0) return g.over(`Llegaste a la oleada ${g.wave}`);
  Object.assign(s, { x: W / 2, y: H / 2, vx: 0, vy: 0, inv: 2.5 });
}

Kit.game({
  w: W, h: H, px: 3, bg: '0',
  controls: '← → girar · ↑ acelerar · Espacio disparar · Shift hiperespacio',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowRight', ' '],
  medallas: [3000, 10000, 25000],
  init(g) {
    g.ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, inv: 2, escudo: 0 };
    g.shots = []; g.malas = []; g.items = []; g.lives = 3; g.wave = 1; g.cool = 0; g.triple = 0; g.ovni = null; g.hiper = 0;
    g.stars = Array.from({ length: 70 }, () => [g.rnd(0, W), g.rnd(0, H), g.ri(1, 3)]);
    oleada(g);
  },
  update(g, dt) {
    const s = g.ship;
    if (g.down('ArrowLeft', 'a')) s.a -= 4.2 * dt;
    if (g.down('ArrowRight', 'd')) s.a += 4.2 * dt;
    g.thrust = g.down('ArrowUp', 'w');
    if (g.thrust) { s.vx += Math.cos(s.a) * 260 * dt; s.vy += Math.sin(s.a) * 260 * dt; }
    s.vx *= 0.992; s.vy *= 0.992; s.x += s.vx * dt; s.y += s.vy * dt; wrap(s);
    s.inv -= dt; g.cool -= dt; g.triple = Math.max(0, g.triple - dt); g.hiper -= dt;
    if (g.hit('Shift') && g.hiper <= 0) { g.burst(s.x, s.y, 'c', 12); s.x = g.rnd(30, W - 30); s.y = g.rnd(30, H - 30); s.vx = s.vy = 0; g.hiper = 3; g.sfx('power'); s.inv = Math.max(s.inv, 0.3); }
    if (g.down(' ') && g.cool <= 0 && g.shots.length < 12) {
      g.cool = 0.18; g.sfx('shoot');
      for (const da of g.triple > 0 ? [-0.18, 0, 0.18] : [0]) { const a = s.a + da; g.shots.push({ x: s.x + Math.cos(a) * 16, y: s.y + Math.sin(a) * 16, vx: s.vx + Math.cos(a) * 480, vy: s.vy + Math.sin(a) * 480, t: 1 }); }
    }
    for (const b of g.shots) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; wrap(b); }
    for (const r of g.rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; wrap(r); }
    // ovni: cruza la pantalla zigzagueando y dispara hacia la nave
    if ((g.ovniT -= dt) <= 0 && !g.ovni) { const izq = Math.random() < 0.5; g.ovni = { x: izq ? -20 : W + 20, y: g.rnd(60, H - 60), vx: izq ? 90 : -90, fuego: 1.2 }; g.ovniT = g.rnd(10, 18); }
    if (g.ovni) {
      const o = g.ovni; o.x += o.vx * dt; o.y += Math.sin(g.t * 2) * 40 * dt;
      if ((o.fuego -= dt) <= 0) { o.fuego = Math.max(0.7, 1.6 - g.wave * 0.1); const a = Math.atan2(s.y - o.y, s.x - o.x) + g.rnd(-0.25, 0.25); g.malas.push({ x: o.x, y: o.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, t: 2.5 }); g.sfx('shoot'); }
      if (o.x < -40 || o.x > W + 40) g.ovni = null;
      else for (const b of g.shots) if (b.t > 0 && g.dist(b.x, b.y, o.x, o.y) < 22) { b.t = 0; g.add(500); g.float('+500', o.x, o.y, 'M'); g.burst(o.x, o.y, 'P', 24); g.sfx('boom'); g.ovni = null; break; }
      if (g.ovni && s.inv <= 0 && g.dist(s.x, s.y, o.x, o.y) < 26) { g.ovni = null; morir(g); if (!g.playing) return; }
    }
    for (const b of g.malas) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; if (b.t > 0 && s.inv <= 0 && g.dist(b.x, b.y, s.x, s.y) < 12) { b.t = 0; morir(g); if (!g.playing) return; } }
    g.malas = g.malas.filter(b => b.t > 0 && b.x > -10 && b.x < W + 10 && b.y > -10 && b.y < H + 10);
    const nuevas = [];
    for (const r of g.rocks) {
      for (const b of g.shots) if (b.t > 0 && g.dist(b.x, b.y, r.x, r.y) < r.r) {
        b.t = 0; r.dead = true; g.add([0, 100, 50, 20][r.size]); g.sfx('boom'); g.burst(r.x, r.y, '4', 14);
        if (r.size > 1) nuevas.push(roca(g, r.x, r.y, r.size - 1), roca(g, r.x, r.y, r.size - 1));
        if (r.size === 3 && Math.random() < 0.15) g.items.push({ x: r.x, y: r.y, tipo: g.pick(['escudo', 'triple']), t: 8 });
        break;
      }
      if (!r.dead && s.inv <= 0 && g.dist(s.x, s.y, r.x, r.y) < r.r + 9) { r.dead = r.size === 1; morir(g); if (!g.playing) return; }
    }
    for (const it of g.items) {
      it.t -= dt;
      if (g.dist(it.x, it.y, s.x, s.y) < 22) { it.t = 0; g.sfx('power'); g.float(it.tipo, it.x, it.y - 16, 'Y'); if (it.tipo === 'escudo') s.escudo = 1; else g.triple = 10; }
    }
    g.items = g.items.filter(i => i.t > 0);
    g.rocks = g.rocks.filter(r => !r.dead).concat(nuevas);
    g.shots = g.shots.filter(b => b.t > 0);
    if (!g.rocks.length) { g.wave++; g.sfx('power'); g.float(`Oleada ${g.wave}`, W / 2, H / 2 - 40, 'Y'); oleada(g); s.inv = 2; }
    g.hud(`Oleada ${g.wave}${g.triple > 0 ? ' · Triple' : ''}${g.hiper > 0 ? '' : ' · Hiperespacio listo'}`);
  },
  draw(g) {
    g.clear('0');
    for (const [x, y, b] of g.stars) g.rect(x, y, b, b, b > 2 ? '4' : '2');
    for (const r of g.rocks) g.spr(SPR[r.size], r.x, r.y, { r: r.rot });
    for (const it of g.items) if (it.t > 2 || Math.floor(g.t * 8) % 2) { g.spr('item', it.x, it.y, { t: it.tipo === 'escudo' ? 'c' : 'O', s: 2 }); g.txt(it.tipo === 'escudo' ? 'E' : '3', it.x, it.y, { s: 2, c: '0', sombra: false }); }
    if (g.ovni) g.spr('ovni', g.ovni.x, g.ovni.y);
    for (const b of g.shots) g.spr('bala', b.x, b.y, { s: 2 });
    for (const b of g.malas) g.spr('balaOvni', b.x, b.y, { s: 2 });
    const s = g.ship;
    if (!(s.inv > 0 && Math.floor(g.t * 10) % 2)) {
      g.spr('nave', s.x, s.y, { r: s.a, f: g.thrust && Math.floor(g.t * 20) % 2 ? 1 : 0 });
      if (s.escudo > 0) g.circ(s.x, s.y, 22, 'c', 0.25 + Math.sin(g.t * 8) * 0.1);
    }
    for (let i = 0; i < g.lives; i++) g.spr('corazon', 16 + i * 26, 16);
  },
});
