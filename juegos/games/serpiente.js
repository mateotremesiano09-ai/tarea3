// Serpiente: grilla de 20x20, cola de giros para no perder teclas, manzana dorada temporal.
const N = 20, C = 24;
const DIRS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };

function libre(g) {
  let p;
  do p = { x: g.ri(0, N - 1), y: g.ri(0, N - 1) };
  while (g.snake.some(s => s.x === p.x && s.y === p.y) || (g.food && g.food.x === p.x && g.food.y === p.y));
  return p;
}

Kit.game({
  w: N * C, h: N * C, bg: '#0d1b14',
  controls: 'Flechas o WASD para girar · Esc pausa',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  init(g) {
    g.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    g.dir = [1, 0]; g.queue = []; g.timer = 0; g.step = 0.14;
    g.food = null; g.food = libre(g); g.gold = null;
  },
  update(g, dt) {
    for (const k in DIRS) if (g.hit(k)) g.queue.push(DIRS[k]);
    if (g.gold && (g.gold.t -= dt) <= 0) g.gold = null;
    if ((g.timer += dt) < g.step) return;
    g.timer = 0;
    while (g.queue.length) {
      const q = g.queue.shift();
      if (q[0] !== -g.dir[0] || q[1] !== -g.dir[1]) { if (q[0] !== g.dir[0] || q[1] !== g.dir[1]) { g.dir = q; break; } }
    }
    const h = { x: g.snake[0].x + g.dir[0], y: g.snake[0].y + g.dir[1] };
    const eat = h.x === g.food.x && h.y === g.food.y;
    const eatGold = g.gold && h.x === g.gold.x && h.y === g.gold.y;
    const body = eat ? g.snake : g.snake.slice(0, -1);
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.some(s => s.x === h.x && s.y === h.y)) {
      g.shake(10); g.sfx('hit'); return g.over(`Largo final: ${g.snake.length}`);
    }
    g.snake.unshift(h);
    if (eat) {
      g.add(1); g.sfx('coin'); g.burst(h.x * C + C / 2, h.y * C + C / 2, '#ff5a5a', 10);
      g.step = Math.max(0.055, g.step * 0.97);
      g.food = libre(g);
      if (!g.gold && Math.random() < 0.18) g.gold = Object.assign(libre(g), { t: 5 });
    } else g.snake.pop();
    if (eatGold) {
      g.add(5); g.sfx('power'); g.float('+5', h.x * C + C / 2, h.y * C, '#ffd84a'); g.gold = null;
      g.snake.push({ ...g.snake[g.snake.length - 1] });
    }
    g.hud('Largo: ' + g.snake.length);
  },
  draw(g, k) {
    g.clear();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) g.box(x * C, y * C, C, C, '#10221a');
    g.circle(g.food.x * C + C / 2, g.food.y * C + C / 2, C * 0.38, '#ff4d4d');
    g.box(g.food.x * C + C / 2 - 1, g.food.y * C + 3, 3, 5, '#5a3');
    if (g.gold) {
      const a = g.gold.t < 1.5 && Math.floor(g.t * 8) % 2;
      if (!a) g.circle(g.gold.x * C + C / 2, g.gold.y * C + C / 2, C * 0.4, '#ffd84a');
    }
    const L = g.snake.length;
    g.snake.forEach((s, i) => {
      const l = 55 - (i / L) * 25;
      g.rrect(s.x * C + 2, s.y * C + 2, C - 4, C - 4, 6, `hsl(140,70%,${l}%)`);
    });
    const hd = g.snake[0], [dx, dy] = g.dir;
    const cx = hd.x * C + C / 2, cy = hd.y * C + C / 2;
    for (const sgn of [-1, 1]) g.circle(cx + dx * 4 - dy * 5 * sgn, cy + dy * 4 + dx * 5 * sgn, 3, '#082');
  },
});
