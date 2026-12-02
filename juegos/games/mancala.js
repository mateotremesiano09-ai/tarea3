// Mancala (Phaser, pixel art, reglas Kalah): 0-5 tus hoyos, 6 tu depósito, 7-12 hoyos CPU, 13 depósito CPU.
// CPU con minimax (los turnos extra se encadenan). La siembra se anima semilla por semilla.
// Rejugable: serie de partidas donde la CPU piensa más con cada victoria tuya, y desde la segunda partida
// los hoyos arrancan con cantidades distintas (simétricas para los dos).
const W = 680, H = 360, HX = i => (i < 6 ? 140 + i * 68 : 140 + (12 - i) * 68), HY = i => (i < 6 ? 250 : 130);

function sembrar(b, i, quien) { // devuelve [tablero, turnoExtra, último, pasos]
  b = [...b]; let s = b[i]; b[i] = 0; let j = i; const pasos = [];
  const ajeno = quien === 0 ? 13 : 6;
  while (s) { j = (j + 1) % 14; if (j === ajeno) continue; b[j]++; s--; pasos.push(j); }
  const mio = quien === 0 ? [0, 5] : [7, 12], dep = quien === 0 ? 6 : 13;
  if (j >= mio[0] && j <= mio[1] && b[j] === 1 && b[12 - j] > 0) { b[dep] += b[12 - j] + 1; b[12 - j] = 0; b[j] = 0; }
  if (b.slice(0, 6).every(v => !v) || b.slice(7, 13).every(v => !v)) {
    for (let k = 0; k < 6; k++) { b[6] += b[k]; b[k] = 0; b[13] += b[k + 7]; b[k + 7] = 0; }
  }
  return [b, j === dep, j, pasos];
}
const terminado = b => b.slice(0, 6).every(v => !v) && b.slice(7, 13).every(v => !v);
function mm(b, d, quien) {
  if (!d || terminado(b)) return [b[13] - b[6], -1];
  const op = (quien === 1 ? [12, 11, 10, 9, 8, 7] : [0, 1, 2, 3, 4, 5]).filter(i => b[i]);
  let best = [quien === 1 ? -Infinity : Infinity, op[0]];
  for (const i of op) {
    const [nb, extra] = sembrar(b, i, quien);
    const [v] = mm(nb, d - 1, extra ? quien : 1 - quien);
    if (quien === 1 ? v > best[0] : v < best[0]) best = [v, i];
  }
  return best;
}
function partida(g) {
  const ini = g.serie === 0 ? [4, 4, 4, 4, 4, 4] : Array.from({ length: 6 }, () => g.ri(2, 6));
  g.b = [...ini, 0, ...ini, 0]; g.turn = 0; g.ult = -1; g.anim = null; g.msg = 'Tu turno: elegí un hoyo de abajo'; g.paso = 0;
}
function mover(g, i, quien) {
  if (g.turn !== quien || !g.b[i] || g.anim) return;
  const [nb, extra, ult, pasos] = sembrar(g.b, i, quien);
  // animación: la semilla va cayendo hoyo por hoyo sobre una copia del tablero
  const vista = [...g.b]; vista[i] = 0;
  g.anim = { vista, pasos, t: 0, fin: nb, extra, ult, quien }; g.turn = -1;
}
function terminarJugada(g) {
  const { fin, extra, ult, quien } = g.anim; g.anim = null; g.b = fin; g.ult = ult;
  if (terminado(g.b)) {
    if (g.b[6] > g.b[13]) { g.serie++; g.add(g.b[6] - g.b[13] + 10); g.sfx('win'); g.float(`¡Ganaste ${g.b[6]} a ${g.b[13]}!`, W / 2, H / 2, 'Y'); g.paso = 2; }
    else g.over(g.b[6] === g.b[13] ? `Empate · ganaste ${g.serie} partidas` : `Perdiste ${g.b[6]} a ${g.b[13]} · ganaste ${g.serie} partidas`);
    return;
  }
  g.turn = extra ? quien : 1 - quien;
  g.msg = g.turn === 0 ? (extra ? '¡Turno extra! Volvé a jugar' : 'Tu turno: elegí un hoyo de abajo') : 'Juega la CPU...';
  if (extra) g.sfx('power');
  if (g.turn === 1) g.pensar = 0.6;
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [20, 60, 110],
  controls: 'Sembrás en sentido antihorario · si la última semilla cae en tu depósito repetís · si cae en un hoyo tuyo vacío capturás lo de enfrente · teclas 1-6',
  init(g) { g.serie = 0; g.pensar = 0; partida(g); },
  update(g, dt) {
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) partida(g); return; }
    if (g.anim) {
      const a = g.anim; a.t += dt;
      while (a.pasos.length && a.t > 0.09) { a.t -= 0.09; const j = a.pasos.shift(); a.vista[j]++; g.tone(a.quien ? 300 + j * 15 : 500 + j * 15, 0.05, 'triangle', 0.04); }
      if (!a.pasos.length && a.t > 0.25) terminarJugada(g);
      return;
    }
    if (g.turn === 1 && (g.pensar -= dt) <= 0) { mover(g, mm(g.b, Math.min(8, 3 + g.serie), 1)[1], 1); return; }
    for (let i = 0; i < 6; i++) if (g.hit(String(i + 1))) mover(g, i, 0);
    if (g.mouse.click) for (let i = 0; i < 6; i++) if (Math.hypot(g.mouse.x - HX(i), g.mouse.y - HY(i)) < 32) mover(g, i, 0);
    g.hud(`Partida ${g.serie + 1} · Vos ${g.b[6]} · CPU ${g.b[13]}`);
  },
  draw(g) {
    const b = g.anim ? g.anim.vista : g.b;
    g.panel(20, 70, W - 40, 240, 'N', '0');
    g.mosaico('madera', 24, 74, W - 48, 232, { s: 4 });
    const semillas = (n, x, y, r, seed) => { for (let k = 0; k < Math.min(n, 24); k++) { const a = k * 2.4 + seed, d = Math.min(r, 4 + Math.sqrt(k) * 6); g.spr('semilla', x + Math.cos(a) * d, y + Math.sin(a) * d, { s: 3, f: (k + seed) % 4 }); } };
    for (let i = 0; i < 14; i++) {
      if (i === 6 || i === 13) continue;
      const x = HX(i), y = HY(i), mio = i < 6, puede = mio && g.turn === 0 && b[i] && !g.anim;
      const sobre = puede && Math.hypot(g.mouse.x - x, g.mouse.y - y) < 32;
      g.spr('hoyo', x, y, { s: 3.2, t: sobre ? 'Y' : null });
      semillas(b[i], x, y, 20, i);
      g.txt(b[i], x, mio ? y + 46 : y - 46, { s: 2, c: g.ult === i ? 'Y' : '5' });
      if (mio) g.txt(i + 1, x, y + 64, { s: 1, c: '3' });
    }
    for (const [i, x] of [[13, 70], [6, W - 70]]) {
      g.spr('hoyo', x, 190, { sx: 3, sy: 10 });
      semillas(b[i], x, 190, 26, i);
      g.txt(b[i], x, 190, { s: 3, c: i === 6 ? 'C' : 'M' });
    }
    g.txt('CPU', 70, 50, { s: 2, c: 'M' }); g.txt('VOS', W - 70, 50, { s: 2, c: 'C' });
    g.txt(g.msg, W / 2, 30, { s: 2, c: g.turn === 0 ? 'Y' : '4' });
  },
});
