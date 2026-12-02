// Cortar Frutas (Phaser, pixel art): estela del mouse; el corte es la intersección segmento-círculo.
// Rejugable: la estrella dorada activa cámara lenta 4 s; cada 40 s hay un "frenesí" de 5 s sin bombas;
// combos por cortar varias frutas en un mismo trazo.
const W = 640, H = 480, R = 26;
const PULPA = ['R', 'O', 'K', 'L', 'K'];

function segCirc(ax, ay, bx, by, cx, cy, r) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / l2));
  return Math.hypot(ax + dx * t - cx, ay + dy * t - cy) < r;
}

Kit.game({
  w: W, h: H, px: 4, bg: 'n',
  controls: 'Mantené apretado el mouse (o el dedo) y arrastrá para cortar · la estrella da cámara lenta · no cortes bombas',
  medallas: [60, 150, 300],
  init(g) { g.items = []; g.halves = []; g.trail = []; g.spawn = 1; g.lives = 3; g.combo = 0; g.lento = 0; g.frenesi = 0; g.proxFrenesi = 40; },
  update(g, dtReal) {
    g.lento = Math.max(0, g.lento - dtReal); g.frenesi = Math.max(0, g.frenesi - dtReal);
    const dt = dtReal * (g.lento > 0 ? 0.4 : 1);
    if ((g.proxFrenesi -= dtReal) <= 0) { g.proxFrenesi = 40; g.frenesi = 5; g.sfx('power'); g.float('¡FRENESÍ!', W / 2, H / 3, 'Y'); }
    if (g.mouse.down) g.trail.push({ x: g.mouse.x, y: g.mouse.y, t: 0.15 });
    else if (g.combo) { if (g.combo >= 3) { g.add(g.combo); g.float(`Combo x${g.combo}`, g.mouse.x, g.mouse.y, 'Y'); g.sfx('power'); } g.combo = 0; }
    g.trail.forEach(p => (p.t -= dtReal)); g.trail = g.trail.filter(p => p.t > 0);
    if ((g.spawn -= dt) <= 0) {
      g.spawn = g.frenesi > 0 ? 0.25 : Math.max(0.5, 1.5 - g.t / 80);
      const n = g.frenesi > 0 ? 2 : g.ri(1, Math.min(4, 1 + Math.floor(g.t / 25)));
      for (let i = 0; i < n; i++) {
        const x = g.rnd(100, W - 100), r = Math.random();
        const tipo = g.frenesi <= 0 && r < 0.13 + Math.min(0.1, g.t / 600) ? 'bomba' : r < 0.17 ? 'estrella' : g.ri(0, 4);
        g.items.push({ x, y: H + 30, vx: (W / 2 - x) * g.rnd(0.3, 0.6), vy: -g.rnd(520, 640), tipo, rot: 0, vr: g.rnd(-3, 3) });
      }
    }
    const tr = g.trail;
    for (const it of g.items) {
      it.vy += 520 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
      if (tr.length >= 2 && g.mouse.down) {
        const a = tr[tr.length - 2], b = tr[tr.length - 1];
        if (Math.hypot(b.x - a.x, b.y - a.y) > 4 && segCirc(a.x, a.y, b.x, b.y, it.x, it.y, R)) {
          it.cut = true;
          if (it.tipo === 'bomba') { g.sfx('boom'); g.shake(20); g.burst(it.x, it.y, 'o', 50, 350); return g.over('Cortaste una bomba'); }
          if (it.tipo === 'estrella') { g.lento = 4; g.add(5); g.sfx('power'); g.float('cámara lenta', it.x, it.y - 20, 'Y'); g.burst(it.x, it.y, 'Y', 20); continue; }
          g.add(g.frenesi > 0 ? 2 : 1); g.combo++; g.sfx('coin'); g.burst(it.x, it.y, PULPA[it.tipo], 14);
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          for (const s of [-1, 1]) g.halves.push({ x: it.x, y: it.y, vx: it.vx + Math.cos(ang + s * 1.57) * 120, vy: it.vy * 0.4, rot: ang + Math.PI / 2, vr: s * 3, tipo: it.tipo, s });
        }
      }
      if (!it.cut && it.y > H + 40 && it.vy > 0) { it.cut = true; if (typeof it.tipo === 'number' && g.frenesi <= 0) { g.lives--; g.sfx('bad'); } }
    }
    g.items = g.items.filter(i => !i.cut);
    for (const h of g.halves) { h.vy += 600 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; }
    g.halves = g.halves.filter(h => h.y < H + 60);
    if (g.lives <= 0) return g.over('Se te escaparon 3 frutas');
    g.hud(`${g.lento > 0 ? 'Cámara lenta · ' : ''}${g.frenesi > 0 ? 'Frenesí · ' : ''}Combo ${g.combo}`);
  },
  draw(g) {
    g.mosaico('tabla', 0, 0, W, H, { s: 4 });
    if (g.lento > 0) g.rect(0, 0, W, H, 'c', 0.12);
    for (const it of g.items) {
      if (it.tipo === 'bomba') g.spr('bomba', it.x, it.y, { r: it.rot * 0.3 });
      else if (it.tipo === 'estrella') g.spr('estrella', it.x, it.y, { s: 5, r: it.rot });
      else g.spr('fruta', it.x, it.y, { f: it.tipo, r: it.rot * 0.3 });
    }
    for (const h of g.halves) g.spr('pulpa', h.x, h.y, { f: h.tipo, r: h.rot, crop: h.s < 0 ? [0, 0, 6, 13] : [7, 0, 6, 13] });
    for (let i = 1; i < g.trail.length; i++) { const a = g.trail[i - 1], b = g.trail[i]; g.linea(a.x, a.y, b.x, b.y, 'C', 2 + i * 0.7, b.t / 0.15); }
    for (let i = 0; i < 3; i++) g.spr(i < g.lives ? 'corazon' : 'corazonVacio', W - 30 - i * 36, 22, { s: 3 });
  },
});
