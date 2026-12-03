// Minigolf (Phaser, pixel art): 9 hoyos con paredes, arena (más fricción), agua (+1 golpe y volvés) y una barrera móvil.
// Rejugable: cada hoyo puede salir espejado al azar y el orden de los hoyos 2-8 se mezcla; menos golpes = mejor.
const W = 480, H = 640, BR = 8, HR = 12;
// cada hoyo: inicio, hoyo, par, paredes [x,y,w,h], arena [x,y,w,h], agua [x,y,w,h], mov (obstáculo móvil)
const HOYOS = [
  { s: [240, 560], h: [240, 90], par: 2, walls: [], sand: [] },
  { s: [100, 560], h: [380, 90], par: 3, walls: [[0, 300, 330, 24]], sand: [] },
  { s: [240, 580], h: [240, 80], par: 3, walls: [[140, 260, 200, 24], [60, 420, 120, 20], [300, 420, 120, 20]], sand: [[160, 150, 160, 60]], water: [[0, 300, 90, 80], [390, 300, 90, 80]] },
  { s: [80, 580], h: [400, 580], par: 3, walls: [[200, 160, 24, 480]], sand: [] },
  { s: [240, 590], h: [240, 70], par: 3, walls: [], sand: [], water: [[0, 180, 160, 60], [320, 450, 160, 60]], mov: { y: 330, w: 120 } },
  { s: [60, 580], h: [420, 70], par: 4, walls: [[0, 440, 360, 20], [120, 260, 360, 20], [0, 120, 300, 20]], sand: [] },
  { s: [240, 580], h: [240, 120], par: 3, walls: [[100, 200, 20, 120], [360, 200, 20, 120], [180, 330, 120, 20]], sand: [[60, 420, 360, 50]], water: [[130, 210, 220, 40]] },
  { s: [80, 80], h: [400, 560], par: 4, walls: [[0, 200, 380, 20], [100, 380, 380, 20]], sand: [[380, 260, 100, 80]], mov: { y: 470, w: 90 } },
  { s: [240, 600], h: [240, 60], par: 4, walls: [[60, 480, 160, 16], [260, 480, 160, 16], [150, 330, 180, 16], [40, 190, 150, 16], [290, 190, 150, 16]], sand: [[200, 100, 80, 40]] },
];

// espeja un hoyo horizontalmente (rectángulos y puntos)
const espR = r => [W - r[0] - r[2], r[1], r[2], r[3]];
function preparar(g) {
  const medio = HOYOS.slice(1, 8).sort(() => Math.random() - 0.5);
  g.hoyos = [HOYOS[0], ...medio, HOYOS[8]].map(h => {
    const e = Math.random() < 0.5;
    return { ...h, s: e ? [W - h.s[0], h.s[1]] : h.s, h: e ? [W - h.h[0], h.h[1]] : h.h, walls: e ? h.walls.map(espR) : h.walls, sand: e ? h.sand.map(espR) : h.sand, water: (h.water || []).map(r => e ? espR(r) : r) };
  });
}
function cargar(g) {
  const h = g.hoyos[g.hole];
  g.ball = { x: h.s[0], y: h.s[1], vx: 0, vy: 0 }; g.last = [h.s[0], h.s[1]]; g.strokes = 0; g.in = 0;
  // decoración (no choca): arbustos, flores y piedras en lugares libres de paredes, agua, arena, hoyo y salida
  const ocupado = (x, y, m) => [...h.walls, ...h.sand, ...h.water].some(r => x > r[0] - m && x < r[0] + r[2] + m && y > r[1] - m && y < r[1] + r[3] + m) || Math.hypot(x - h.h[0], y - h.h[1]) < 60 || Math.hypot(x - h.s[0], y - h.s[1]) < 50;
  g.deco = [];
  for (let k = 0; k < 400 && g.deco.length < 22; k++) {
    const tipo = g.pick(['flor', 'flor', 'flor', 'arbusto', 'piedra']), x = g.rnd(16, W - 16), y = g.rnd(16, H - 16);
    if (!ocupado(x, y, tipo === 'arbusto' ? 24 : 10) && g.deco.every(d => Math.hypot(d.x - x, d.y - y) > 26)) g.deco.push({ tipo, x, y, f: g.ri(0, 2) });
  }
}
function paredes(g) {
  const h = g.hoyos[g.hole], ws = h.walls.map(w => ({ x: w[0], y: w[1], w: w[2], h: w[3] }));
  if (h.mov) ws.push({ x: (W - h.mov.w) / 2 + Math.sin(g.t * 1.6) * 150, y: h.mov.y, w: h.mov.w, h: 18 });
  return ws;
}

