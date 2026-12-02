// Atrapa Frutas (Phaser, pixel art): combo por atrapadas seguidas, bombas, fruta dorada y caída que acelera.
// Rejugable: bonus de imán (atrae la fruta), canasta grande y escudo contra una bomba;
// y cada 30 s una "lluvia de frutas" de 5 s donde todo vale doble.
const W = 480, H = 600, SUELO = H - 30;
const TIPOS = [{ c: 'R', p: 1 }, { c: 'O', p: 1 }, { c: 'P', p: 2 }, { c: 'Y', p: 5 }];
const BONUS = { iman: ['M', 'I'], grande: ['B', 'G'], escudo: ['c', 'E'] };

Kit.game({
  w: W, h: H, px: 3, bg: 'c',
  controls: 'Mouse o ← → para mover la canasta · esquivá las bombas · juntá bonus (I imán, G grande, E escudo)',
  pad: ['ArrowLeft', 'ArrowRight'],
  medallas: [60, 180, 400],
  init(g) { g.x = W / 2; g.items = []; g.spawn = 0; g.lives = 3; g.combo = 0; g.iman = 0; g.grande = 0; g.escudo = 0; g.lluvia = 0; g.proxLluvia = 30; },
  update(g, dt) {
    if (g.down('ArrowLeft', 'a')) g.x -= 480 * dt, g.kb = true;
    if (g.down('ArrowRight', 'd')) g.x += 480 * dt, g.kb = true;
    if (!g.kb && g.mouse.x) g.x = g.lerp(g.x, g.mouse.x, 0.4);
    const ancho = g.grande > 0 ? 50 : 33; // medio ancho de la canasta
    g.x = g.clamp(g.x, ancho, W - ancho);
    g.iman = Math.max(0, g.iman - dt); g.grande = Math.max(0, g.grande - dt); g.lluvia = Math.max(0, g.lluvia - dt);
    if ((g.proxLluvia -= dt) <= 0) { g.proxLluvia = 30; g.lluvia = 5; g.sfx('power'); g.float('¡LLUVIA DE FRUTAS!', W / 2, H / 3, 'Y'); }
    const lvl = 1 + g.t / 20;
    if ((g.spawn -= dt) <= 0) {
      g.spawn = g.lluvia > 0 ? 0.12 : Math.max(0.3, 0.9 - g.t / 90);
      const r = Math.random();
      let t = r < 0.18 + Math.min(0.12, g.t / 400) ? 'bomba' : r < 0.24 ? 3 : g.ri(0, 2);
      if (g.lluvia > 0 && t === 'bomba') t = g.ri(0, 2);
      if (t !== 'bomba' && Math.random() < 0.03) t = g.pick(Object.keys(BONUS));
      g.items.push({ x: g.rnd(20, W - 20), y: -20, vy: g.rnd(110, 170) * lvl, t, rot: g.rnd(0, 6) });
    }
    for (const it of g.items) {
      it.y += it.vy * dt; it.rot += dt * 3;
      if (g.iman > 0 && it.t !== 'bomba' && it.y > H / 3) it.x = g.lerp(it.x, g.x, 0.06);
      if (it.y > SUELO - 46 && it.y < SUELO - 14 && Math.abs(it.x - g.x) < ancho + 8) {
        it.done = true;
        if (it.t === 'bomba') {
          if (g.escudo) { g.escudo = 0; g.sfx('hit'); g.burst(it.x, it.y, 'c', 16); g.float('escudo', it.x, it.y - 20, 'c'); continue; }
          g.lives--; g.combo = 0; g.sfx('boom'); g.shake(12); g.burst(it.x, it.y, 'o', 25);
        } else if (BONUS[it.t]) {
          g.sfx('power'); g.float(it.t, it.x, it.y - 20, 'Y');
          if (it.t === 'iman') g.iman = 8; if (it.t === 'grande') g.grande = 10; if (it.t === 'escudo') g.escudo = 1;
        } else {
          g.combo++; const pts = TIPOS[it.t].p * (1 + Math.floor(g.combo / 10)) * (g.lluvia > 0 ? 2 : 1);
          g.add(pts); g.sfx('coin'); g.float('+' + pts, it.x, it.y - 20, TIPOS[it.t].c);
        }
      } else if (it.y > H + 20) {
        it.done = true;
        if (it.t !== 'bomba' && !BONUS[it.t] && g.lluvia <= 0) { g.lives--; g.combo = 0; g.sfx('bad'); }
      }
    }
    g.items = g.items.filter(i => !i.done);
    if (g.lives <= 0) return g.over('Se te cayeron demasiadas');
    g.hud(`Combo x${1 + Math.floor(g.combo / 10)}${g.iman > 0 ? ' · Imán' : ''}${g.escudo ? ' · Escudo' : ''}`);
  },
  draw(g) {
    g.sky(g.lluvia > 0 ? 'm' : 'B', g.lluvia > 0 ? 'M' : 'C');
    g.circ(400, 90, 34, 'Y'); g.circ(400, 90, 44, 'Y', 0.2);
    g.spr('arbol', 60, SUELO - 40); g.spr('arbol', 420, SUELO - 34, { fx: true });
    g.rect(0, SUELO, W, H - SUELO, 'G'); g.rect(0, SUELO, W, 4, 'L');
    for (const it of g.items) {
      if (it.t === 'bomba') g.spr('bomba', it.x, it.y, { f: Math.floor(g.t * 10) % 2 });
      else if (BONUS[it.t]) { const [c, l] = BONUS[it.t]; g.spr('bonus', it.x, it.y, { t: c }); g.txt(l, it.x, it.y, { c: '0', sombra: false }); }
      else g.spr('fruta', it.x, it.y, { f: it.t, r: Math.sin(it.rot) * 0.3 });
    }
    if (g.iman > 0) g.circ(g.x, SUELO - 30, 60 + Math.sin(g.t * 10) * 6, 'm', 0.15);
    g.spr('canasta', g.x, SUELO - 22, { sx: g.grande > 0 ? 4.5 : 3, t: g.escudo ? 'C' : null });
    for (let i = 0; i < g.lives; i++) g.spr('corazon', 18 + i * 28, 20);
    if (g.lluvia > 0) g.txt('x2', W - 30, 20, { c: 'Y' });
  },
});
