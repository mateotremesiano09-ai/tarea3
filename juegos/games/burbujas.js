// Burbujas: grilla hexagonal (filas desplazadas), encastre a la celda libre más cercana,
// explota grupos de 3+ y después caen las que quedan colgando sin conexión al techo.
const R = 18, COLS = 12, W = COLS * R * 2 + R, H = 640, RH = R * 1.732, LIMIT = 14;
const COLORS = ['#ff4d6d', '#4dabff', '#ffd23d', '#5ee07a', '#b46bff', '#ff9a3c'];

const odd = (g, r) => (r + g.par) % 2 === 1;
const ncols = (g, r) => (odd(g, r) ? COLS - 1 : COLS);
const pos = (g, r, c) => ({ x: R + c * R * 2 + (odd(g, r) ? R : 0), y: R + r * RH });
function vecinos(g, r, c) {
  const o = odd(g, r) ? [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]] : [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]];
  return o.map(([dr, dc]) => [r + dr, c + dc]).filter(([rr, cc]) => rr >= 0 && cc >= 0 && cc < ncols(g, rr));
}
const get = (g, r, c) => (g.b[r] ? g.b[r][c] : undefined);
function filaNueva(g, r, nCol) { return Array.from({ length: ncols(g, r) }, () => g.ri(0, nCol - 1)); }
function nivel(g) {
  g.par = 0; g.b = [];
  const nc = Math.min(3 + g.level, COLORS.length);
  for (let r = 0; r < 5 + Math.min(g.level, 3); r++) g.b.push(filaNueva(g, r, nc));
  g.nc = nc; g.misses = 0; g.cur = siguiente(g); g.next = siguiente(g); g.fly = null;
}
function siguiente(g) {
  const hay = new Set(g.b.flat().filter(v => v != null));
  return hay.size ? g.pick([...hay]) : 0;
}
function grupo(g, r, c, mismoColor) {
  const col = get(g, r, c), seen = new Set([r + ',' + c]), st = [[r, c]];
  while (st.length) {
    const [cr, cc] = st.pop();
    for (const [nr, nc] of vecinos(g, cr, cc)) {
      const k = nr + ',' + nc, v = get(g, nr, nc);
      if (seen.has(k) || v == null || (mismoColor && v !== col)) continue;
      seen.add(k); st.push([nr, nc]);
    }
  }
  return [...seen].map(s => s.split(',').map(Number));
}

