// Lanza Cuchillos: el tronco gira con patrones de velocidad; chocar un cuchillo clavado termina el juego.
const W = 400, H = 640, CX = W / 2, CY = 210, R = 80;

function etapa(g) {
  g.ang = 0; g.knives = []; g.apples = [];
  g.left = 5 + Math.min(g.stage, 6);
  const pre = Math.min(3, Math.floor(g.stage / 2));
  for (let i = 0; i < pre; i++) g.knives.push(Math.random() * 6.283);
  if (Math.random() < 0.7) g.apples.push(Math.random() * 6.283);
  g.boss = g.stage % 5 === 0;
  g.fly = null; g.hitT = 0;
}

Kit.game({
  w: W, h: H, bg: '#2b1d3a',
  controls: 'Clic, Espacio o toque para lanzar',
  pad: [' '],
  init(g) { g.stage = 1; etapa(g); },
  update(g, dt) {
    // velocidad: constante en etapas normales, cambiante en las de "jefe"
    const base = 1.6 + g.stage * 0.12;
    const sp = g.boss ? Math.sin(g.t * 1.3) * base * 1.8 : g.stage % 3 === 0 ? base * (1 + Math.sin(g.t * 2) * 0.6) : base;
    g.ang += sp * dt;
    if (g.hitT > 0) g.hitT -= dt;
    if ((g.hit(' ') || g.mouse.click) && !g.fly && g.left > 0) { g.fly = { y: H - 90 }; g.sfx('shoot'); }
    if (g.fly) {
      g.fly.y -= 1600 * dt;
      if (g.fly.y <= CY + R + 30) {
        const rel = ((-g.ang) % 6.283 + 6.283) % 6.283; // ángulo local del punto de entrada (abajo del tronco)
        const near = g.knives.some(a => { const d = Math.abs(((a - rel + 9.42) % 6.283) - 3.14); return d < 0.17; });
        if (near) { g.fly = null; g.sfx('hit'); g.shake(10); return g.over(`Etapa ${g.stage}`); }
        g.knives.push(rel); g.left--; g.add(1); g.hitT = 0.1; g.sfx('click'); g.fly = null;
        g.apples = g.apples.filter(a => { const d = Math.abs(((a - rel + 9.42) % 6.283) - 3.14); if (d < 0.25) { g.add(5); g.sfx('coin'); g.float('+5', CX, CY + R + 20, '#ff5a5a'); return false; } return true; });
        if (g.left === 0) { g.stage++; g.add(10); g.sfx('win'); g.burst(CX, CY, '#c98a4b', 40, 300); etapa(g); }
      }
    }
    g.hud(`Etapa ${g.stage}${g.boss ? ' (jefe)' : ''} · Quedan ${g.left}`);
  },
  draw(g, k) {
    g.clear();
    const knife = (len = 1) => { k.fillStyle = '#d9dde8'; k.beginPath(); k.moveTo(-5, 0); k.lineTo(0, -40 * len); k.lineTo(5, 0); k.fill(); g.rrect(-5, 0, 10, 34, 3, '#5a3a22'); };
    k.save(); k.translate(CX, CY + (g.hitT > 0 ? -4 : 0)); k.rotate(g.ang);
    for (const a of g.knives) { k.save(); k.rotate(a); k.translate(0, R + 30); knife(); k.restore(); }
    for (const a of g.apples) { k.save(); k.rotate(a); g.circle(0, R + 12, 11, '#ff4d4d'); g.box(-1, R + 20, 3, 6, '#5a3'); k.restore(); }
    g.circle(0, 0, R, g.boss ? '#8a3a3a' : '#a8703d');
    for (const r of [R * 0.75, R * 0.5, R * 0.25]) { k.strokeStyle = 'rgba(60,30,10,.35)'; k.lineWidth = 3; k.beginPath(); k.arc(0, 0, r, 0, 6.28); k.stroke(); }
    k.restore();
    if (g.fly) { k.save(); k.translate(CX, g.fly.y); knife(); k.restore(); }
    else if (g.left > 0) { k.save(); k.translate(CX, H - 90); knife(); k.restore(); }
    for (let i = 0; i < g.left; i++) { k.save(); k.translate(24, H - 30 - i * 22); k.rotate(0); g.box(-2, -8, 4, 16, '#d9dde8'); k.restore(); }
  },
});
