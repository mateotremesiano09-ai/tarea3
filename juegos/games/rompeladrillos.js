// Rompeladrillos (Phaser, pixel art). Sub-pasos anti-túnel, ladrillos con vida y bonus.
// Rejugable: cada nivel elige una forma al azar (pirámide, diamante, columnas, tablero, huecos...),
// desde el nivel 3 aparecen ladrillos de metal irrompibles, bonus de fuego (atraviesa) y lento,
// y un multiplicador que crece mientras rompés sin que la pelota toque la paleta.
const W = 480, H = 560, COLS = 10, BW = 44, BH = 18, BR = 6;
const FORMAS = {
  completo: () => true,
  piramide: (r, c, R) => Math.abs(c - 4.5) <= r * 0.6 + 0.5,
  diamante: (r, c, R) => Math.abs(c - 4.5) + Math.abs(r - (R - 1) / 2) * 1.3 <= 5,
  columnas: (r, c) => c % 3 !== 2,
  tablero: (r, c) => (r + c) % 2 === 0,
  huecos: () => Math.random() > 0.25,
};
const BONUS = { ancha: ['B', 'A'], multi: ['P', 'M'], vida: ['R', '♥'], lento: ['c', 'L'], fuego: ['o', 'F'] };

function nivel(g) {
  g.bricks = [];
  const rows = Math.min(4 + g.level, 9), forma = g.level === 1 ? 'completo' : g.pick(Object.keys(FORMAS));
  for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) {
    if (!FORMAS[forma](r, c, rows)) continue;
    const metal = g.level >= 3 && Math.random() < 0.06 + g.level * 0.01;
    const hp = metal ? 99 : Math.min(4, 1 + Math.floor((rows - r - 1) / 3) + (g.level > 3 ? 1 : 0));
    g.bricks.push({ x: 10 + c * (BW + 2), y: 60 + r * (BH + 4), w: BW, h: BH, hp, max: hp, metal });
  }
  if (!g.bricks.some(b => !b.metal)) return nivel(g);
  g.balls = [{ x: 0, y: 0, vx: 0, vy: 0, stuck: true }];
  g.speed = 330 + g.level * 25; g.drops = []; g.forma = forma;
}
const vel = (g, b) => g.speed * (g.lento > 0 ? 0.65 : 1);

