// Color Saltarín (Phaser, pixel art): anillos de 4 colores que giran; la bola solo cruza por el sector de su color.
// Rejugable: se mezclan dos obstáculos al azar (anillos que giran y barras de colores que se deslizan)
// y la velocidad crece con las estrellas.
const W = 400, H = 640, COLS = ['R', 'c', 'Y', 'P'], RR = 88, SEG = 100, SEP = 330;

function agregar(g, y) {
  if (g.score >= 3 && Math.random() < 0.35) g.obs.push({ tipo: 'barra', y, off: g.rnd(0, SEG * 4), sp: g.pick([-1, 1]) * g.rnd(80, 120 + g.score * 4), star: true, sw: true });
  else g.obs.push({ tipo: 'anillo', y, rot: Math.random() * 6.28, sp: g.pick([-1, 1]) * g.rnd(1.2, 1.8 + g.score * 0.05), star: true, sw: true });
}
const colorBarra = (o, x) => Math.floor((((x - o.off) % (SEG * 4)) + SEG * 4) % (SEG * 4) / SEG);
function morir(g) { g.sfx('hit'); g.shake(10); g.burst(W / 2, g.b.y - g.cam, COLS[g.b.c], 40, 300); g.over(`${g.score} estrellas`); }

Kit.game({
  w: W, h: H, px: 4, bg: '1',
  controls: 'Clic, Espacio o toque para saltar · pasá solo por tu color',
  pad: [' '],
  medallas: [8, 20, 40],
  scoreLabel: 'Estrellas',
  init(g) { g.b = { y: H - 120, vy: 0, c: 0 }; g.cam = 0; g.obs = []; g.started = false; for (let i = 0; i < 4; i++) agregar(g, H - 380 - i * SEP); },
  update(g, dt) {
    const b = g.b;
    if (g.hit(' ', 'ArrowUp') || g.mouse.click) { b.vy = -420; g.started = true; g.sfx('jump'); }
    if (g.started) { b.vy += 1250 * dt; b.y += b.vy * dt; }
    g.cam = Math.min(g.cam, b.y - H * 0.55);
    if (b.y - g.cam > H + 20) return morir(g);
    for (const o of g.obs) {
      if (o.tipo === 'anillo') o.rot += o.sp * dt; else o.off += o.sp * dt;
      if (o.star && Math.abs(b.y - o.y) < 16) { o.star = false; g.add(1); g.sfx('coin'); g.float('+1', W / 2, o.y - g.cam - 24, '5'); }
      const sy = o.y - 165; // cambiador de color a mitad de camino al obstáculo siguiente
      if (o.sw && Math.abs(b.y - sy) < 14) { o.sw = false; let n; do n = g.ri(0, 3); while (n === b.c); b.c = n; g.sfx('power'); }
      if (o.tipo === 'anillo') {
        for (const ang of [-Math.PI / 2, Math.PI / 2]) {
          if (Math.abs(b.y - (o.y + Math.sin(ang) * RR)) >= 17) continue;
          const local = ((ang - o.rot) % 6.283 + 6.283) % 6.283;
          if (Math.floor(local / (Math.PI / 2)) !== b.c) return morir(g);
        }
      } else if (Math.abs(b.y - o.y) < 14 && colorBarra(o, W / 2) !== b.c) return morir(g);
    }
    g.obs = g.obs.filter(o => o.y - g.cam < H + 200);
    while (g.obs.length < 4) agregar(g, g.obs[g.obs.length - 1].y - SEP);
  },
  draw(g) {
    g.clear('1');
    for (let i = 0; i < 40; i++) g.rect((i * 97) % W, ((i * 61 - g.cam * 0.3) % H + H) % H, 4, 4, '2');
    for (const o of g.obs) {
      const y = o.y - g.cam;
      if (o.tipo === 'anillo') g.spr('anillo', W / 2, y, { r: o.rot });
      else for (let k = -1; k <= 4; k++) { const x = ((o.off % (SEG * 4)) + SEG * 4) % (SEG * 4) - SEG * 4 + k * SEG; for (let rep = 0; rep < 2; rep++) g.spr('barra', x + rep * SEG * 4, y, { ox: 0, sx: 10, t: COLS[((k % 4) + 4) % 4] }); }
      if (o.star) g.spr('estrella', W / 2, y, { s: 3 });
      if (o.sw) g.spr('cambio', W / 2, o.y - 165 - g.cam, { r: g.t * 2 });
    }
    g.spr('bola', W / 2, g.b.y - g.cam, { t: COLS[g.b.c] });
    if (!g.started) g.txt('Tocá para empezar', W / 2, H - 50, { s: 2, c: '4' });
    g.txt(g.score, 30, 36, { s: 4 });
  },
});
