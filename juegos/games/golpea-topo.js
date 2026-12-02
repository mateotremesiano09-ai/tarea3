// Golpea al Topo (Phaser, pixel art): 9 agujeros; los topos con casco restan. 60 s, combos por golpes seguidos sin fallar.
// Rejugable: topo dorado con corona (+3 s y 50 puntos), la velocidad sube con el tiempo y el combo multiplica.
const W = 540, H = 560, TOP = 120;
const HOYOS = [...Array(9)].map((_, i) => ({ x: 90 + (i % 3) * 180, y: TOP + 70 + Math.floor(i / 3) * 140 }));

Kit.game({
  w: W, h: H, px: 4, bg: 'G', medallas: [400, 800, 1300],
  controls: 'Clic sobre los topos (o teclas 1-9 como el teclado numérico) · no golpees a los del casco · el dorado da tiempo',
  init(g) { g.topos = HOYOS.map(() => ({ up: 0, t: 0, vivo: false, casco: false, hit: 0 })); g.spawn = 0.5; g.time = 60; g.combo = 0; g.martillo = 0; },
  update(g, dt) {
    if ((g.time -= dt) <= 0) return g.win(`${g.score} puntos`);
    const vel = 1 + (60 - g.time) / 40;
    if ((g.spawn -= dt) <= 0) {
      g.spawn = g.rnd(0.35, 0.9) / vel;
      const libres = g.topos.filter(t => !t.vivo && t.up <= 0);
      if (libres.length) { const t = g.pick(libres); const r = Math.random(); Object.assign(t, { vivo: true, t: g.rnd(0.7, 1.2) / vel, casco: r < 0.2, oro: r > 0.95, hit: 0 }); }
    }
    for (const t of g.topos) {
      if (t.vivo) { t.up = Math.min(1, t.up + dt * 8); if ((t.t -= dt) <= 0) { t.vivo = false; if (!t.casco && !t.hit) g.combo = 0; } }
      else t.up = Math.max(0, t.up - dt * 6);
      if (t.hit > 0) t.hit -= dt;
    }
    g.martillo = Math.max(0, g.martillo - dt * 6);
    let golpe = -1;
    if (g.mouse.click) { g.martillo = 1; golpe = HOYOS.findIndex(h => Math.abs(g.mouse.x - h.x) < 60 && g.mouse.y > h.y - 80 && g.mouse.y < h.y + 30); }
    const numpad = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
    numpad.forEach((k, i) => { if (g.hit(k)) golpe = i; });
    if (golpe >= 0) {
      const t = g.topos[golpe];
      if (t.vivo && t.up > 0.5 && !t.hit) {
        t.hit = 0.3; t.vivo = false;
        if (t.casco) { g.add(-20); g.combo = 0; g.sfx('bad'); g.shake(8); g.float('-20', HOYOS[golpe].x, HOYOS[golpe].y - 60, 'R'); }
        else if (t.oro) { g.combo++; g.add(50); g.time += 3; g.sfx('power'); g.burst(HOYOS[golpe].x, HOYOS[golpe].y - 30, 'Y', 20); g.float('+50 · +3 s', HOYOS[golpe].x, HOYOS[golpe].y - 70, 'Y'); }
        else { g.combo++; const p = 10 * (1 + Math.floor(g.combo / 5)); g.add(p); g.sfx('hit'); g.burst(HOYOS[golpe].x, HOYOS[golpe].y - 30, 'Y', 10); g.float('+' + p, HOYOS[golpe].x, HOYOS[golpe].y - 70, '5'); }
        if (g.score < 0) g.score = 0;
      } else if (g.mouse.click) g.combo = 0;
    }
    g.hud(`Tiempo ${Math.ceil(g.time)} · Combo x${1 + Math.floor(g.combo / 5)}`);
  },
  draw(g) {
    g.sky('B', 'C');
    g.mosaico('pasto', 0, TOP - 20, W, H - TOP + 20, { s: 4 });
    g.circ(460, 50, 26, 'Y');
    HOYOS.forEach((h, i) => {
      const t = g.topos[i];
      g.spr('monticulo', h.x, h.y, { s: 5, oy: 0.6 });
      const y = h.y + 10 - t.up * 70;
      if (t.up > 0.02) {
        const im = g.spr('topo', h.x, y, { s: 4, oy: 1, f: t.hit > 0 ? 1 : 0, t: t.oro ? 'Y' : null });
        // recorta lo que queda debajo del borde del hoyo
        const vis = Math.max(0, Math.min(16, (h.y + 4 - (y - 64)) / 4));
        if (im) im.setCrop(0, 0, 16, vis);
        if (t.casco && vis > 10) g.spr('casco', h.x, y - 60, { s: 4 });
        if (t.oro && vis > 10) g.spr('corona', h.x + 2, y - 66, { s: 4 });
      }
      g.spr('frente', h.x, h.y + 18, { s: 5 });
    });
    g.spr('martillo', g.mouse.x, g.mouse.y, { s: 4, ox: 0.5, oy: 0.9, r: -0.6 + g.martillo * 0.9 });
    g.txt(`${Math.ceil(Math.max(0, g.time))} s`, 20, 24, { al: 'l', s: 3 });
    if (g.combo >= 5) g.txt(`Combo ×${1 + Math.floor(g.combo / 5)}`, W - 20, 24, { al: 'r', s: 3, c: 'Y' });
  },
});