Kit.game({
  w: W, h: H, px: 2, bg: 'g', medallas: [40, 33, 28],
  controls: 'Arrastrá desde la pelota hacia atrás y soltá · cuanto más lejos, más fuerte · el agua suma un golpe',
  scoreLabel: 'Golpes', lowerIsBetter: true,
  init(g) { g.hole = 0; g.total = 0; g.card = []; preparar(g); cargar(g); },
  update(g, dt) {
    const b = g.ball, h = g.hoyos[g.hole];
    if (g.in > 0) {
      if ((g.in -= dt) <= 0) {
        g.card.push(g.strokes); g.hole++;
        if (g.hole >= g.hoyos.length) return g.win(`Total ${g.total} golpes (par ${HOYOS.reduce((s, x) => s + x.par, 0)})`);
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
        if (d > 8) { g.last = [b.x, b.y]; const a = Math.atan2(dy, dx); b.vx = Math.cos(a) * d * 6; b.vy = Math.sin(a) * d * 6; g.strokes++; g.total++; g.score = g.total; g.sfx('click'); }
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
    if (h.water.some(r => b.x > r[0] && b.x < r[0] + r[2] && b.y > r[1] && b.y < r[1] + r[3])) {
      g.sfx('hit'); g.burst(b.x, b.y, 'c', 14); g.float('¡Al agua! +1', b.x, b.y - 20, 'c');
      b.x = g.last[0]; b.y = g.last[1]; b.vx = b.vy = 0; g.strokes++; g.total++; g.score = g.total;
    }
    const fr = Math.pow(inSand ? 0.2 : 0.55, dt);
    b.vx *= fr; b.vy *= fr;
    const dh = Math.hypot(b.x - h.h[0], b.y - h.h[1]);
    if (dh < HR && Math.hypot(b.vx, b.vy) < 380) {
      g.in = 1.2; b.vx = b.vy = 0; b.x = h.h[0]; b.y = h.h[1]; g.sfx('coin');
      const diff = g.strokes - h.par;
      g.float(g.strokes === 1 ? '¡Hoyo en uno!' : diff < 0 ? 'Bajo par' : diff === 0 ? 'Par' : `+${diff}`, W / 2, H / 2, diff < 0 ? 'Y' : '5');
      if (diff < 0) g.burst(b.x, b.y, 'Y', 20);
    }
    g.hud(`Hoyo ${g.hole + 1}/9 · Par ${h.par} · Golpes ${g.strokes}`);
  },
  draw(g) {
    g.mosaico('cesped', 0, 0, W, H, { s: 2 });
    const h = g.hoyos[g.hole];
    for (const d of g.deco) g.spr(d.tipo, d.x, d.y, { s: d.tipo === 'flor' ? 2.4 : 2.6, f: d.tipo === 'flor' ? d.f : 0, a: d.tipo === 'arbusto' ? 0.95 : 1 });
    for (const r of h.water) { g.rect(r[0] - 2, r[1] - 2, r[2] + 4, r[3] + 4, 'B'); g.mosaico('agua', r[0], r[1], r[2], r[3], { s: 2, f: Math.floor(g.t * 2) % 2 }); }
    for (const r of h.sand) { g.rect(r[0] - 2, r[1] - 2, r[2] + 4, r[3] + 4, 'Y'); g.mosaico('arena', r[0], r[1], r[2], r[3], { s: 2 }); }
    for (const w of paredes(g)) { g.rect(w.x + 3, w.y + 3, w.w, w.h, '0', 0.35); g.mosaico('madera', w.x, w.y, w.w, w.h, { s: 2 }); g.rect(w.x, w.y, w.w, 2, 'k', 0.6); }
    for (const [x, y, w, hh] of [[0, 0, W, 6], [0, H - 6, W, 6], [0, 0, 6, H], [W - 6, 0, 6, H]]) { g.mosaico('madera', x, y, w, hh, { s: 2 }); g.rect(x, y, w, hh, '0', 0.15); }
    g.spr('hoyo', h.h[0], h.h[1], { s: 2.4 });
    g.spr('bandera', h.h[0], h.h[1], { ox: 0.125, oy: 1, s: 4, f: Math.floor(g.t * 4) % 2 });
    const b = g.ball;
    if (g.drag) {
      const dx = b.x - g.mouse.x, dy = b.y - g.mouse.y, d = Math.min(160, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
      for (let i = 1; i <= 8; i++) g.rect(b.x + Math.cos(a) * d * i / 8 - 2, b.y + Math.sin(a) * d * i / 8 - 2, 4, 4, d > 120 ? 'R' : d > 60 ? 'Y' : 'L', 0.4 + i * 0.07);
    }
    if (g.in <= 0) { g.rect(b.x - 5, b.y + 3, 12, 6, '0', 0.3); g.spr('pelota', b.x, b.y, { s: 2.6 }); }
    if (g.card.length) g.txt(g.card.join(' · '), W / 2, H - 14, { c: '5' });
  },
});
