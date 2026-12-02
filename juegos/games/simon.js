// Simón (Phaser, pixel art): secuencia que crece y se acelera cada 5 rondas. Cada color tiene su nota.
// Rejugable: desde la ronda 8 los colores cambian de lugar cada ronda (el sonido sigue al color)
// y desde la 12 la secuencia se muestra solo con sonido una de cada tres rondas.
const W = 440, H = 480, CX = W / 2, CY = H / 2 + 10, S = 5, GAP = 6;
const NOTAS = [329.6, 261.6, 220, 164.8], COLS = ['G', 'R', 'Y', 'B'];
const LUGAR = [[-1, -1, false, false], [1, -1, true, false], [-1, 1, false, true], [1, 1, true, true]]; // signo x, signo y, espejo x, espejo y

function luz(g, i, seg) { g.luces[i] = seg; g.tone(NOTAS[i], seg, 'triangle', 0.08); }
function ronda(g) {
  g.seq.push(g.ri(0, 3)); g.pos = 0; g.turno = false;
  if (g.seq.length >= 8) g.orden = g.shuffle([0, 1, 2, 3]);
  g.ciego = g.seq.length >= 12 && g.seq.length % 3 === 0;
  g.paso = Math.max(0.18, 0.48 - Math.floor(g.seq.length / 5) * 0.08);
  g.cola = g.seq.map((v, k) => ({ v, t: 0.6 + k * g.paso })); g.reloj = 0;
  g.msg = g.ciego ? 'Solo sonido: escuchá...' : 'Mirá la secuencia...';
}
function tocar(g, i) {
  if (!g.turno) return;
  luz(g, i, 0.22);
  if (i !== g.seq[g.pos]) { g.turno = false; g.sfx('bad'); g.shake(8); return g.over(`Llegaste a una secuencia de ${g.seq.length}`); }
  if (++g.pos === g.seq.length) { g.score = g.seq.length; g.turno = false; g.msg = '¡Bien!'; g.prox = 0.7; g.burst(CX, CY, COLS[i], 14); }
}
// posición del pad que muestra el color i
function lugar(g, i) { const l = LUGAR[g.orden.indexOf(i)]; return { x: CX + l[0] * (12 * S + GAP / 2), y: CY + l[1] * (12 * S + GAP / 2), fx: l[2], fy: l[3] }; }

Kit.game({
  w: W, h: H, px: S, bg: '0', medallas: [8, 14, 20],
  controls: 'Clic en los colores, o teclas 1 2 3 4 (también Q W A S) · desde la ronda 8 los colores se mueven',
  scoreLabel: 'Ronda',
  init(g) { g.seq = []; g.luces = [0, 0, 0, 0]; g.orden = [0, 1, 2, 3]; g.prox = 0; ronda(g); },
  update(g, dt) {
    g.luces = g.luces.map(l => Math.max(0, l - dt));
    if (g.prox > 0) { if ((g.prox -= dt) <= 0) ronda(g); return; }
    if (g.cola.length) {
      g.reloj += dt;
      while (g.cola.length && g.reloj >= g.cola[0].t) {
        const { v } = g.cola.shift();
        if (g.ciego) g.tone(NOTAS[v], g.paso * 0.8, 'triangle', 0.08); else luz(g, v, g.paso * 0.8);
      }
      if (!g.cola.length) g.fase = g.paso;
      return;
    }
    if (!g.turno && g.fase > 0 && (g.fase -= dt) <= 0) { g.turno = true; g.msg = 'Tu turno'; }
    [['1', 'q'], ['2', 'w'], ['3', 'a'], ['4', 's']].forEach((ks, k) => { if (g.hit(...ks)) tocar(g, g.orden[k]); });
    if (g.mouse.click) for (let i = 0; i < 4; i++) {
      const p = lugar(g, i), dx = g.mouse.x - CX, dy = g.mouse.y - CY, d = Math.hypot(dx, dy);
      if (d > 7 * S && d < 24 * S && Math.sign(dx) === Math.sign(p.x - CX) && Math.sign(dy) === Math.sign(p.y - CY)) tocar(g, i);
    }
    g.hud(`Ronda ${g.seq.length}`);
  },
  draw(g) {
    g.circ(CX, CY, 24 * S + GAP + 6, '1');
    for (let i = 0; i < 4; i++) {
      const p = lugar(g, i), on = g.luces[i] > 0;
      g.spr('pad', p.x, p.y, { s: S, fx: p.fx, fy: p.fy, t: COLS[i], a: on ? 1 : 0.45 });
      if (on) g.spr('pad', p.x, p.y, { s: S, fx: p.fx, fy: p.fy, t: '5', a: 0.35 });
    }
    g.spr('centro', CX, CY, { s: S * 0.8 });
    g.txt(g.seq.length, CX, CY, { s: 5, c: '5' });
    g.txt(g.msg, CX, 30, { s: 3, c: g.turno ? 'L' : '4' });
  },
});
