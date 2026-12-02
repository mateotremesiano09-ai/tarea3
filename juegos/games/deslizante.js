// Deslizante (Phaser, pixel art): rompecabezas de fichas que se mezcla con movimientos válidos desde el estado resuelto
// (siempre tiene solución). Cada ficha es un recorte de una imagen dibujada a mano.
// Rejugable: dos niveles (3×3 y 4×4) con imágenes sorteadas entre tres, fichas que se deslizan animadas y vista previa.
const W = 420, H = 520, TAM = 360, OX = (W - TAM) / 2, OY = 100;
const IMGS = ['faro', 'gato', 'cohete'];

function nivel(g) {
  const N = g.N = g.lvl === 0 ? 3 : 4;
  g.img = g.imgs[g.lvl];
  g.b = [...Array(N * N - 1).keys()].map(i => i + 1).concat(0);
  let prev = -1;
  for (let k = 0; k < (N === 3 ? 120 : 300); k++) {
    const e = g.b.indexOf(0);
    const op = [e - 1, e + 1, e - N, e + N].filter(i => i >= 0 && i < N * N && i !== prev && Math.abs((i % N) - (e % N)) + Math.abs(Math.floor(i / N) - Math.floor(e / N)) === 1);
    const i = g.pick(op); mover(g, i); prev = e;
  }
  g.pos = {}; g.b.forEach((v, i) => { g.pos[v] = { x: i % N, y: Math.floor(i / N) }; });
  g.resuelto = 0;
}
function mover(g, i) {
  const N = g.N, e = g.b.indexOf(0), ex = e % N, ey = Math.floor(e / N), x = i % N, y = Math.floor(i / N);
  if (Math.abs(ex - x) + Math.abs(ey - y) !== 1) return false;
  [g.b[e], g.b[i]] = [g.b[i], g.b[e]]; return true;
}
function jugar(g, i) {
  if (g.resuelto || !mover(g, i)) return;
  g.moves++; g.score = g.moves; g.sfx('click');
  const N = g.N;
  if (g.b.every((v, k) => v === (k + 1) % (N * N))) { g.resuelto = 1.2; g.sfx('win'); g.burst(W / 2, OY + TAM / 2, 'Y', 30); }
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [500, 300, 180], lowerIsBetter: true,
  controls: 'Clic en una ficha vecina al hueco, o flechas · mantené V (o el botón) para ver la imagen',
  scoreLabel: 'Movimientos',
  init(g) { g.lvl = 0; g.moves = 0; g.imgs = g.shuffle([...IMGS]); nivel(g); },
  update(g, dt) {
    const N = g.N, C = TAM / N;
    g.b.forEach((v, i) => { const p = g.pos[v]; p.x += (i % N - p.x) * Math.min(1, dt * 18); p.y += (Math.floor(i / N) - p.y) * Math.min(1, dt * 18); });
    if (g.resuelto > 0) {
      if ((g.resuelto -= dt) <= 0) { g.lvl++; if (g.lvl > 1) return g.win(`${g.moves} movimientos en ${Math.floor(g.t)} s`); nivel(g); }
      return;
    }
    const e = g.b.indexOf(0);
    const m = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: N, ArrowDown: -N }; // la ficha que entra al hueco
    for (const k in m) if (g.hit(k)) { const i = e + m[k]; if (i >= 0 && i < N * N && (m[k] === N || m[k] === -N || Math.floor(i / N) === Math.floor(e / N))) jugar(g, i); }
    if (g.mouse.click) { const x = Math.floor((g.mouse.x - OX) / C), y = Math.floor((g.mouse.y - OY) / C); if (x >= 0 && y >= 0 && x < N && y < N) jugar(g, y * N + x); }
    g.hud(`Nivel ${g.lvl + 1}/2 · ${Math.floor(g.t)} s`);
  },
  draw(g) {
    const N = g.N, C = TAM / N, pz = 24 / N, s = C / pz;
    g.txt(`Nivel ${g.lvl + 1}: ${N}×${N}`, 16, 24, { al: 'l', s: 2 });
    g.txt(`Movimientos ${g.moves}`, 16, 48, { al: 'l', s: 2, c: '4' });
    g.spr(g.img, W - 40, 50, { s: 2 });
    const ver = g.down('v') || (g.mouse.down && g.mouse.x > W - 70 && g.mouse.y < 80);
    g.panel(OX - 6, OY - 6, TAM + 12, TAM + 12, '1');
    if (ver || g.resuelto > 0) { g.spr(g.img, OX, OY, { ox: 0, oy: 0, s: TAM / 24 }); return; }
    for (let v = 1; v < N * N; v++) {
      const p = g.pos[v], fx = (v - 1) % N, fy = Math.floor((v - 1) / N), x = OX + p.x * C, y = OY + p.y * C;
      g.spr(g.img, x - fx * C, y - fy * C, { ox: 0, oy: 0, s, crop: [fx * pz, fy * pz, pz, pz] });
      g.spr('marco', x, y, { ox: 0, oy: 0, s: C / 8, a: 0.5 });
      const bien = g.b[v - 1] === v;
      g.txt(v, x + 12, y + 12, { s: 2, c: bien ? 'L' : '5' });
    }
  },
});
