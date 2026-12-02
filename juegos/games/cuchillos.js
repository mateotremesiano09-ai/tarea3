// Lanza Cuchillos (Phaser, pixel art): el tronco gira con patrones de velocidad; chocar un cuchillo clavado termina el juego.
// Rejugable: desde la etapa 4 el tronco invierte el giro sin aviso, y cada etapa usa una madera distinta.
const W = 400, H = 640, CX = W / 2, CY = 210, R = 80;
const MADERAS = [null, 'O', 'M', 'C', 'L', 'Y'];

function etapa(g) {
  g.ang = 0; g.knives = []; g.apples = [];
  g.left = 5 + Math.min(g.stage, 6);
  const pre = Math.min(3, Math.floor(g.stage / 2));
  for (let i = 0; i < pre; i++) g.knives.push(Math.random() * 6.283);
  if (Math.random() < 0.7) g.apples.push(Math.random() * 6.283);
  g.boss = g.stage % 5 === 0;
  g.fly = null; g.hitT = 0; g.sentido = 1; g.giroT = Kit.U.rnd(2, 4);
}

Kit.game({
  w: W, h: H, px: 5, bg: 'p',
  controls: 'Clic, Espacio o toque para lanzar · las manzanas dan +5 · desde la etapa 4 el tronco cambia de sentido',
  medallas: [40, 90, 160],
  pad: [' '],
  init(g) { g.stage = 1; etapa(g); },
  update(g, dt) {
    // velocidad: constante en etapas normales, cambiante en las de "jefe"
    const base = 1.6 + g.stage * 0.12;
    const sp = g.boss ? Math.sin(g.t * 1.3) * base * 1.8 : g.stage % 3 === 0 ? base * (1 + Math.sin(g.t * 2) * 0.6) : base;
    if (g.stage >= 4 && (g.giroT -= dt) <= 0) { g.sentido *= -1; g.giroT = g.rnd(1.5, 4); }
    g.ang += sp * g.sentido * dt;
    if (g.hitT > 0) g.hitT -= dt;
    if ((g.hit(' ') || g.mouse.click) && !g.fly && g.left > 0) { g.fly = { y: H - 90 }; g.sfx('shoot'); }
    if (g.fly) {
      g.fly.y -= 1600 * dt;
      if (g.fly.y <= CY + R + 30) {
        const rel = ((-g.ang) % 6.283 + 6.283) % 6.283; // ángulo local del punto de entrada (abajo del tronco)
        const near = g.knives.some(a => { const d = Math.abs(((a - rel + 9.42) % 6.283) - 3.14); return d < 0.17; });
        if (near) { g.fly = null; g.sfx('hit'); g.shake(10); return g.over(`Etapa ${g.stage}`); }
        g.knives.push(rel); g.left--; g.add(1); g.hitT = 0.1; g.sfx('click'); g.fly = null;
        g.apples = g.apples.filter(a => { const d = Math.abs(((a - rel + 9.42) % 6.283) - 3.14); if (d < 0.25) { g.add(5); g.sfx('coin'); g.float('+5', CX, CY + R + 20, 'R'); return false; } return true; });
        if (g.left === 0) { g.stage++; g.add(10); g.sfx('win'); g.burst(CX, CY, 'N', 40, 300); etapa(g); }
      }
    }
    g.hud(`Etapa ${g.stage}${g.boss ? ' (jefe)' : ''} · Quedan ${g.left}`);
  },
  draw(g) {
    g.sky('p', '1');
    const cy = CY + (g.hitT > 0 ? -4 : 0), madera = g.boss ? 'R' : MADERAS[(g.stage - 1) % MADERAS.length];
    const en = (a, d) => { const th = g.ang + a; return [CX - Math.sin(th) * d, cy + Math.cos(th) * d, th]; };
    for (const a of g.knives) { const [x, y, th] = en(a, R + 32); g.spr('cuchillo', x, y, { r: th }); }
    for (const a of g.apples) { const [x, y, th] = en(a, R + 12); g.spr('manzana', x, y, { r: th, s: 3 }); }
    g.spr('tronco', CX, cy, { r: g.ang, t: madera });
    if (g.fly) g.spr('cuchillo', CX, g.fly.y + 2);
    else if (g.left > 0) g.spr('cuchillo', CX, H - 88);
    for (let i = 0; i < g.left; i++) g.spr('cuchillo', 22, H - 40 - i * 30, { s: 2, a: 0.8 });
    g.txt(`ETAPA ${g.stage}${g.boss ? ' · JEFE' : ''}`, W / 2, 30, { s: 2, c: g.boss ? 'R' : '5' });
  },
});
