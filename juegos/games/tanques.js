// Tanques (Phaser, pixel art): terreno como mapa de alturas, cráteres al explotar, viento, y CPU que apunta simulando tiros.
// Rejugable: tres armas con munición limitada por ronda (normal, triple y excavadora), terreno distinto cada ronda
// y la CPU afina la puntería a medida que avanzás.
const W = 800, H = 450, GRAV = 260, R = 32, COL = 4;
const ARMAS = [
  { n: 'Normal', r: R, dmg: 45, balas: Infinity },
  { n: 'Triple', r: 22, dmg: 25, balas: 2 },
  { n: 'Excavadora', r: 60, dmg: 20, balas: 2 },
];

function terreno(g) {
  const a = g.rnd(0, 6), b = g.rnd(0, 6), alto = g.rnd(20, 60);
  g.ground = Array.from({ length: W }, (_, x) => H * 0.62 + Math.sin(x / 90 + a) * alto + Math.sin(x / 37 + b) * 18 + Math.sin(x / 200) * 30);
}
const suelo = (g, x) => g.ground[Math.max(0, Math.min(W - 1, Math.round(x)))];
function simular(g, x, y, ang, pow, cb) {
  let vx = Math.cos(ang) * pow, vy = -Math.sin(ang) * pow;
  for (let i = 0; i < 2000; i++) {
    const h = 1 / 60; vx += g.wind * h; vy += GRAV * h; x += vx * h; y += vy * h;
    if (cb && cb(x, y) === false) return null;
    if (x < 0 || x >= W) return { x, y, out: true };
    if (y >= suelo(g, x)) return { x, y };
  }
  return null;
}
function ronda(g) {
  terreno(g);
  g.me = { x: g.ri(60, 160), hp: 100, ang: 0.8, pow: 300 }; g.cpu = { x: W - g.ri(60, 160), hp: 100, ang: Math.PI - 0.8, pow: 300 };
  g.turn = 'me'; g.shots = []; g.wind = g.rnd(-60, 60); g.cpuErr = Math.max(25, 90 - g.round * 12);
  g.arma = 0; g.balas = ARMAS.map(a => a.balas);
  g.nubes = Array.from({ length: 4 }, () => ({ x: g.rnd(0, W), y: g.rnd(20, 140), s: g.rnd(2, 4) }));
}
function explotar(g, x, y, arma) {
  const r = arma.r;
  g.sfx('boom'); g.shake(r / 3); g.burst(x, y, 'O', 30, 220);
  for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(W, x + r); i++) {
    const d = Math.sqrt(r * r - (i - x) ** 2);
    if (g.ground[i] < y + d) g.ground[i] = Math.max(g.ground[i], Math.min(H - 5, y + d));
  }
  for (const t of [g.me, g.cpu]) {
    const d = Math.hypot(t.x - x, suelo(g, t.x) - 8 - y), alc = Math.max(r, R) * 1.6;
    if (d < alc) { const dmg = Math.round(arma.dmg * (1 - d / alc)); if (dmg <= 0) continue; t.hp -= dmg; g.float('-' + dmg, t.x, suelo(g, t.x) - 40, 'R'); if (t === g.cpu) g.add(dmg); }
  }
}
function disparar(g, t, arma) {
  const y = suelo(g, t.x) - 14, desv = arma.n === 'Triple' ? [-0.08, 0, 0.08] : [0];
  for (const d of desv) g.shots.push({ x: t.x, y, vx: Math.cos(t.ang + d) * t.pow, vy: -Math.sin(t.ang + d) * t.pow, arma });
  g.sfx('shoot');
}

