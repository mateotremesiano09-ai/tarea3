// Bombas (Phaser para dibujar, movimiento por casillas propio): bombas con explosión en cruz y reacción en cadena,
// ladrillos que sueltan mejoras (más bombas, más alcance, velocidad) y enemigos que deambulan o persiguen.
const T = 40, CW = 15, CH = 13, W = CW * T, H = CH * T;

function nivel(g) {
  const sc = g.scene;
  g.m = Kit.U.grid(CW, CH, (x, y) => (x === 0 || y === 0 || x === CW - 1 || y === CH - 1 || (x % 2 === 0 && y % 2 === 0) ? 1 : 0));
  for (let y = 1; y < CH - 1; y++) for (let x = 1; x < CW - 1; x++) if (!g.m[y][x] && x + y > 3 && Math.random() < 0.45 + g.nivel * 0.05) g.m[y][x] = 2;
  g.mejoras = {};
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (g.m[y][x] === 2 && Math.random() < 0.18) g.mejoras[x + ',' + y] = Phaser.Utils.Array.GetRandom(['bomba', 'fuego', 'vel']);
  g.enem = [];
  while (g.enem.length < 3 + g.nivel * 2) {
    const x = Phaser.Math.Between(1, CW - 2), y = Phaser.Math.Between(1, CH - 2);
    if (g.m[y][x] || x + y < 8 || g.enem.some(e => e.x === x && e.y === y)) continue;
    g.enem.push({ x, y, px: x * T, py: y * T, dx: 0, dy: 0, t: 0, sp: 2 + g.nivel * 0.4, persigue: Math.random() < 0.3 + g.nivel * 0.1 });
  }
  g.p = { x: 1, y: 1, px: T, py: T, dx: 0, dy: 0, t: 0 };
  g.bombas = []; g.llamas = []; g.items = {};
  g.inv = 2;
}
const libre = (g, x, y, ignorarBomba) => g.m[y] && g.m[y][x] === 0 && (ignorarBomba || !g.bombas.some(b => b.x === x && b.y === y));
function mover(g, e, dir, dt, ignorarBomba) {
  // e.t: progreso 0..1 entre la casilla (x,y) y (x+dx, y+dy)
  if (!e.dx && !e.dy && dir && libre(g, e.x + dir[0], e.y + dir[1], ignorarBomba)) { e.dx = dir[0]; e.dy = dir[1]; e.t = 0; }
  if (e.dx || e.dy) {
    e.t += dt * e.sp;
    if (e.t >= 1) { e.x += e.dx; e.y += e.dy; e.dx = e.dy = 0; e.t = 0; }
  }
  e.px = (e.x + e.dx * e.t) * T; e.py = (e.y + e.dy * e.t) * T;
}
function explotar(g, b) {
  b.done = true; g.sfx('boom'); g.scene.cameras.main.shake(120, 0.006);
  const celdas = [[b.x, b.y]];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i <= g.alcance; i++) {
    const x = b.x + dx * i, y = b.y + dy * i, v = g.m[y][x];
    if (v === 1) break;
    celdas.push([x, y]);
    if (v === 2) { g.m[y][x] = 0; g.add(10); if (g.mejoras[x + ',' + y]) g.items[x + ',' + y] = g.mejoras[x + ',' + y]; break; }
  }
  for (const [x, y] of celdas) {
    g.llamas.push({ x, y, t: 0.5 });
    const otra = g.bombas.find(o => !o.done && o.x === x && o.y === y); if (otra) otra.t = 0.05; // reacción en cadena
  }
}

