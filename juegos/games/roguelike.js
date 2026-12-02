// Mazmorra ASCII: salas + pasillos, campo de visión por rayos, monstruos por profundidad, niveles de personaje.
const MW = 40, MH = 24, TS = 16, W = MW * TS, H = MH * TS + 48;
const MONS = [
  { ch: 'r', n: 'rata', hp: 4, atk: 2, xp: 2, c: '#c9a27a', d: 1 },
  { ch: 'k', n: 'kóbold', hp: 7, atk: 3, xp: 4, c: '#9be36b', d: 1 },
  { ch: 'g', n: 'goblin', hp: 10, atk: 4, xp: 6, c: '#5fcf5f', d: 2 },
  { ch: 'o', n: 'orco', hp: 16, atk: 6, xp: 10, c: '#d95f5f', d: 4 },
  { ch: 'E', n: 'esqueleto', hp: 20, atk: 7, xp: 14, c: '#e0e0e0', d: 5 },
  { ch: 'T', n: 'troll', hp: 32, atk: 9, xp: 25, c: '#5fa8d9', d: 7 },
  { ch: 'D', n: 'dragón', hp: 60, atk: 13, xp: 60, c: '#ff5fd2', d: 9 },
];

function piso(g) {
  const m = g.grid(MW, MH, '#'), rooms = [];
  for (let i = 0; i < 40 && rooms.length < 9; i++) {
    const w = g.ri(4, 9), h = g.ri(3, 6), x = g.ri(1, MW - w - 2), y = g.ri(1, MH - h - 2);
    if (rooms.some(r => x < r.x + r.w + 1 && x + w + 1 > r.x && y < r.y + r.h + 1 && y + h + 1 > r.y)) continue;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) m[yy][xx] = '.';
    const c = { x: x + (w >> 1), y: y + (h >> 1) };
    if (rooms.length) {
      const p = rooms[rooms.length - 1].c;
      for (let xx = Math.min(p.x, c.x); xx <= Math.max(p.x, c.x); xx++) m[p.y][xx] = '.';
      for (let yy = Math.min(p.y, c.y); yy <= Math.max(p.y, c.y); yy++) m[yy][c.x] = '.';
    }
    rooms.push({ x, y, w, h, c });
  }
  g.m = m; g.seen = g.grid(MW, MH, false);
  const libre = () => { let p; do { const r = g.pick(rooms.slice(1)); p = { x: g.ri(r.x, r.x + r.w - 1), y: g.ri(r.y, r.y + r.h - 1) }; } while (m[p.y][p.x] !== '.' || g.ents.some(e => e.x === p.x && e.y === p.y)); return p; };
  g.p.x = rooms[0].c.x; g.p.y = rooms[0].c.y;
  g.ents = [];
  const st = libre(); m[st.y][st.x] = '>';
  const pool = MONS.filter(mo => mo.d <= g.depth);
  for (let i = 0; i < 4 + g.depth; i++) { const t = g.pick(pool.slice(-3)), p = libre(); g.ents.push({ ...p, ...t, max: t.hp, mon: true }); }
  for (let i = 0; i < 2; i++) g.ents.push({ ...libre(), ch: '!', c: '#ff4d8a', item: 'poción' });
  for (let i = 0; i < 4; i++) g.ents.push({ ...libre(), ch: '$', c: '#ffd23d', item: 'oro' });
  if (Math.random() < 0.5) g.ents.push({ ...libre(), ch: '/', c: '#7fd4ff', item: 'espada' });
  visión(g);
}
function visión(g) {
  g.vis = g.grid(MW, MH, false);
  for (let a = 0; a < 360; a += 2) {
    let x = g.p.x + 0.5, y = g.p.y + 0.5; const dx = Math.cos(a * 0.01745), dy = Math.sin(a * 0.01745);
    for (let i = 0; i < 8; i++) {
      const tx = Math.floor(x), ty = Math.floor(y); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) break;
      g.vis[ty][tx] = g.seen[ty][tx] = true;
      if (g.m[ty][tx] === '#') break;
      x += dx; y += dy;
    }
  }
}
const log = (g, t) => { g.log.unshift(t); g.log.length = Math.min(g.log.length, 2); };