Kit.game({
  w: W, h: H, px: 2, bg: 'C', medallas: [300, 800, 1500],
  controls: '← → ángulo · ↑ ↓ potencia · 1 2 3 arma · Espacio disparar',
  pad: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '],
  init(g) { g.round = 1; ronda(g); },
  update(g, dt) {
    for (const n of g.nubes) { n.x += g.wind * 0.1 * dt; if (n.x > W + 40) n.x = -40; if (n.x < -40) n.x = W + 40; }
    if (g.shots.length) {
      for (const s of g.shots) {
        s.vx += g.wind * dt; s.vy += GRAV * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x < 0 || s.x >= W) s.fin = true;
        else if (s.y >= suelo(g, s.x)) { explotar(g, s.x, s.y, s.arma); s.fin = true; }
      }
      g.shots = g.shots.filter(s => !s.fin);
      if (!g.shots.length) fin(g);
      return;
    }
    if (g.waitT > 0) { g.waitT -= dt; if (g.waitT <= 0) dispararCPU(g); return; }
    if (g.turn !== 'me') return;
    const m = g.me;
    if (g.down('ArrowLeft', 'a')) m.ang = Math.min(Math.PI - 0.05, m.ang + 1.2 * dt);
    if (g.down('ArrowRight', 'd')) m.ang = Math.max(0.05, m.ang - 1.2 * dt);
    if (g.down('ArrowUp', 'w')) m.pow = Math.min(520, m.pow + 160 * dt);
    if (g.down('ArrowDown', 's')) m.pow = Math.max(80, m.pow - 160 * dt);
    for (let i = 0; i < 3; i++) if (g.hit(String(i + 1)) && g.balas[i] > 0) { g.arma = i; g.sfx('click'); }
    if (g.hit(' ')) {
      const a = ARMAS[g.arma]; disparar(g, m, a); g.turn = 'cpu';
      if (--g.balas[g.arma] <= 0) g.arma = 0;
    }
    g.hud(`Ronda ${g.round} · Ángulo ${Math.round(m.ang * 57.3)}° · Potencia ${Math.round(m.pow)}`);
  },
  draw(g) {
    g.sky('b', 'C', '5');
    g.circ(680, 70, 26, 'Y', 0.8);
    for (const n of g.nubes) g.spr('nube', n.x, n.y, { s: n.s, a: 0.85 });
    const gr = g.gfx();
    gr.fillStyle(g.color('4')[0], 0.6).beginPath().moveTo(0, H);
    for (let x = 0; x <= W; x += 40) gr.lineTo(x, 220 + Math.sin(x / 70) * 30 + Math.sin(x / 23) * 10);
    gr.lineTo(W, H).closePath().fillPath();
    // terreno: columnas de tierra texturada con borde de pasto
    for (let x = 0; x < W; x += COL) { const y = Math.round(g.ground[x]); g.mosaico('tierra', x, y, COL, H - y, { s: 2, dx: x / 2, dy: y / 2 }); }
    for (let x = 0; x < W; x += COL) g.spr('pasto', x, Math.round(g.ground[x]) - 2, { ox: 0, oy: 0.5, sx: COL / 8, sy: 2 });
    for (const [t, key, dir] of [[g.me, 'tanqueAzul', 0], [g.cpu, 'tanqueRojo', 1]]) {
      const y = suelo(g, t.x) - 4, iz = suelo(g, t.x - 12), de = suelo(g, t.x + 12), incl = Math.atan2(de - iz, 24);
      g.linea(t.x, y - 10, t.x + Math.cos(t.ang) * 22, y - 10 - Math.sin(t.ang) * 22, '0', 5);
      g.linea(t.x, y - 10, t.x + Math.cos(t.ang) * 21, y - 10 - Math.sin(t.ang) * 21, '3', 2);
      g.spr(key, t.x, y + 4, { oy: 1, s: 2, fx: !!dir, r: incl });
      g.rect(t.x - 20, y - 40, 40, 6, '0'); g.rect(t.x - 19, y - 39, 38 * Math.max(0, t.hp) / 100, 4, t.hp > 40 ? 'G' : 'R');
    }
    for (const s of g.shots) g.spr('bala', s.x, s.y, { s: 2 });
    if (g.turn === 'me' && !g.shots.length) {
      const y = suelo(g, g.me.x) - 14;
      let i = 0; simular(g, g.me.x, y, g.me.ang, g.me.pow, (x, yy) => { if (i++ % 6 === 0 && i < 60) g.rect(x - 1, yy - 1, 3, 3, '0', 0.4); return i < 60; });
    }
    g.txt(`Viento ${g.wind > 0 ? '→' : '←'} ${Math.abs(Math.round(g.wind))}`, W / 2, 20, { c: '0', sombra: false });
    g.rect(W / 2 - 50, 32, 100, 4, '0', 0.2); g.rect(Math.min(W / 2, W / 2 + g.wind * 50 / 60), 32, Math.abs(g.wind * 50 / 60), 4, '1');
    ARMAS.forEach((a, i) => {
      const x = 8 + i * 104, sel = g.arma === i, quedan = g.balas[i];
      g.panel(x, H - 30, 98, 22, sel ? 'b' : quedan > 0 ? '2' : '1');
      g.txt(`${i + 1} ${a.n}${quedan === Infinity ? '' : ' ×' + quedan}`, x + 49, H - 18, { c: quedan > 0 ? '5' : '3', s: 1 });
    });
    if (g.turn === 'cpu' && !g.shots.length) g.txt('Turno de la CPU...', W / 2, 60, { c: '0', sombra: false });
  },
});

function fin(g) {
  if (g.cpu.hp <= 0) { g.add(100); g.sfx('win'); g.float('¡Ronda ganada!', W / 2, H / 2, 'Y'); g.round++; return ronda(g); }
  if (g.me.hp <= 0) return g.over(`Ganaste ${g.round - 1} rondas`);
  if (g.turn === 'cpu') g.waitT = 0.8;
  else g.wind = g.clamp(g.wind + g.rnd(-15, 15), -80, 80);
}
function dispararCPU(g) {
  // busca el mejor (ángulo, potencia) simulando, y le suma error que baja con las rondas
  const c = g.cpu, y = suelo(g, c.x) - 14;
  let best = null;
  for (let a = 1.75; a < 3.0; a += 0.05) for (let p = 150; p <= 520; p += 15) {
    const r = simular(g, c.x, y, a, p);
    if (!r || r.out) continue;
    const d = Math.abs(r.x - g.me.x);
    if (!best || d < best.d) best = { a, p, d };
  }
  if (!best) best = { a: 2.3, p: 300 };
  c.ang = best.a; c.pow = best.p + g.rnd(-g.cpuErr, g.cpuErr) * 0.6;
  disparar(g, c, ARMAS[0]);
  g.turn = 'me';
  g.wind = g.clamp(g.wind + g.rnd(-15, 15), -80, 80);
}
