// Serpiente (Phaser, pixel art). Grilla de 20x20 con cola de giros para no perder teclas.
// Rejugable: cada 4 manzanas aparece una roca (el mapa cambia en cada partida), manzana dorada (+5),
// cristal de hielo (frena 4 s) y combo por comer rápido (x2, x3...).
const N = 20, C = 24;
const DIRS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
const ocupada = (g, x, y) => g.snake.some(s => s.x === x && s.y === y) || g.rocas.some(r => r.x === x && r.y === y) ||
  [g.food, g.gold, g.ice].some(f => f && f.x === x && f.y === y);

function libre(g, lejosCabeza) {
  for (let i = 0; i < 500; i++) {
    const p = { x: g.ri(0, N - 1), y: g.ri(0, N - 1) };
    if (ocupada(g, p.x, p.y)) continue;
    if (lejosCabeza && Math.abs(p.x - g.snake[0].x) + Math.abs(p.y - g.snake[0].y) < 4) continue; // nunca una roca en la cara
    return p;
  }
  return null;
}
const centro = v => v * C + C / 2;

Kit.game({
  w: N * C, h: N * C, bg: 'g',
  controls: 'Flechas o WASD para girar · comé rápido para hacer combo · el hielo te frena · las rocas matan',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  medallas: [15, 40, 80],
  init(g) {
    g.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    g.rocas = []; g.food = g.gold = g.ice = null;
    g.dir = [1, 0]; g.queue = []; g.timer = 0; g.step = 0.14; g.frio = 0; g.combo = 0; g.ultima = -9; g.comidas = 0;
    g.food = libre(g);
  },
  update(g, dt) {
    for (const k in DIRS) if (g.hit(k)) g.queue.push(DIRS[k]);
    if (g.gold && (g.gold.t -= dt) <= 0) g.gold = null;
    if (g.ice && (g.ice.t -= dt) <= 0) g.ice = null;
    g.frio = Math.max(0, g.frio - dt);
    if ((g.timer += dt) < g.step * (g.frio > 0 ? 1.7 : 1)) return;
    g.timer = 0;
    while (g.queue.length) {
      const q = g.queue.shift();
      if ((q[0] !== -g.dir[0] || q[1] !== -g.dir[1]) && (q[0] !== g.dir[0] || q[1] !== g.dir[1])) { g.dir = q; break; }
    }
    const h = { x: g.snake[0].x + g.dir[0], y: g.snake[0].y + g.dir[1] };
    const eat = h.x === g.food.x && h.y === g.food.y;
    const body = eat ? g.snake : g.snake.slice(0, -1);
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.some(s => s.x === h.x && s.y === h.y) || g.rocas.some(r => r.x === h.x && r.y === h.y)) {
      g.shake(10); g.sfx('hit'); g.burst(centro(g.snake[0].x), centro(g.snake[0].y), 'G', 20);
      return g.over(`Largo final: ${g.snake.length}`);
    }
    g.snake.unshift(h);
    if (eat) {
      g.combo = g.t - g.ultima < 3 ? g.combo + 1 : 1; g.ultima = g.t;
      const pts = Math.min(g.combo, 5);
      g.add(pts); g.sfx('coin'); g.burst(centro(h.x), centro(h.y), 'R', 10);
      if (pts > 1) g.float('x' + pts, centro(h.x), h.y * C - 4, 'Y');
      g.step = Math.max(0.055, g.step * 0.97);
      if (++g.comidas % 4 === 0) { const r = libre(g, true); if (r) { g.rocas.push(r); g.burst(centro(r.x), centro(r.y), '4', 8); } }
      g.food = libre(g) || g.food;
      if (!g.gold && Math.random() < 0.18) { const p = libre(g); if (p) g.gold = Object.assign(p, { t: 5 }); }
      if (!g.ice && Math.random() < 0.12) { const p = libre(g); if (p) g.ice = Object.assign(p, { t: 6 }); }
    } else g.snake.pop();
    if (g.gold && h.x === g.gold.x && h.y === g.gold.y) {
      g.add(5); g.sfx('power'); g.float('+5', centro(h.x), h.y * C, 'Y'); g.gold = null;
      g.snake.push({ ...g.snake[g.snake.length - 1] });
    }
    if (g.ice && h.x === g.ice.x && h.y === g.ice.y) { g.frio = 4; g.sfx('power'); g.float('lento', centro(h.x), h.y * C, 'C'); g.ice = null; }
    g.hud(`Largo ${g.snake.length}${g.frio > 0 ? ' · Lento' : ''}${g.combo > 1 ? ' · Combo x' + Math.min(g.combo, 5) : ''}`);
  },
  draw(g) {
    g.mosaico('pasto');
    for (const r of g.rocas) g.spr('roca', centro(r.x), centro(r.y));
    const bob = Math.sin(g.t * 6) * 1;
    g.spr('manzana', centro(g.food.x), centro(g.food.y) + bob);
    if (g.gold && !(g.gold.t < 1.5 && Math.floor(g.t * 8) % 2)) g.spr('dorada', centro(g.gold.x), centro(g.gold.y) + bob);
    if (g.ice && !(g.ice.t < 1.5 && Math.floor(g.t * 8) % 2)) g.spr('hielo', centro(g.ice.x), centro(g.ice.y) - bob);
    // cuerpo: puentes entre segmentos y "cuentas" encima
    const L = g.snake.length;
    for (let i = 1; i < L; i++) {
      const a = g.snake[i - 1], b = g.snake[i];
      if (a.x === b.x && a.y === b.y) continue;
      const x = Math.min(centro(a.x), centro(b.x)), y = Math.min(centro(a.y), centro(b.y));
      g.rect(x - (a.x === b.x ? 8 : 0), y - (a.y === b.y ? 8 : 0), a.x === b.x ? 16 : C, a.y === b.y ? 16 : C, g.frio > 0 ? 'c' : 'G');
    }
    for (let i = L - 1; i >= 1; i--) {
      const s = g.snake[i], t = g.frio > 0 ? 'C' : null;
      if (i === L - 1 && L > 1) {
        const p = g.snake[i - 1], ang = Math.atan2(s.y - p.y, s.x - p.x) - Math.PI; // la punta mira hacia afuera
        g.spr('cola', centro(s.x), centro(s.y), { r: ang, t });
      } else g.spr('cuerpo', centro(s.x), centro(s.y), { t });
    }
    const hd = g.snake[0];
    g.spr('cabeza', centro(hd.x), centro(hd.y), { r: Math.atan2(g.dir[1], g.dir[0]), f: Math.floor(g.t * 3) % 4 === 0 ? 1 : 0, t: g.frio > 0 ? 'C' : null });
  },
});
