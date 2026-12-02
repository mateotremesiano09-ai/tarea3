// Tanques: terreno como mapa de alturas, cráteres al explotar, viento, y CPU que apunta simulando tiros.
const W = 800, H = 450, GRAV = 260, R = 32;

function terreno(g) {
  const a = g.rnd(0, 6), b = g.rnd(0, 6);
  g.ground = Array.from({ length: W }, (_, x) => H * 0.62 + Math.sin(x / 90 + a) * 40 + Math.sin(x / 37 + b) * 18 + Math.sin(x / 200) * 30);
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
  g.me = { x: 90, hp: 100, ang: 0.8, pow: 300 }; g.cpu = { x: W - 90, hp: 100, ang: Math.PI - 0.8, pow: 300 };
  g.turn = 'me'; g.shot = null; g.wind = g.rnd(-60, 60); g.cpuErr = Math.max(25, 90 - g.round * 12);
}
function explotar(g, x, y) {
  g.sfx('boom'); g.shake(12); g.burst(x, y, '#ffae3c', 30, 220);
  for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(W, x + R); i++) {
    const d = Math.sqrt(R * R - (i - x) ** 2);
    if (g.ground[i] < y + d) g.ground[i] = Math.max(g.ground[i], Math.min(H - 5, y + d));
  }
  for (const t of [g.me, g.cpu]) {
    const d = Math.hypot(t.x - x, suelo(g, t.x) - 8 - y);
    if (d < R * 1.6) { const dmg = Math.round(45 * (1 - d / (R * 1.6))); t.hp -= dmg; g.float('-' + dmg, t.x, suelo(g, t.x) - 40, '#ff6b6b'); if (t === g.cpu) g.add(dmg); }
  }
}

Kit.game({
  w: W, h: H, bg: '#8ecbff',
  controls: '← → ángulo · ↑ ↓ potencia · Espacio disparar',
  pad: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '],
  init(g) { g.round = 1; ronda(g); },
  update(g, dt) {
    if (g.shot) {
      const s = g.shot, h = dt;
      s.vx += g.wind * h; s.vy += GRAV * h; s.x += s.vx * h; s.y += s.vy * h;
      if (s.x < 0 || s.x >= W) { g.shot = null; fin(g); }
      else if (s.y >= suelo(g, s.x)) { explotar(g, s.x, s.y); g.shot = null; fin(g); }
      return;
    }
    if (g.waitT > 0) { g.waitT -= dt; if (g.waitT <= 0) dispararCPU(g); return; }
    if (g.turn !== 'me') return;
    const m = g.me;
    if (g.down('ArrowLeft', 'a')) m.ang = Math.min(Math.PI - 0.05, m.ang + 1.2 * dt);
    if (g.down('ArrowRight', 'd')) m.ang = Math.max(0.05, m.ang - 1.2 * dt);
    if (g.down('ArrowUp', 'w')) m.pow = Math.min(520, m.pow + 160 * dt);
    if (g.down('ArrowDown', 's')) m.pow = Math.max(80, m.pow - 160 * dt);
    if (g.hit(' ')) { const y = suelo(g, m.x) - 14; g.shot = { x: m.x, y, vx: Math.cos(m.ang) * m.pow, vy: -Math.sin(m.ang) * m.pow }; g.turn = 'cpu'; g.sfx('shoot'); }
    g.hud(`Ronda ${g.round} · Ángulo ${Math.round(m.ang * 57.3)}° · Potencia ${Math.round(m.pow)}`);
  },
  draw(g, k) {
    g.sky('#4f9be0', '#cfe8ff');
    g.circle(680, 70, 30, '#fff3b0');
    k.fillStyle = '#9db7cf'; k.beginPath(); k.moveTo(0, H); for (let x = 0; x <= W; x += 40) k.lineTo(x, 220 + Math.sin(x / 70) * 30 + Math.sin(x / 23) * 10); k.lineTo(W, H); k.fill();
    k.fillStyle = '#6b4a2b'; k.beginPath(); k.moveTo(0, H);
    for (let x = 0; x < W; x += 2) k.lineTo(x, g.ground[x]);
    k.lineTo(W, H); k.fill();
    k.strokeStyle = '#5cb85c'; k.lineWidth = 6; k.beginPath(); for (let x = 0; x < W; x += 2) x ? k.lineTo(x, g.ground[x] + 3) : k.moveTo(x, g.ground[x] + 3); k.stroke();
    for (const [t, c] of [[g.me, '#2b5bd7'], [g.cpu, '#d7392b']]) {
      const y = suelo(g, t.x) - 8;
      g.line(t.x, y - 4, t.x + Math.cos(t.ang) * 22, y - 4 - Math.sin(t.ang) * 22, '#222', 5);
      g.rrect(t.x - 16, y - 8, 32, 14, 5, c); g.box(t.x - 18, y + 4, 36, 6, '#333');
      g.box(t.x - 20, y - 34, 40, 5, '#400'); g.box(t.x - 20, y - 34, 40 * Math.max(0, t.hp) / 100, 5, '#4f4');
    }
    if (g.shot) g.circle(g.shot.x, g.shot.y, 4, '#222');
    if (g.turn === 'me' && !g.shot) {
      const y = suelo(g, g.me.x) - 14;
      let i = 0; simular(g, g.me.x, y, g.me.ang, g.me.pow, (x, yy) => { if (i++ % 6 === 0 && i < 60) g.circle(x, yy, 2, 'rgba(0,0,0,.35)'); return i < 60; });
    }
    g.text(`Viento ${g.wind > 0 ? '→' : '←'} ${Math.abs(Math.round(g.wind))}`, W / 2, 20, 15, '#123');
    g.box(W / 2 - 50, 32, 100, 4, 'rgba(0,0,0,.2)'); g.box(W / 2, 32, g.wind * 50 / 60, 4, '#123');
    if (g.turn === 'cpu' && !g.shot) g.text('Turno de la CPU...', W / 2, 60, 16, '#123');
  },
});

function fin(g) {
  if (g.cpu.hp <= 0) { g.add(100); g.sfx('win'); g.round++; return ronda(g); }
  if (g.me.hp <= 0) return g.over(`Ganaste ${g.round - 1} rondas`);
  if (g.turn === 'cpu') g.waitT = 0.8;
  else { g.wind = g.clamp(g.wind + g.rnd(-15, 15), -80, 80); }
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
  g.shot = { x: c.x, y, vx: Math.cos(c.ang) * c.pow, vy: -Math.sin(c.ang) * c.pow }; g.sfx('shoot');
  g.turn = 'me';
  g.wind = g.clamp(g.wind + g.rnd(-15, 15), -80, 80);
}