Kit.game({
  w: W, h: H, bg: '#2f6b3a',
  controls: 'Flechas / WASD moverse · Espacio poner bomba · Eliminá a todos los enemigos',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', ' '],
  phaser: {
    create(g) {
      const sc = this;
      g.tex('bb-muro', T, T, gr => { gr.fillStyle(0x6c757d); gr.fillRect(0, 0, T, T); gr.fillStyle(0x868e96); gr.fillRect(3, 3, T - 6, 6); gr.fillStyle(0x495057); gr.fillRect(3, T - 8, T - 6, 5); });
      g.tex('bb-lad', T, T, gr => { gr.fillStyle(0xb5651d); gr.fillRect(0, 0, T, T); gr.fillStyle(0x8b4513); gr.fillRect(0, 12, T, 3); gr.fillRect(0, 27, T, 3); gr.fillRect(18, 0, 3, 12); gr.fillRect(8, 15, 3, 12); gr.fillRect(28, 15, 3, 12); gr.fillRect(18, 30, 3, 10); });
      g.tex('bb-yo', T, T, gr => { gr.fillStyle(0x4dabf7); gr.fillRoundedRect(7, 10, 26, 26, 8); gr.fillStyle(0x1b2a4a); gr.fillRoundedRect(10, 15, 20, 9, 4); gr.fillStyle(0x7fffd4); gr.fillRect(13, 18, 5, 3); gr.fillRect(22, 18, 5, 3); gr.fillStyle(0xadb5bd); gr.fillRect(19, 3, 3, 8); gr.fillStyle(0xffd43b); gr.fillCircle(20, 4, 4); });
      g.tex('bb-en', T, T, gr => { gr.fillStyle(0xff922b); gr.fillCircle(20, 20, 15); gr.fillStyle(0xffffff); gr.fillCircle(14, 17, 5); gr.fillCircle(26, 17, 5); gr.fillStyle(0x000000); gr.fillCircle(14, 18, 2); gr.fillCircle(26, 18, 2); });
      g.tex('bb-en2', T, T, gr => { gr.fillStyle(0xe64980); gr.fillCircle(20, 20, 15); gr.fillStyle(0xffffff); gr.fillCircle(14, 17, 5); gr.fillCircle(26, 17, 5); gr.fillStyle(0x000000); gr.fillCircle(15, 18, 2); gr.fillCircle(25, 18, 2); gr.fillRect(13, 26, 14, 3); });
      g.tex('bb-bomba', T, T, gr => { gr.fillStyle(0x212529); gr.fillCircle(20, 22, 13); gr.fillStyle(0x495057); gr.fillCircle(15, 17, 4); gr.fillStyle(0xadb5bd); gr.fillRect(19, 4, 3, 7); });
      g.tex('bb-llama', T, T, gr => { gr.fillStyle(0xff6b00); gr.fillRect(0, 0, T, T); gr.fillStyle(0xffd43b); gr.fillRect(8, 8, T - 16, T - 16); });
      for (const [k, c, l] of [['bomba', 0x343a40, 'B'], ['fuego', 0xe8590c, 'F'], ['vel', 0x1c7ed6, 'V']]) g.tex('bb-i-' + k, T, T, gr => { gr.fillStyle(c); gr.fillRoundedRect(4, 4, T - 8, T - 8, 8); gr.fillStyle(0xffffff); gr.fillCircle(20, 20, 8); });
      if (!g.siguiente) { g.nivel = 1; g.vidas = 3; g.maxB = 1; g.alcance = 2; g.vel = 4; } g.siguiente = false; g.pasando = false;
      nivel(g);
      g.capa = sc.add.layer(); g.pool = [];
      g.texto = sc.add.text(W / 2, H / 2, '', { fontFamily: 'system-ui', fontSize: '28px', fontStyle: 'bold', color: '#fff', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setDepth(10);
    },
    update(g, dt) {
      const sc = this, p = g.p;
      p.sp = g.vel; g.inv -= dt;
      const dir = g.down('ArrowLeft', 'a') ? [-1, 0] : g.down('ArrowRight', 'd') ? [1, 0] : g.down('ArrowUp', 'w') ? [0, -1] : g.down('ArrowDown', 's') ? [0, 1] : null;
      mover(g, p, dir, dt, g.bombas.some(b => b.x === p.x && b.y === p.y && p.dx === 0 && p.dy === 0));
      const pcx = Math.round(p.px / T), pcy = Math.round(p.py / T);
      if (g.hit(' ') && g.bombas.filter(b => !b.done).length < g.maxB && !g.bombas.some(b => b.x === pcx && b.y === pcy)) { g.bombas.push({ x: pcx, y: pcy, t: 2.2 }); g.sfx('click'); }
      const it = g.items[pcx + ',' + pcy];
      if (it && g.m[pcy][pcx] === 0) { delete g.items[pcx + ',' + pcy]; delete g.mejoras[pcx + ',' + pcy]; if (it === 'bomba') g.maxB++; if (it === 'fuego') g.alcance++; if (it === 'vel') g.vel = Math.min(7, g.vel + 0.7); g.sfx('power'); g.add(50); }
      for (const b of g.bombas) if (!b.done && (b.t -= dt) <= 0) explotar(g, b);
      g.bombas = g.bombas.filter(b => !b.done);
      g.llamas.forEach(l => (l.t -= dt)); g.llamas = g.llamas.filter(l => l.t > 0);
      const enLlama = (x, y) => g.llamas.some(l => l.x === x && l.y === y);
      // enemigos
      for (const e of g.enem) {
        if (!e.dx && !e.dy) {
          const ops = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => libre(g, e.x + dx, e.y + dy));
          let d = null;
          if (e.persigue && Math.random() < 0.7) d = ops.sort((a, b) => Math.hypot(e.x + a[0] - p.x, e.y + a[1] - p.y) - Math.hypot(e.x + b[0] - p.x, e.y + b[1] - p.y))[0];
          else d = e.ult && ops.some(o => o[0] === e.ult[0] && o[1] === e.ult[1]) && Math.random() < 0.8 ? e.ult : Phaser.Utils.Array.GetRandom(ops);
          e.ult = d;
          mover(g, e, d, dt);
        } else mover(g, e, null, dt);
        const ex = Math.round(e.px / T), ey = Math.round(e.py / T);
        if (enLlama(ex, ey)) { e.muerto = true; g.add(100); g.sfx('hit'); }
        if (g.inv <= 0 && Math.hypot(e.px - p.px, e.py - p.py) < T * 0.6) morir(g);
      }
      g.enem = g.enem.filter(e => !e.muerto);
      if (g.inv <= 0 && enLlama(pcx, pcy)) morir(g);
      if (!g.enem.length && !g.pasando) {
        g.pasando = true; g.add(500); g.sfx('win'); g.texto.setText('¡Nivel completo!');
        sc.time.delayedCall(1300, () => { g.pasando = false; if (g.nivel >= 3) return g.win(`Limpiaste los 3 niveles: ${g.score} puntos`); g.nivel++; g.siguiente = true; sc.scene.restart(); });
      }
      dibujar(g, sc);
      g.hud(`Nivel ${g.nivel}/3 · Vidas ${g.vidas} · Bombas ${g.maxB} · Alcance ${g.alcance}`);
    },
  },
});

function morir(g) {
  g.vidas--; g.sfx('lose'); g.scene.cameras.main.shake(250, 0.015);
  if (g.vidas <= 0) return g.over(`Llegaste al nivel ${g.nivel}`);
  Object.assign(g.p, { x: 1, y: 1, px: T, py: T, dx: 0, dy: 0, t: 0 }); g.inv = 2;
  g.bombas = []; g.llamas = [];
}
function dibujar(g, sc) {
  // re-dibujo simple con un pool de imágenes (para un tablero chico es más claro que sincronizar sprites)
  let i = 0;
  const img = (x, y, k, a = 1) => { let o = g.pool[i]; if (!o) { o = sc.add.image(0, 0, k).setOrigin(0); g.capa.add(o); g.pool.push(o); } o.setTexture(k).setPosition(x, y).setAlpha(a).setVisible(true); i++; };
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { if (g.m[y][x] === 1) img(x * T, y * T, 'bb-muro'); if (g.m[y][x] === 2) img(x * T, y * T, 'bb-lad'); }
  for (const k in g.items) { const [x, y] = k.split(',').map(Number); if (g.m[y][x] === 0) img(x * T, y * T, 'bb-i-' + g.items[k]); }
  for (const b of g.bombas) img(b.x * T, b.y * T, 'bb-bomba', b.t < 0.6 && Math.floor(b.t * 12) % 2 ? 0.5 : 1);
  for (const l of g.llamas) img(l.x * T, l.y * T, 'bb-llama', Math.min(1, l.t * 3));
  for (const e of g.enem) img(e.px, e.py, e.persigue ? 'bb-en2' : 'bb-en');
  img(g.p.px, g.p.py, 'bb-yo', g.inv > 0 && Math.floor(g.inv * 10) % 2 ? 0.4 : 1);
  for (; i < g.pool.length; i++) g.pool[i].setVisible(false);
}
