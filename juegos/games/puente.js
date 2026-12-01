// Puente: estados (crecer → caer → caminar → avanzar). Acertar el centro rojo da bonus.
const W = 480, H = 600, GY = 400;

function pilar(g, x) { return { x, w: g.ri(28, 90) }; }

Kit.game({
  w: W, h: H, bg: '#ffd8a8',
  controls: 'Mantené apretado (clic, Espacio o toque) para estirar el palo y soltá',
  pad: [' '],
  init(g) {
    g.pils = [{ x: 0, w: 90 }]; g.pils.push(pilar(g, 90 + g.ri(60, 200)));
    g.hero = { x: 70 }; g.stick = 0; g.rot = 0; g.st = 'idle'; g.off = 0; g.fallY = 0;
  },
  update(g, dt) {
    const cur = g.pils[0], nxt = g.pils[1], tip = cur.x + cur.w;
    const press = g.down(' ') || g.mouse.down;
    if (g.st === 'idle' && press) g.st = 'grow';
    if (g.st === 'grow') { g.stick += 320 * dt; if (Math.random() < 0.2) g.tone(300 + g.stick, 0.03, 'square', 0.015); if (!press) { g.st = 'fall'; } }
    if (g.st === 'fall') {
      g.rot = Math.min(Math.PI / 2, g.rot + 5 * dt);
      if (g.rot >= Math.PI / 2) {
        const end = tip + g.stick;
        g.ok = end >= nxt.x && end <= nxt.x + nxt.w;
        if (g.ok) { const c = nxt.x + nxt.w / 2; g.perfect = Math.abs(end - c) < 5; }
        g.st = 'walk'; g.sfx('click');
      }
    }
    if (g.st === 'walk') {
      const dest = g.ok ? nxt.x + nxt.w - 14 : tip + g.stick + 10;
      g.hero.x = Math.min(dest, g.hero.x + 260 * dt);
      if (g.hero.x >= dest) {
        if (!g.ok) { g.st = 'drop'; g.sfx('lose'); }
        else {
          const pts = g.perfect ? 2 : 1; g.add(pts); g.sfx(g.perfect ? 'power' : 'coin');
          if (g.perfect) g.float('¡Perfecto! +2', nxt.x + nxt.w / 2, GY - 80, '#e33');
          g.st = 'shift'; g.target = nxt.x - 20;
        }
      }
    }
    if (g.st === 'drop') { g.fallY += 700 * dt; g.rot = Math.min(Math.PI, g.rot + 4 * dt); if (g.fallY > 260) return g.over(`Cruzaste ${g.score} pilares`); }
    if (g.st === 'shift') {
      const d = Math.min(g.target, 600 * dt); g.target -= d;
      for (const p of g.pils) p.x -= d; g.hero.x -= d;
      if (g.target <= 0) {
        g.pils.shift(); const last = g.pils[0];
        g.pils.push(pilar(g, last.x + last.w + g.ri(40, 230 - Math.min(80, g.score * 3))));
        g.stick = 0; g.rot = 0; g.st = 'idle';
      }
    }
  },
  draw(g, k) {
    const sky = k.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#ff9f68'); sky.addColorStop(1, '#ffe3b8');
    k.fillStyle = sky; k.fillRect(0, 0, W, H);
    g.circle(360, 160, 60, 'rgba(255,255,255,.35)');
    for (const p of g.pils) { g.box(p.x, GY, p.w, H - GY, '#1d1d2b'); g.box(p.x + p.w / 2 - 3, GY, 6, 5, '#e33'); }
    const cur = g.pils[0], tip = cur.x + cur.w;
    k.save(); k.translate(tip, GY); k.rotate(g.rot); g.box(-3, -g.stick, 4, g.stick, '#3a2a1a'); k.restore();
    const hy = GY - 30 + (g.st === 'drop' ? g.fallY : 0);
    g.rrect(g.hero.x - 10, hy, 20, 28, 5, '#1d1d2b'); g.box(g.hero.x - 10, hy + 6, 20, 4, '#e33');
    g.circle(g.hero.x + 4, hy + 13, 2, '#fff');
    g.text(g.score, W / 2, 80, 54, 'rgba(0,0,0,.6)');
  },
});
