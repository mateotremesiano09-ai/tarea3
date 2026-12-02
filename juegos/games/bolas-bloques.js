// Bolas y Bloques: apuntás, sale una ráfaga; cada bloque tiene vida = número. Los +1 suman bolas.
const COLS = 7, CS = 60, W = COLS * CS, H = 640, TOPY = 40, BR = 6;

function nuevaFila(g) {
  for (const b of g.blocks) b.row++;
  for (const p of g.plus) p.row++;
  const libres = g.shuffle([...Array(COLS).keys()]);
  const n = g.ri(2, Math.min(5, 2 + Math.floor(g.turn / 4)));
  for (let i = 0; i < n; i++) g.blocks.push({ col: libres[i], row: 0, hp: Math.random() < 0.25 ? g.turn * 2 : g.turn });
  g.plus.push({ col: libres[n], row: 0 });
}
const brect = b => ({ x: b.col * CS + 3, y: TOPY + b.row * CS + 3, w: CS - 6, h: CS - 6 });

Kit.game({
  w: W, h: H, bg: '#1a1b2e',
  controls: 'Apuntá con el mouse y hacé clic (o soltá) para disparar',
  scoreLabel: 'Ronda',
  init(g) { g.blocks = []; g.plus = []; g.turn = 1; g.nballs = 1; g.ox = W / 2; g.balls = []; g.toFire = 0; nuevaFila(g); g.score = 1; },
  update(g, dt) {
    const OY = H - 20;
    if (!g.balls.length && !g.toFire) {
      g.aim = Math.atan2(g.mouse.y - OY, g.mouse.x - g.ox);
      if (g.aim > -0.15) g.aim = g.aim > Math.PI / 2 ? -Math.PI + 0.15 : -0.15;
      if (g.mouse.click) { g.toFire = g.nballs; g.fireT = 0; g.firstBack = null; g.ronda = 0; g.sfx('shoot'); }
      return;
    }
    // rondas largas: a los 3 s se acelera sola (×2, luego ×3); clic también acelera
    g.ronda += dt; if (g.mouse.click) g.ronda = Math.max(g.ronda, 3);
    g.turbo = g.ronda > 6 ? 3 : g.ronda > 3 ? 2 : 1; dt *= g.turbo;
    if (g.toFire && (g.fireT -= dt) <= 0) {
      g.fireT = 0.07; g.toFire--;
      g.balls.push({ x: g.ox, y: OY, vx: Math.cos(g.aim) * 620, vy: Math.sin(g.aim) * 620 });
    }
    const steps = 4 * g.turbo; // más sub-pasos al acelerar para no atravesar bloques
    for (const b of g.balls) for (let s = 0; s < steps && !b.done; s++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx); }
      if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx); }
      if (b.y < TOPY + BR) { b.y = TOPY + BR; b.vy = Math.abs(b.vy); }
      if (b.y > OY && b.vy > 0) { b.done = true; if (g.firstBack == null) g.firstBack = g.clamp(b.x, 20, W - 20); continue; }
      for (const bl of g.blocks) {
        const r = brect(bl);
        if (bl.hp <= 0 || b.x + BR < r.x || b.x - BR > r.x + r.w || b.y + BR < r.y || b.y - BR > r.y + r.h) continue;
        const ox = Math.min(b.x + BR - r.x, r.x + r.w - b.x + BR), oy = Math.min(b.y + BR - r.y, r.y + r.h - b.y + BR);
        if (ox < oy) b.vx = b.x < r.x + r.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx); else b.vy = b.y < r.y + r.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
        bl.hp--; g.tone(300 + Math.min(bl.hp, 40) * 15, 0.03, 'square', 0.02);
        if (bl.hp <= 0) { g.burst(r.x + r.w / 2, r.y + r.h / 2, `hsl(${(bl.row * 40 + bl.col * 20) % 360},80%,60%)`, 12); }
        break;
      }
      for (const p of g.plus) if (!p.got && Math.hypot(b.x - (p.col * CS + CS / 2), b.y - (TOPY + p.row * CS + CS / 2)) < 16) { p.got = true; g.extra = (g.extra || 0) + 1; g.sfx('coin'); }
    }
    g.blocks = g.blocks.filter(b => b.hp > 0); g.plus = g.plus.filter(p => !p.got);
    g.balls = g.balls.filter(b => !b.done);
    if (!g.balls.length && !g.toFire) {
      g.ox = g.firstBack ?? g.ox; g.nballs += g.extra || 0; g.extra = 0;
      g.turn++; g.score = g.turn; nuevaFila(g);
      g.plus = g.plus.filter(p => TOPY + (p.row + 1) * CS < H - 30);
      if (g.blocks.some(b => TOPY + (b.row + 1) * CS > H - 30)) return g.over(`Llegaste a la ronda ${g.turn}`);
    }
    g.hud(`Bolas: ${g.nballs}${g.turbo > 1 && g.balls.length ? ` · Velocidad ×${g.turbo}` : ""}`);
  },
  draw(g, k) {
    g.clear();
    for (const bl of g.blocks) {
      const r = brect(bl), hue = 200 - Math.min(bl.hp / (g.turn * 2), 1) * 200;
      g.rrect(r.x, r.y, r.w, r.h, 8, `hsl(${hue},75%,55%)`); g.text(bl.hp, r.x + r.w / 2, r.y + r.h / 2 + 1, 20, '#111');
    }
    for (const p of g.plus) { const x = p.col * CS + CS / 2, y = TOPY + p.row * CS + CS / 2; k.strokeStyle = '#7dff6b'; k.lineWidth = 3; k.beginPath(); k.arc(x, y, 12 + Math.sin(g.t * 5) * 2, 0, 6.28); k.stroke(); g.text('+1', x, y, 12, '#7dff6b'); }
    for (const b of g.balls) g.circle(b.x, b.y, BR, '#fff');
    g.box(0, H - 14, W, 1, '#444');
    g.circle(g.ox, H - 20, BR, '#fff');
    if (!g.balls.length && !g.toFire && g.playing && g.aim) {
      for (let i = 1; i < 14; i++) g.circle(g.ox + Math.cos(g.aim) * i * 22, H - 20 + Math.sin(g.aim) * i * 22, 3, 'rgba(255,255,255,.4)');
      g.text('x' + g.nballs, g.ox + 22, H - 34, 13, '#aaa');
    }
  },
});
