// Minigolf: 9 hoyos con paredes (rectángulos), arena (más fricción) y un molino que se mueve. Menos golpes = mejor.
const W = 480, H = 640, BR = 8, HR = 12;
// cada hoyo: inicio, hoyo, par, paredes [x,y,w,h], arena [x,y,w,h], mov (obstáculo móvil)
const HOYOS = [
  { s: [240, 560], h: [240, 90], par: 2, walls: [], sand: [] },
  { s: [100, 560], h: [380, 90], par: 3, walls: [[0, 300, 330, 24]], sand: [] },
  { s: [240, 580], h: [240, 80], par: 3, walls: [[140, 260, 200, 24], [60, 420, 120, 20], [300, 420, 120, 20]], sand: [[160, 150, 160, 60]] },
  { s: [80, 580], h: [400, 580], par: 3, walls: [[200, 160, 24, 480]], sand: [] },
  { s: [240, 590], h: [240, 70], par: 3, walls: [], sand: [], mov: { y: 330, w: 120 } },
  { s: [60, 580], h: [420, 70], par: 4, walls: [[0, 440, 360, 20], [120, 260, 360, 20], [0, 120, 300, 20]], sand: [] },
  { s: [240, 580], h: [240, 120], par: 3, walls: [[100, 200, 20, 120], [360, 200, 20, 120], [180, 330, 120, 20]], sand: [[60, 420, 360, 50]] },
  { s: [80, 80], h: [400, 560], par: 4, walls: [[0, 200, 380, 20], [100, 380, 380, 20]], sand: [[380, 260, 100, 80]], mov: { y: 470, w: 90 } },
  { s: [240, 600], h: [240, 60], par: 4, walls: [[60, 480, 160, 16], [260, 480, 160, 16], [150, 330, 180, 16], [40, 190, 150, 16], [290, 190, 150, 16]], sand: [[200, 100, 80, 40]] },
];

function cargar(g) {
  const h = HOYOS[g.hole];
  g.ball = { x: h.s[0], y: h.s[1], vx: 0, vy: 0 }; g.strokes = 0; g.in = 0;
}
function paredes(g) {
  const h = HOYOS[g.hole], ws = h.walls.map(w => ({ x: w[0], y: w[1], w: w[2], h: w[3] }));
  if (h.mov) ws.push({ x: (W - h.mov.w) / 2 + Math.sin(g.t * 1.6) * 150, y: h.mov.y, w: h.mov.w, h: 18 });
  return ws;
}

Kit.game({
  w: W, h: H, bg: '#1f7a3a',
  controls: 'Arrastrá desde la pelota hacia atrás y soltá. Cuanto más lejos, más fuerte.',
  scoreLabel: 'Golpes', lowerIsBetter: true,
  init(g) { g.hole = 0; g.total = 0; g.card = []; cargar(g); },
  update(g, dt) {
    const b = g.ball, h = HOYOS[g.hole];
    if (g.in > 0) {
      if ((g.in -= dt) <= 0) {
        g.card.push(g.strokes); g.hole++;
        if (g.hole >= HOYOS.length) return g.win(`Total ${g.total} golpes (par ${HOYOS.reduce((s, x) => s + x.par, 0)})`);
        cargar(g);
      }
      return;
    }
    const moving = Math.hypot(b.vx, b.vy) > 4;
    if (!moving) {
      b.vx = b.vy = 0;
      if (g.mouse.click && Math.hypot(g.mouse.x - b.x, g.mouse.y - b.y) < 40) g.drag = true;
      if (g.drag && !g.mouse.down) {
        g.drag = false;
        const dx = b.x - g.mouse.x, dy = b.y - g.mouse.y, d = Math.min(160, Math.hypot(dx, dy));
        if (d > 8) { const a = Math.atan2(dy, dx); b.vx = Math.cos(a) * d * 6; b.vy = Math.sin(a) * d * 6; g.strokes++; g.total++; g.score = g.total; g.sfx('click'); }
      }
    }
    const steps = 6, sdt = dt / steps;
    for (let s = 0; s < steps; s++) {
      b.x += b.vx * sdt; b.y += b.vy * sdt;
      if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx) * 0.8; }
      if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy) * 0.8; } if (b.y > H - BR) { b.y = H - BR; b.vy = -Math.abs(b.vy) * 0.8; }
      for (const w of paredes(g)) {
        const cx = g.clamp(b.x, w.x, w.x + w.w), cy = g.clamp(b.y, w.y, w.y + w.h), dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
        if (d < BR) {
          const nx = d ? dx / d : 0, ny = d ? dy / d : -1;
          b.x = cx + nx * BR; b.y = cy + ny * BR;
          const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; g.tone(400, 0.03, 'square', 0.02); }
        }
      }
    }
    const inSand = h.sand.some(r => b.x > r[0] && b.x < r[0] + r[2] && b.y > r[1] && b.y < r[1] + r[3]);
    const fr = Math.pow(inSand ? 0.2 : 0.55, dt);
    b.vx *= fr; b.vy *= fr;
    const dh = Math.hypot(b.x - h.h[0], b.y - h.h[1]);
    if (dh < HR && Math.hypot(b.vx, b.vy) < 380) {
      g.in = 1.2; b.vx = b.vy = 0; b.x = h.h[0]; b.y = h.h[1]; g.sfx('coin');
      const diff = g.strokes - h.par;
      g.float(g.strokes === 1 ? '¡Hoyo en uno!' : diff < 0 ? 'Bajo par' : diff === 0 ? 'Par' : `+${diff}`, W / 2, H / 2, '#fff');
    }
    g.hud(`Hoyo ${g.hole + 1}/9 · Par ${h.par} · Golpes ${g.strokes}`);
  },
  draw(g, k) {
    g.clear();
    for (let y = 0; y < H; y += 40) g.box(0, y, W, 20, 'rgba(255,255,255,.03)');
    const h = HOYOS[g.hole];
    for (const s of h.sand) g.rrect(s[0], s[1], s[2], s[3], 14, '#e3cf8a');
    for (const w of paredes(g)) { g.box(w.x, w.y, w.w, w.h, '#6b4a2b'); g.box(w.x, w.y, w.w, 4, '#8a6640'); }
    g.circle(h.h[0], h.h[1], HR, '#0a0a0a');
    g.line(h.h[0], h.h[1], h.h[0], h.h[1] - 46, '#ddd', 2);
    k.fillStyle = '#ff3b3b'; k.beginPath(); k.moveTo(h.h[0], h.h[1] - 46); k.lineTo(h.h[0] + 22, h.h[1] - 39); k.lineTo(h.h[0], h.h[1] - 32); k.fill();
    const b = g.ball;
    if (g.drag) {
      const dx = b.x - g.mouse.x, dy = b.y - g.mouse.y, d = Math.min(160, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
      g.line(b.x, b.y, b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, `hsl(${120 - d * 0.75},90%,55%)`, 4);
    }
    if (g.in <= 0) { g.circle(b.x + 2, b.y + 2, BR, 'rgba(0,0,0,.3)'); g.circle(b.x, b.y, BR, '#fff'); }
    g.text(g.card.map((s, i) => s).join(' · '), W / 2, H - 14, 13, 'rgba(255,255,255,.7)');
  },
});
