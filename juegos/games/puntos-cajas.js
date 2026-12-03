// Puntos y Cajas (Phaser, pixel art): CPU que cierra cajas cuando puede, evita regalar la 3ª pared y, si no queda otra,
// entrega la cadena más corta.
// Rejugable: serie de tableros que crecen (3×3 → 4×4 → 5×5 → 6×6); el puntaje suma las cajas de cada tablero ganado.
const W = 500, H = 520, M = 50;
let B = 5, S = 80;

function lineas(g) { const r = []; for (let y = 0; y <= B; y++) for (let x = 0; x < B; x++) r.push(['h', x, y]); for (let y = 0; y < B; y++) for (let x = 0; x <= B; x++) r.push(['v', x, y]); return r; }
const tiene = (g, [t, x, y]) => g[t][y][x];
function lados(g, x, y) { return g.h[y][x] + g.h[y + 1][x] + g.v[y][x] + g.v[y][x + 1]; }
function cajasDe([t, x, y]) { return t === 'h' ? [[x, y - 1], [x, y]].filter(([a, b]) => b >= 0 && b < B) : [[x - 1, y], [x, y]].filter(([a, b]) => a >= 0 && a < B); }
function jugar(g, l, quien) {
  g[l[0]][l[2]][l[1]] = 1; g.ultima = l;
  let cerro = 0;
  for (const [x, y] of cajasDe(l)) if (lados(g, x, y) === 4) { g.dueño[y][x] = quien; cerro++; g.burst(M + x * S + S / 2, M + y * S + S / 2, quien === 1 ? 'C' : 'M', 10); }
  if (cerro) g.sfx('coin'); else g.sfx('click');
  return cerro;
}
function simularCadena(g, l) { // cuántas cajas regalo si juego l (el rival come en cadena)
  const c = { h: g.h.map(r => [...r]), v: g.v.map(r => [...r]) }, cuenta = { ...c };
  cuenta[l[0]][l[2]][l[1]] = 1;
  let n = 0, cambio = true;
  while (cambio) {
    cambio = false;
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
      const s = cuenta.h[y][x] + cuenta.h[y + 1][x] + cuenta.v[y][x] + cuenta.v[y][x + 1];
      if (s === 3) { if (!cuenta.h[y][x]) cuenta.h[y][x] = 1; else if (!cuenta.h[y + 1][x]) cuenta.h[y + 1][x] = 1; else if (!cuenta.v[y][x]) cuenta.v[y][x] = 1; else cuenta.v[y][x + 1] = 1; n++; cambio = true; }
    }
  }
  return n;
}
function cpu(g) {
  const libres = lineas(g).filter(l => !tiene(g, l));
  const cierra = libres.find(l => cajasDe(l).some(([x, y]) => lados(g, x, y) === 3));
  if (cierra) return cierra;
  const seguras = libres.filter(l => cajasDe(l).every(([x, y]) => lados(g, x, y) < 2));
  if (seguras.length) return g.pick(seguras);
  return libres.map(l => ({ l, n: simularCadena(g, l) + Math.random() * 0.5 })).sort((a, b) => a.n - b.n)[0].l;
}

Kit.game({
  w: W, h: H, px: 4, bg: '5', medallas: [20, 45, 75],
  controls: 'Clic sobre el espacio entre dos puntos para trazar una línea · si cerrás una caja, volvés a jugar · el tablero crece con cada victoria',
  init(g) { g.tab = 0; tableroPC(g); },
  update(g, dt) {
    const mias = g.dueño.flat().filter(v => v === 1).length, suyas = g.dueño.flat().filter(v => v === 2).length;
    g.hud(`Vos ${mias} · CPU ${suyas}`);
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) tableroPC(g); return; }
    if (mias + suyas === B * B) {
      if (mias <= suyas) return g.over(`${mias} a ${suyas} en el tablero ${B}×${B}`);
      g.add(mias); g.sfx('win'); g.float(`¡Tablero ganado ${mias} a ${suyas}!`, W / 2, H / 2, 'Y'); g.tab++;
      if (g.tab >= 4) return g.win('Ganaste los cuatro tableros');
      g.paso = 1.6; return;
    }
    if (g.wait > 0) { g.wait -= dt; return; }
    if (g.turn === 2) { const c = jugar(g, cpu(g), 2); if (!c) g.turn = 1; g.wait = 0.35; return; }
    // jugador: línea más cercana al mouse
    let best = null;
    for (const l of lineas(g)) {
      if (tiene(g, l)) continue;
      const [t, x, y] = l, mx = M + x * S + (t === 'h' ? S / 2 : 0), my = M + y * S + (t === 'v' ? S / 2 : 0);
      const d = Math.hypot(g.mouse.x - mx, g.mouse.y - my);
      if (d < S * 0.45 && (!best || d < best.d)) best = { l, d };
    }
    g.hover = best && best.l;
    if (g.mouse.click && best) { const c = jugar(g, best.l, 1); if (!c) { g.turn = 2; g.wait = 0.4; } }
  },
  draw(g) {
    g.rect(36, 0, 2, H, 'R', 0.6); // margen rojo de la hoja (los renglones son el 'escenario')
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) if (g.dueño[y][x]) {
      const d = g.dueño[y][x]; g.rect(M + x * S + 4, M + y * S + 4, S - 8, S - 8, d === 1 ? 'C' : 'm', 0.7);
      g.spr(d === 1 ? 'vos' : 'cpu', M + x * S + S / 2, M + y * S + S / 2, { s: S / 20 });
    }
    const dib = (l, c, w, a = 1) => { const [t, x, y] = l; g.rect(M + x * S - w / 2, M + y * S - w / 2, t === 'h' ? S + w : w, t === 'v' ? S + w : w, c, a); };
    for (const l of lineas(g)) if (tiene(g, l)) dib(l, 'b', 6);
    if (g.ultima) dib(g.ultima, 'Y', 6);
    if (g.hover && g.turn === 1) dib(g.hover, 'B', 6, 0.5 + Math.sin(g.t * 8) * 0.2);
    for (let y = 0; y <= B; y++) for (let x = 0; x <= B; x++) g.spr('punto', M + x * S, M + y * S, { s: 4 });
    g.txt(g.turn === 1 ? 'Tu turno' : 'Juega la CPU...', W / 2, H - 18, { s: 2, c: '1', sombra: false });
    g.txt(`Tablero ${B}×${B} (${g.tab + 1}/4)`, W / 2, 20, { s: 2, c: '1', sombra: false });
  },
});

function tableroPC(g) {
  B = 3 + g.tab; S = Math.floor((W - 2 * M) / B);
  g.h = g.grid(B, B + 1, 0); g.v = g.grid(B + 1, B, 0); g.dueño = g.grid(B, B, 0);
  g.turn = g.tab % 2 ? 2 : 1; g.wait = 0.4; g.ultima = null; g.paso = 0;
}