function turno(g, dx, dy) {
  const p = g.p, nx = p.x + dx, ny = p.y + dy;
  if (g.m[ny][nx] === '#') return;
  const e = g.ents.find(e => e.x === nx && e.y === ny);
  if (e && e.mon) {
    const dmg = g.ri(1, p.atk); e.hp -= dmg; g.sfx('hit');
    if (e.hp <= 0) {
      g.ents.splice(g.ents.indexOf(e), 1); p.xp += e.xp; g.add(e.xp); log(g, `Mataste al ${e.n}.`);
      g.burst(nx * TS + 8, ny * TS + 8, e.c, 12);
      if (p.xp >= p.next) { p.lvl++; p.next = Math.floor(p.next * 1.8); p.max += 6; p.hp = p.max; p.atk += 2; log(g, `¡Subiste a nivel ${p.lvl}!`); g.sfx('power'); }
    } else log(g, `Le pegás al ${e.n} (${dmg}).`);
  } else {
    p.x = nx; p.y = ny;
    if (e && e.item) {
      g.ents.splice(g.ents.indexOf(e), 1);
      if (e.item === 'poción') { p.hp = Math.min(p.max, p.hp + 12); log(g, 'Tomaste una poción (+12 vida).'); g.sfx('power'); }
      if (e.item === 'oro') { const o = g.ri(5, 15) * g.depth; g.add(o); log(g, `Encontraste ${o} de oro.`); g.sfx('coin'); }
      if (e.item === 'espada') { p.atk += 2; log(g, 'Una espada mejor: +2 ataque.'); g.sfx('power'); }
    }
    if (g.m[ny][nx] === '>') {
      g.depth++; g.add(50);
      if (g.depth > 10) return g.win(`Escapaste de la mazmorra con nivel ${p.lvl}`);
      log(g, `Bajás al piso ${g.depth}.`); g.sfx('win'); return piso(g);
    }
  }
  // monstruos: persiguen si te ven, si no deambulan
  for (const m of g.ents) {
    if (!m.mon) continue;
    const d = Math.abs(m.x - p.x) + Math.abs(m.y - p.y);
    if (d === 1 || (Math.abs(m.x - p.x) === 1 && Math.abs(m.y - p.y) === 1)) {
      if (Math.random() < 0.8) { const dmg = g.ri(1, m.atk); p.hp -= dmg; log(g, `El ${m.n} te pega (${dmg}).`); g.shake(4); }
      continue;
    }
    let sx = 0, sy = 0;
    if (g.vis[m.y][m.x] && d < 10) { sx = Math.sign(p.x - m.x); sy = Math.sign(p.y - m.y); if (Math.random() < 0.5 && sx && sy) Math.random() < 0.5 ? (sx = 0) : (sy = 0); }
    else if (Math.random() < 0.4) { [sx, sy] = g.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); }
    const tx = m.x + sx, ty = m.y + sy;
    if (g.m[ty][tx] !== '#' && !g.ents.some(o => o.x === tx && o.y === ty && o.mon) && !(tx === p.x && ty === p.y)) { m.x = tx; m.y = ty; }
  }
  if (p.hp <= 0) return g.over(`Caíste en el piso ${g.depth} (nivel ${p.lvl})`);
  visión(g);
}

Kit.game({
  w: W, h: H, bg: '#07070b',
  controls: 'Flechas / WASD moverte y atacar (chocando) · también Q E Z C en diagonal · llegá al > para bajar',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  init(g) {
    g.depth = 1; g.log = ['Bajaste a la mazmorra. Buscá la escalera >'];
    g.p = { x: 0, y: 0, hp: 20, max: 20, atk: 4, lvl: 1, xp: 0, next: 10 };
    g.ents = []; piso(g);
  },
  update(g) {
    const map = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], q: [-1, -1], e: [1, -1], z: [-1, 1], c: [1, 1] };
    for (const k in map) if (g.hit(k)) { turno(g, ...map[k]); break; }
    g.hud(`Piso ${g.depth} · Nivel ${g.p.lvl} · Vida ${Math.max(0, g.p.hp)}/${g.p.max} · Ataque ${g.p.atk}`);
  },
  draw(g, k) {
    g.clear();
    k.font = `bold ${TS}px ui-monospace, Consolas, monospace`; k.textAlign = 'center'; k.textBaseline = 'middle';
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      if (!g.seen[y][x]) continue;
      const c = g.m[y][x], v = g.vis[y][x];
      if (c === '#') { g.box(x * TS, y * TS, TS, TS, v ? '#4a4366' : '#221f30'); if (v) g.box(x * TS, y * TS, TS, 3, '#5d5680'); }
      else {
        // piso en baldosas: más claro cerca del jugador (luz de antorcha), tenue si solo está recordado
        const luz = v ? Math.max(0, 1 - Math.hypot(x - g.p.x, y - g.p.y) / 8) : 0;
        g.box(x * TS + 1, y * TS + 1, TS - 2, TS - 2, v ? `rgb(${40 + luz * 50},${34 + luz * 36},${46 + luz * 20})` : '#16141f');
        if (c === '>') { k.fillStyle = v ? '#ffd23d' : '#776a2a'; k.fillText('>', x * TS + 8, y * TS + 8); }
      }
    }
    for (const e of g.ents) if (g.vis[e.y][e.x]) { k.fillStyle = e.c; k.fillText(e.ch, e.x * TS + 8, e.y * TS + 8); if (e.mon && e.hp < e.max) { g.box(e.x * TS + 1, e.y * TS, TS - 2, 2, '#400'); g.box(e.x * TS + 1, e.y * TS, (TS - 2) * e.hp / e.max, 2, '#f55'); } }
    k.fillStyle = '#fff'; k.fillText('@', g.p.x * TS + 8, g.p.y * TS + 8);
    g.box(0, MH * TS, W, 48, '#11111a');
    g.log.forEach((l, i) => g.text(l, 10, MH * TS + 14 + i * 18, 14, i ? '#777' : '#ddd', 'left'));
    g.box(W - 160, MH * TS + 10, 150, 10, '#400'); g.box(W - 160, MH * TS + 10, 150 * Math.max(0, g.p.hp) / g.p.max, 10, '#4c4');
  },
});