Kit.game({
  w: W, h: H, bg: '#121530',
  controls: 'Apuntá con el mouse y hacé clic para disparar. Rebota en las paredes.',
  init(g) { g.level = 1; g.falling = []; nivel(g); },
  update(g, dt) {
    const SX = W / 2, SY = H - 40;
    g.aim = g.clamp(Math.atan2(g.mouse.y - SY, g.mouse.x - SX), -Math.PI + 0.12, -0.12);
    if (!g.fly && g.mouse.click) { g.fly = { x: SX, y: SY, vx: Math.cos(g.aim) * 900, vy: Math.sin(g.aim) * 900, c: g.cur }; g.cur = g.next; g.next = siguiente(g); g.sfx('shoot'); }
    for (const f of g.falling) { f.vy += 900 * dt; f.y += f.vy * dt; }
    g.falling = g.falling.filter(f => f.y < H + 30);
    if (!g.fly) return;
    const f = g.fly;
    for (let s = 0; s < 4; s++) {
      f.x += f.vx * dt / 4; f.y += f.vy * dt / 4;
      if (f.x < R) { f.x = R; f.vx = Math.abs(f.vx); } if (f.x > W - R) { f.x = W - R; f.vx = -Math.abs(f.vx); }
      let toca = f.y < R;
      if (!toca) outer: for (let r = 0; r < g.b.length; r++) for (let c = 0; c < g.b[r].length; c++) if (g.b[r][c] != null) { const p = pos(g, r, c); if (Math.hypot(p.x - f.x, p.y - f.y) < R * 1.8) { toca = true; break outer; } }
      if (toca) { encastrar(g, f); break; }
    }
  },
  draw(g, k) {
    g.clear();
    g.box(0, R + LIMIT * RH - R, W, 2, 'rgba(255,80,80,.4)');
    const burbuja = (x, y, c) => { g.circle(x, y, R - 1, COLORS[c]); g.circle(x - 5, y - 6, 5, 'rgba(255,255,255,.35)'); };
    g.b.forEach((row, r) => row.forEach((v, c) => { if (v != null) { const p = pos(g, r, c); burbuja(p.x, p.y, v); } }));
    for (const f of g.falling) burbuja(f.x, f.y, f.c);
    const SX = W / 2, SY = H - 40;
    if (g.playing && !g.fly) { // guía con rebotes: misma física que el disparo, se corta al tocar una burbuja
      let x = SX, y = SY, vx = Math.cos(g.aim) * 12, vy = Math.sin(g.aim) * 12;
      const ocupadas = []; g.b.forEach((row, r) => row.forEach((v, c) => v != null && ocupadas.push(pos(g, r, c))));
      for (let i = 0; i < 90; i++) {
        x += vx; y += vy;
        if (x < R) { x = R; vx = -vx; } if (x > W - R) { x = W - R; vx = -vx; }
        if (y < R || ocupadas.some(p => Math.hypot(p.x - x, p.y - y) < R * 1.8)) { g.circle(x, y, R - 3, 'rgba(255,255,255,.18)'); break; }
        if (i % 2 === 0) g.circle(x, y, 2.5, `rgba(255,255,255,${0.5 - i / 220})`);
      }
    }
    if (g.fly) burbuja(g.fly.x, g.fly.y, g.fly.c); else burbuja(SX, SY, g.cur);
    burbuja(SX - 70, SY + 12, g.next); g.text('Siguiente', SX - 70, SY - 16, 11, '#99a');
    g.text(`Fallos: ${g.misses}/5`, W - 60, SY + 12, 13, '#99a');
  },
});

function encastrar(g, f) {
  let best = null;
  for (let r = 0; r <= g.b.length; r++) for (let c = 0; c < ncols(g, r); c++) {
    if (get(g, r, c) != null) continue;
    const p = pos(g, r, c), d = Math.hypot(p.x - f.x, p.y - f.y);
    if (r > 0 && !vecinos(g, r, c).some(([a, b]) => get(g, a, b) != null) && r !== 0) continue;
    if (!best || d < best.d) best = { r, c, d };
  }
  g.fly = null;
  if (!best) return;
  while (g.b.length <= best.r) g.b.push(Array(ncols(g, g.b.length)).fill(null));
  g.b[best.r][best.c] = f.c;
  const grp = grupo(g, best.r, best.c, true);
  if (grp.length >= 3) {
    for (const [r, c] of grp) { const p = pos(g, r, c); g.burst(p.x, p.y, COLORS[g.b[r][c]], 6); g.b[r][c] = null; }
    g.add(grp.length * 10); g.sfx('coin');
    // caen las que no están conectadas al techo
    const conect = new Set();
    g.b[0] && g.b[0].forEach((v, c) => { if (v != null) grupo(g, 0, c, false).forEach(([a, b]) => conect.add(a + ',' + b)); });
    let caen = 0;
    g.b.forEach((row, r) => row.forEach((v, c) => { if (v != null && !conect.has(r + ',' + c)) { const p = pos(g, r, c); g.falling.push({ x: p.x, y: p.y, vy: -100, c: v }); row[c] = null; caen++; } }));
    if (caen) { g.add(caen * 20); g.float(`+${caen * 20}`, W / 2, H / 2, '#ffd84a'); }
  } else {
    g.sfx('click');
    if (++g.misses >= 5) { g.misses = 0; g.par ^= 1; g.b.unshift(filaNueva(g, 0, g.nc)); g.shake(6); }
  }
  while (g.b.length && g.b[g.b.length - 1].every(v => v == null)) g.b.pop();
  if (!g.b.length) { g.level++; g.add(500); g.sfx('win'); nivel(g); return; }
  if (g.b.length > LIMIT) return g.over(`Nivel ${g.level}`);
  if (!g.b.flat().includes(g.cur)) g.cur = siguiente(g);
  if (!g.b.flat().includes(g.next)) g.next = siguiente(g);
  g.hud(`Nivel ${g.level}`);
}