Kit.game({
  w: W, h: H, bg: '1',
  controls: 'Mouse o ← → para mover · Clic o Espacio para lanzar · romper seguido sin tocar la paleta multiplica',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  medallas: [800, 3000, 7000],
  init(g) { g.p = { x: W / 2 - 40, y: H - 34, w: 80, h: 14 }; g.lives = 3; g.level = 1; g.wide = 0; g.lento = 0; g.fuego = 0; g.mult = 1; nivel(g); },
  update(g, dt) {
    const p = g.p;
    if (g.down('ArrowLeft', 'a')) p.x -= 520 * dt, g.useKeys = true;
    if (g.down('ArrowRight', 'd')) p.x += 520 * dt, g.useKeys = true;
    if (g.mouse.down || (!g.useKeys && g.mouse.x)) p.x = g.mouse.x - p.w / 2;
    if (g.wide > 0 && (g.wide -= dt) <= 0) p.w = 80;
    g.lento = Math.max(0, g.lento - dt); g.fuego = Math.max(0, g.fuego - dt);
    p.x = g.clamp(p.x, 0, W - p.w);
    const launch = g.hit(' ') || g.mouse.click;
    for (const b of g.balls) {
      if (b.stuck) {
        b.x = p.x + p.w / 2; b.y = p.y - BR - 1;
        if (launch) { b.stuck = false; const a = -Math.PI / 2 + g.rnd(-0.4, 0.4); b.vx = Math.cos(a) * vel(g); b.vy = Math.sin(a) * vel(g); g.sfx('jump'); }
        continue;
      }
      // mantener la rapidez según "lento"
      const sp = Math.hypot(b.vx, b.vy) || 1, objetivo = vel(g); b.vx *= objetivo / sp; b.vy *= objetivo / sp;
      for (let s = 0; s < 4; s++) {
        b.x += b.vx * dt / 4; b.y += b.vy * dt / 4;
        if (b.x < BR) b.x = BR, b.vx = Math.abs(b.vx);
        if (b.x > W - BR) b.x = W - BR, b.vx = -Math.abs(b.vx);
        if (b.y < BR + 30) b.y = BR + 30, b.vy = Math.abs(b.vy);
        if (b.vy > 0 && b.y + BR > p.y && b.y < p.y + p.h && b.x > p.x - BR && b.x < p.x + p.w + BR) {
          const rel = (b.x - (p.x + p.w / 2)) / (p.w / 2), a = -Math.PI / 2 + rel * 1.05;
          b.vx = Math.cos(a) * vel(g); b.vy = Math.sin(a) * vel(g); b.y = p.y - BR; g.sfx('click'); g.mult = 1;
        }
        for (const br of g.bricks) {
          if (br.hp <= 0 || b.x + BR < br.x || b.x - BR > br.x + br.w || b.y + BR < br.y || b.y - BR > br.y + br.h) continue;
          const atraviesa = g.fuego > 0 && !br.metal;
          if (!atraviesa) {
            const ox = Math.min(b.x + BR - br.x, br.x + br.w - (b.x - BR)), oy = Math.min(b.y + BR - br.y, br.y + br.h - (b.y - BR));
            if (ox < oy) b.vx = b.x < br.x + br.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx);
            else b.vy = b.y < br.y + br.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
          }
          if (br.metal) { g.sfx('click'); br.flash = 0.1; break; }
          br.hp = atraviesa ? 0 : br.hp - 1; g.add(10 * g.mult); g.sfx('coin');
          if (br.hp <= 0) {
            g.mult = Math.min(8, g.mult + 1);
            g.burst(br.x + br.w / 2, br.y + br.h / 2, ['G', 'B', 'P', 'R'][br.max - 1] || 'G', 10);
            if (Math.random() < 0.13) g.drops.push({ x: br.x + br.w / 2, y: br.y, type: g.pick(Object.keys(BONUS)) });
          }
          if (!atraviesa) break;
        }
      }
    }
    g.balls = g.balls.filter(b => b.y < H + 10);
    if (!g.balls.length) {
      g.lives--; g.sfx('hit'); g.shake(8); g.mult = 1; g.fuego = 0;
      if (g.lives <= 0) return g.over(`Llegaste al nivel ${g.level}`);
      g.balls = [{ stuck: true, x: 0, y: 0, vx: 0, vy: 0 }];
    }
    for (const d of g.drops) {
      d.y += 150 * dt;
      if (d.y > p.y - 6 && d.y < p.y + p.h && d.x > p.x - 8 && d.x < p.x + p.w + 8) {
        d.y = H + 99; g.sfx('power'); g.float(d.type, d.x, p.y - 12, 'Y');
        if (d.type === 'ancha') { p.w = 130; g.wide = 12; }
        if (d.type === 'vida') g.lives = Math.min(5, g.lives + 1);
        if (d.type === 'lento') g.lento = 8;
        if (d.type === 'fuego') g.fuego = 6;
        if (d.type === 'multi') {
          const src = g.balls.find(b => !b.stuck);
          if (src) for (const a of [-0.5, 0.5]) { const ang = Math.atan2(src.vy, src.vx) + a; g.balls.push({ x: src.x, y: src.y, vx: Math.cos(ang) * vel(g), vy: Math.sin(ang) * vel(g) }); }
        }
      }
    }
    g.drops = g.drops.filter(d => d.y < H);
    g.bricks = g.bricks.filter(b => b.hp > 0);
    for (const b of g.bricks) if (b.flash) b.flash = Math.max(0, b.flash - dt);
    if (!g.bricks.some(b => !b.metal)) { g.level++; g.add(100 * g.level); g.sfx('win'); g.float(`Nivel ${g.level}`, W / 2, H / 2, 'Y'); nivel(g); }
    g.hud(`Nivel ${g.level} · x${g.mult}${g.fuego > 0 ? ' · Fuego' : ''}${g.lento > 0 ? ' · Lento' : ''}`);
  },
  draw(g) {
    g.mosaico('fondo');
    for (const b of g.bricks) {
      const f = b.metal ? 4 : b.max - 1;
      g.spr('ladrillo', b.x, b.y, { f, ox: 0, oy: 0, t: b.flash ? '5' : null });
      if (!b.metal && b.hp < b.max) g.spr('grieta', b.x, b.y, { ox: 0, oy: 0, a: 0.5 + (b.max - b.hp) * 0.2 });
    }
    for (const d of g.drops) { const [c, l] = BONUS[d.type]; g.spr('capsula', d.x, d.y, { t: c }); g.txt(l, d.x, d.y, { s: 1, c: '0', sombra: false }); }
    const p = g.p, t = g.fuego > 0 ? 'O' : null;
    g.spr('palIzq', p.x, p.y, { ox: 0, oy: 0, t }); g.spr('palDer', p.x + p.w - 12, p.y, { ox: 0, oy: 0, t });
    g.spr('palMed', p.x + 12, p.y, { ox: 0, oy: 0, sx: p.w - 24, t });
    for (const b of g.balls) { if (g.fuego > 0) g.rect(b.x - 3, b.y + 3, 6, 6, 'o', 0.5); g.spr('pelota', b.x, b.y, { t: g.fuego > 0 ? 'O' : null }); }
    // barra superior: vidas y nivel
    g.rect(0, 0, W, 28, '0', 0.6);
    for (let i = 0; i < g.lives; i++) g.spr('corazon', 16 + i * 20, 14);
    g.txt(`NIVEL ${g.level}`, W / 2, 14);
    g.txt(`x${g.mult}`, W - 24, 14, { c: g.mult > 3 ? 'Y' : '4' });
    if (g.balls.some(b => b.stuck)) g.txt('Clic o Espacio para lanzar', W / 2, H / 2 + 80, { c: '4' });
  },
});
