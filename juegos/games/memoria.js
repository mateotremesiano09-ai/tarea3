// Memoria (Phaser, pixel art): cartas que giran (escala horizontal), 3 niveles de tamaño, puntaje por intentos y tiempo.
// Rejugable: quince íconos dibujados a mano que se sortean en cada nivel, racha de aciertos que multiplica
// y un "vistazo" por nivel que muestra todas las cartas un segundo.
const W = 520, H = 560, CW = 64, CH = 80;
const NIVELES = [[4, 3], [4, 4], [6, 5]];

function nivel(g) {
  const [cols, rows] = NIVELES[g.lvl], pares = cols * rows / 2;
  const iconos = g.shuffle([...Array(15).keys()]).slice(0, pares);
  const vals = g.shuffle([...iconos, ...iconos]);
  const ox = (W - cols * (CW + 8)) / 2 + 4, oy = 70 + (H - 70 - rows * (CH + 8)) / 2;
  g.cartas = vals.map((v, i) => ({ v, x: ox + (i % cols) * (CW + 8), y: oy + Math.floor(i / cols) * (CH + 8), up: false, ok: false, giro: 0 }));
  g.open = []; g.found = 0; g.pares = pares; g.espera = 0; g.vistazo = 1; g.mirando = 0;
}
function voltear(g, c) {
  if (g.espera > 0 || c.up || g.mirando > 0) return;
  c.up = true; g.sfx('click'); g.open.push(c);
  if (g.open.length < 2) return;
  g.tries++;
  const [a, b] = g.open;
  if (a.v === b.v) {
    a.ok = b.ok = true; g.open = []; g.found++; g.racha++;
    const pts = 50 * g.racha; g.add(pts); g.sfx('coin'); g.float(g.racha > 1 ? `Racha ×${g.racha}` : '+50', (a.x + b.x) / 2 + CW / 2, (a.y + b.y) / 2, 'Y');
    g.burst(b.x + CW / 2, b.y + CH / 2, 'Y', 10);
    if (g.found === g.pares) {
      g.lvl++;
      if (g.lvl >= NIVELES.length) { g.add(Math.max(0, 600 - Math.floor(g.t) * 2)); g.fin = 0.6; return; }
      g.sfx('win'); g.siguiente = 0.8;
    }
  } else { g.espera = 0.75; g.racha = 0; g.add(-5); }
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [800, 1400, 2000],
  controls: 'Hacé clic en dos cartas · si son iguales quedan descubiertas · aciertos seguidos multiplican · un vistazo por nivel',
  init(g) { g.lvl = 0; g.tries = 0; g.racha = 0; g.fin = 0; g.siguiente = 0; nivel(g); },
  update(g, dt) {
    for (const c of g.cartas) c.giro += ((c.up || g.mirando > 0 ? 1 : 0) - c.giro) * Math.min(1, dt * 14);
    if (g.fin > 0) { if ((g.fin -= dt) <= 0) return g.win(`${g.tries} intentos en ${Math.floor(g.t)} s`); return; }
    if (g.siguiente > 0) { if ((g.siguiente -= dt) <= 0) nivel(g); return; }
    if (g.mirando > 0) g.mirando -= dt;
    if (g.espera > 0 && (g.espera -= dt) <= 0) { for (const c of g.open) c.up = false; g.open = []; }
    if (g.mouse.click) for (const c of g.cartas) if (g.mouse.x > c.x && g.mouse.x < c.x + CW && g.mouse.y > c.y && g.mouse.y < c.y + CH) voltear(g, c);
    g.hud(`Nivel ${g.lvl + 1}/3 · Intentos ${g.tries} · ${Math.floor(g.t)} s`);
  },
  draw(g) {
    for (let y = 0; y < H; y += 16) for (let x = (y / 16) % 2 * 16; x < W; x += 32) g.rect(x, y, 16, 16, '1', 0.4);
    g.txt(`Nivel ${Math.min(3, g.lvl + 1)} de 3`, 16, 22, { al: 'l', s: 2 });
    if (g.racha > 1) g.txt(`Racha ×${g.racha}`, W / 2, 22, { s: 2, c: 'Y' });
    if (g.boton(`Vistazo ${g.vistazo}`, W - 150, 8, 140, 30, { s: 2, desactivado: !g.vistazo || !g.playing || g.open.length > 0 })) { g.vistazo--; g.mirando = 1.2; g.sfx('power'); }
    for (const c of g.cartas) {
      const k = Math.abs(Math.cos(c.giro * Math.PI)), frente = c.giro > 0.5, cx = c.x + CW / 2, cy = c.y + CH / 2;
      g.spr(frente ? 'frente' : 'dorso', cx, cy, { sx: 4 * k, sy: 4, t: c.ok ? 'L' : null });
      if (frente) g.spr('i' + c.v, cx, cy, { sx: 4 * k, sy: 4 });
    }
  },
});
