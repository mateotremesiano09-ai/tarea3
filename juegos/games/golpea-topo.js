// Golpea al Topo: 9 agujeros; los topos con casco restan. 60 s, combos por golpes seguidos sin fallar.
const W = 540, H = 560, TOP = 120;
const HOYOS = [...Array(9)].map((_, i) => ({ x: 90 + (i % 3) * 180, y: TOP + 70 + Math.floor(i / 3) * 140 }));

Kit.game({
  w: W, h: H, bg: '#5aa04a',
  controls: 'Clic sobre los topos (o teclas 1-9 como el teclado numérico). No golpees a los del casco.',
  init(g) { g.topos = HOYOS.map(() => ({ up: 0, t: 0, vivo: false, casco: false, hit: 0 })); g.spawn = 0.5; g.time = 60; g.combo = 0; g.martillo = 0; },
  update(g, dt) {
    if ((g.time -= dt) <= 0) return g.win(`${g.score} puntos`);
    const vel = 1 + (60 - g.time) / 40;
    if ((g.spawn -= dt) <= 0) {
      g.spawn = g.rnd(0.35, 0.9) / vel;
      const libres = g.topos.filter(t => !t.vivo && t.up <= 0);
      if (libres.length) { const t = g.pick(libres); Object.assign(t, { vivo: true, t: g.rnd(0.7, 1.2) / vel, casco: Math.random() < 0.2, hit: 0 }); }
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
        if (t.casco) { g.add(-20); g.combo = 0; g.sfx('bad'); g.shake(8); g.float('−20', HOYOS[golpe].x, HOYOS[golpe].y - 60, '#ff5d5d'); }
        else { g.combo++; const p = 10 * (1 + Math.floor(g.combo / 5)); g.add(p); g.sfx('hit'); g.burst(HOYOS[golpe].x, HOYOS[golpe].y - 30, '#ffe066', 10); g.float('+' + p, HOYOS[golpe].x, HOYOS[golpe].y - 70, '#fff'); }
        if (g.score < 0) g.score = 0;
      } else if (g.mouse.click) g.combo = 0;
    }
    g.hud(`Tiempo ${Math.ceil(g.time)} · Combo x${1 + Math.floor(g.combo / 5)}`);
  },
  draw(g, k) {
    g.clear();
    g.box(0, 0, W, TOP - 20, '#7cc4ff'); g.circle(460, 50, 30, '#ffe066');
    HOYOS.forEach((h, i) => {
      const t = g.topos[i];
      k.fillStyle = '#3b2a1a'; k.beginPath(); k.ellipse(h.x, h.y, 62, 22, 0, 0, 6.28); k.fill();
      k.save(); k.beginPath(); k.rect(h.x - 70, h.y - 130, 140, 130); k.clip();
      const y = h.y + 60 - t.up * 100; // escondido: queda debajo del borde del agujero (recortado)
      g.rrect(h.x - 36, y - 30, 72, 90, 34, t.hit > 0 ? '#c08a5a' : '#8a5a3a');
      g.circle(h.x - 14, y - 6, 6, '#111'); g.circle(h.x + 14, y - 6, 6, '#111');
      if (t.hit > 0) { g.line(h.x - 20, y - 12, h.x - 8, y, '#111', 3); g.line(h.x - 8, y - 12, h.x - 20, y, '#111', 3); g.line(h.x + 8, y - 12, h.x + 20, y, '#111', 3); g.line(h.x + 20, y - 12, h.x + 8, y, '#111', 3); }
      g.circle(h.x, y + 8, 9, '#ff9aa9');
      if (t.casco) { k.fillStyle = '#9aa3b5'; k.beginPath(); k.arc(h.x, y - 18, 34, Math.PI, 0); k.fill(); g.box(h.x - 40, y - 20, 80, 8, '#6b7385'); }
      k.restore();
      k.fillStyle = '#4a8a3a'; k.beginPath(); k.ellipse(h.x, h.y + 8, 66, 16, 0, 0, Math.PI); k.fill();
    });
    // martillo
    k.save(); k.translate(g.mouse.x, g.mouse.y); k.rotate(-0.6 + g.martillo * 0.9);
    g.box(-4, 0, 8, 46, '#8a5a2b'); g.rrect(-22, -14, 44, 22, 5, '#555');
    k.restore();
  },
});
