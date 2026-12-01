// Rompeladrillos: niveles, ladrillos con vida, bonus (ancha, multibola, vida) y sub-pasos anti-túnel.
const W = 480, H = 560, COLS = 10, BW = 44, BH = 18;
const COLORS = ['#4ad991', '#4aa8ff', '#b07aff', '#ff6b6b'];

function nivel(g) {
  g.bricks = [];
  const rows = Math.min(4 + g.level, 9);
  for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) {
    if (g.level % 2 === 0 && (r + c) % 4 === 0) continue; // patrón distinto en niveles pares
    const hp = 1 + Math.floor((rows - r - 1) / 3) + (g.level > 3 ? 1 : 0);
    g.bricks.push({ x: 10 + c * (BW + 2), y: 60 + r * (BH + 4), w: BW, h: BH, hp: Math.min(hp, 4) });
  }
  g.balls = [{ x: 0, y: 0, vx: 0, vy: 0, stuck: true }];
  g.speed = 330 + g.level * 25;
  g.drops = [];
}

Kit.game({
  w: W, h: H, bg: '#0b0f22',
  controls: 'Mouse o ← → para mover · Clic o Espacio para lanzar',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  init(g) {
    g.p = { x: W / 2 - 40, y: H - 30, w: 80, h: 12 }; g.lives = 3; g.level = 1; g.wide = 0;
    nivel(g);
  },
  update(g, dt) {
    const p = g.p;
    if (g.down('ArrowLeft', 'a')) p.x -= 520 * dt, g.useKeys = true;
    if (g.down('ArrowRight', 'd')) p.x += 520 * dt, g.useKeys = true;
    if (g.mouse.down || (!g.useKeys && g.mouse.x)) p.x = g.mouse.x - p.w / 2;
    if (g.wide > 0 && (g.wide -= dt) <= 0) p.w = 80;
    p.x = g.clamp(p.x, 0, W - p.w);
    const launch = g.hit(' ') || g.mouse.click;
    for (const b of g.balls) {
      if (b.stuck) {
        b.x = p.x + p.w / 2; b.y = p.y - 7;
        if (launch) { b.stuck = false; const a = -Math.PI / 2 + g.rnd(-0.4, 0.4); b.vx = Math.cos(a) * g.speed; b.vy = Math.sin(a) * g.speed; g.sfx('jump'); }
        continue;
      }
      const steps = 4;
      for (let s = 0; s < steps; s++) {
        b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
        if (b.x < 6) b.x = 6, b.vx = Math.abs(b.vx);
        if (b.x > W - 6) b.x = W - 6, b.vx = -Math.abs(b.vx);
        if (b.y < 6) b.y = 6, b.vy = Math.abs(b.vy);
        if (b.vy > 0 && b.y + 6 > p.y && b.y < p.y + p.h && b.x > p.x - 6 && b.x < p.x + p.w + 6) {
          const rel = (b.x - (p.x + p.w / 2)) / (p.w / 2);
          const a = -Math.PI / 2 + rel * 1.05;
          b.vx = Math.cos(a) * g.speed; b.vy = Math.sin(a) * g.speed; b.y = p.y - 6; g.sfx('click');
        }
        for (const br of g.bricks) {
          if (br.hp <= 0 || b.x + 6 < br.x || b.x - 6 > br.x + br.w || b.y + 6 < br.y || b.y - 6 > br.y + br.h) continue;
          const ox = Math.min(b.x + 6 - br.x, br.x + br.w - (b.x - 6)), oy = Math.min(b.y + 6 - br.y, br.y + br.h - (b.y - 6));
          if (ox < oy) b.vx = b.x < br.x + br.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx);
          else b.vy = b.y < br.y + br.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
          br.hp--; g.add(10); g.sfx('coin');
          if (br.hp <= 0) {
            g.burst(br.x + br.w / 2, br.y + br.h / 2, COLORS[0], 10);
            if (Math.random() < 0.12) g.drops.push({ x: br.x + br.w / 2, y: br.y, type: g.pick(['ancha', 'multi', 'vida']) });
          }
          break;
        }
      }
    }
    g.balls = g.balls.filter(b => b.y < H + 10);
    if (!g.balls.length) {
      g.lives--; g.sfx('hit'); g.shake(8);
      if (g.lives <= 0) return g.over(`Llegaste al nivel ${g.level}`);
      g.balls = [{ stuck: true, x: 0, y: 0, vx: 0, vy: 0 }];
    }
    for (const d of g.drops) {
      d.y += 150 * dt;
      if (d.y > p.y - 6 && d.y < p.y + p.h && d.x > p.x && d.x < p.x + p.w) {
        d.y = H + 99; g.sfx('power'); g.float(d.type, d.x, p.y - 10, '#ffd84a');
        if (d.type === 'ancha') { p.w = 130; g.wide = 12; }
        if (d.type === 'vida') g.lives++;
        if (d.type === 'multi') {
          const src = g.balls.find(b => !b.stuck);
          if (src) for (const a of [-0.5, 0.5]) { const ang = Math.atan2(src.vy, src.vx) + a; g.balls.push({ x: src.x, y: src.y, vx: Math.cos(ang) * g.speed, vy: Math.sin(ang) * g.speed }); }
        }
      }
    }
    g.drops = g.drops.filter(d => d.y < H);
    g.bricks = g.bricks.filter(b => b.hp > 0);
    if (!g.bricks.length) { g.level++; g.add(100); g.sfx('win'); nivel(g); }
    g.hud(`Nivel ${g.level} · Vidas ${g.lives}`);
  },
  draw(g) {
    g.clear();
    for (const b of g.bricks) { g.rrect(b.x, b.y, b.w, b.h, 4, COLORS[b.hp - 1]); g.box(b.x + 3, b.y + 3, b.w - 6, 3, 'rgba(255,255,255,.25)'); }
    for (const d of g.drops) { g.rrect(d.x - 14, d.y - 7, 28, 14, 7, d.type === 'vida' ? '#ff6b6b' : d.type === 'ancha' ? '#4aa8ff' : '#b07aff'); g.text(d.type[0].toUpperCase(), d.x, d.y + 1, 11); }
    g.rrect(g.p.x, g.p.y, g.p.w, g.p.h, 6, '#e6ebff');
    for (const b of g.balls) g.circle(b.x, b.y, 6, '#ffd84a');
    if (g.balls.some(b => b.stuck)) g.text('Clic o Espacio para lanzar', W / 2, H / 2 + 60, 16, '#8b95b8');
  },
});
