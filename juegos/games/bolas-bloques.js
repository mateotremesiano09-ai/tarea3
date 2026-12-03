// Bolas y Bloques (Phaser, pixel art): apuntás, sale una ráfaga; cada bloque tiene vida = número. Los +1 suman bolas.
// Rejugable: bloques-bomba (al romperse destruyen a sus vecinos) y anillos de láser (al tocarlos borran su fila).
const COLS = 7, CS = 60, W = COLS * CS, H = 640, TOPY = 40, BR = 6;

function nuevaFila(g) {
  for (const b of g.blocks) b.row++;
  for (const p of g.plus) p.row++;
  const libres = g.shuffle([...Array(COLS).keys()]);
  const n = g.ri(2, Math.min(5, 2 + Math.floor(g.turn / 4)));
  for (let i = 0; i < n; i++) g.blocks.push({ col: libres[i], row: 0, hp: Math.random() < 0.25 ? g.turn * 2 : g.turn, bomba: g.turn > 3 && Math.random() < 0.08 });
  g.plus.push({ col: libres[n], row: 0 });
  if (g.turn > 2 && Math.random() < 0.2 && libres[n + 1] != null) g.plus.push({ col: libres[n + 1], row: 0, laser: true });
}
const brect = b => ({ x: b.col * CS + 3, y: TOPY + b.row * CS + 3, w: CS - 6, h: CS - 6 });

Kit.game({
  w: W, h: H, px: 2, bg: '1', medallas: [20, 40, 70],
  controls: 'Apuntá con el mouse y hacé clic para disparar · los bloques bomba explotan a sus vecinos · el anillo celeste borra su fila',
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
        if (bl.hp <= 0) {
          g.burst(r.x + r.w / 2, r.y + r.h / 2, 'c', 12);
          if (bl.bomba) { g.sfx('boom'); g.shake(6); for (const o of g.blocks) if (o !== bl && Math.abs(o.col - bl.col) <= 1 && Math.abs(o.row - bl.row) <= 1) { o.hp = 0; g.burst(brect(o).x + 27, brect(o).y + 27, 'O', 10); } }
        }
        break;
      }
      for (const p of g.plus) if (!p.got && Math.hypot(b.x - (p.col * CS + CS / 2), b.y - (TOPY + p.row * CS + CS / 2)) < 16) {
        p.got = true;
        if (p.laser) { g.sfx('power'); g.laserFx = { y: TOPY + p.row * CS + CS / 2, t: 0.3 }; for (const o of g.blocks) if (o.row === p.row) { o.hp = 0; g.burst(brect(o).x + 27, brect(o).y + 27, 'c', 10); } }
        else { g.extra = (g.extra || 0) + 1; g.sfx('coin'); }
      }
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
  draw(g) {
    // el fondo es el 'escenario' del arte (lo pone el kit)
    for (let x = 0; x <= W; x += CS) g.rect(x, TOPY, 1, H - TOPY - 14, '2');
    for (const bl of g.blocks) {
      const r = brect(bl), f = Math.min(bl.hp / (g.turn * 2), 1);
      g.spr('bloque', r.x, r.y, { ox: 0, oy: 0, t: bl.bomba ? 'O' : f > 0.66 ? 'R' : f > 0.4 ? 'P' : f > 0.2 ? 'B' : 'c' });
      if (bl.bomba) g.spr('mecha', r.x + r.w / 2, r.y + 18, { s: 2 });
      g.txt(bl.hp, r.x + r.w / 2, r.y + r.h / 2 + (bl.bomba ? 10 : 1), { c: '0', sombra: false });
    }
    for (const p of g.plus) g.spr(p.laser ? 'laser' : 'mas', p.col * CS + CS / 2, TOPY + p.row * CS + CS / 2, { s: 2 + Math.sin(g.t * 5) * 0.3 });
    if (g.laserFx && (g.laserFx.t -= 1 / 60) > 0) g.rect(0, g.laserFx.y - 4, W, 8, 'C', g.laserFx.t * 3);
    for (const b of g.balls) g.spr('bola', b.x, b.y, { s: 3 });
    g.rect(0, H - 14, W, 2, '3');
    g.spr('bola', g.ox, H - 20, { s: 3 });
    if (!g.balls.length && !g.toFire && g.playing && g.aim) {
      for (let i = 1; i < 14; i++) g.rect(g.ox + Math.cos(g.aim) * i * 22 - 2, H - 20 + Math.sin(g.aim) * i * 22 - 2, 4, 4, '4', 1 - i / 16);
      g.txt('x' + g.nballs, g.ox + 24, H - 34, { c: '4' });
    }
    g.txt(`RONDA ${g.turn}`, W / 2, 20, { c: '4' });
  },
});
