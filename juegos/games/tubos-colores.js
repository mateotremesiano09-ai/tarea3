// Tubos de Colores (Phaser, pixel art): se vierte toda la "racha" superior que entre. Deshacer ilimitado y reinicio de nivel.
// Rejugable: niveles al azar, desde el nivel 4 las capas de abajo están ocultas hasta que quedan arriba,
// el líquido cae animado y cada tubo completo se tapa con un corcho.
const CAP = 4, W = 640, H = 480, S = 4, TW = 12 * S, TH = 44 * S, CAPA = 10 * S;
const COLS = ['R', 'B', 'Y', 'G', 'P', 'O', 't', 'M', 'C', 'L'];

function nivel(g) {
  const n = Math.min(3 + g.lvl, COLS.length);
  let tubos;
  do {
    const u = g.shuffle([...Array(n).keys()].flatMap(c => Array(CAP).fill(c)));
    tubos = [...Array(n)].map((_, i) => u.slice(i * CAP, i * CAP + CAP)).concat([[], []]);
  } while (tubos.some(t => t.length === CAP && t.every(c => c === t[0])));
  // capas ocultas: todas menos la de arriba de cada tubo (desde el nivel 4)
  g.ocultas = tubos.map(t => t.map((_, i) => g.lvl >= 4 && i < t.length - 1));
  g.t0 = { tubos: tubos.map(t => [...t]), ocultas: g.ocultas.map(o => [...o]) };
  g.tubos = tubos; g.hist = []; g.sel = -1; g.moves = 0; g.chorro = null; g.paso = 0;
}
const lleno = t => t.length === CAP && t.every(c => c === t[0]);
const resuelto = g => g.tubos.every(t => !t.length || lleno(t));
function pos(g, i) {
  const n = g.tubos.length, porFila = Math.ceil(n / (n > 7 ? 2 : 1)), fila = Math.floor(i / porFila), col = i % porFila;
  const enFila = Math.min(porFila, n - fila * porFila), gap = Math.min(70, (W - 40) / porFila);
  return { x: W / 2 + (col - (enFila - 1) / 2) * gap, y: (n > 7 ? 30 + fila * 220 : 140) + (g.sel === i ? -16 : 0) };
}
function verter(g, a, b) {
  const A = g.tubos[a], B = g.tubos[b];
  if (!A.length || B.length >= CAP || (B.length && B[B.length - 1] !== A[A.length - 1])) return false;
  g.hist.push({ tubos: g.tubos.map(t => [...t]), ocultas: g.ocultas.map(o => [...o]) });
  const c = A[A.length - 1];
  let n = 0;
  while (A.length && A[A.length - 1] === c && B.length < CAP) { B.push(A.pop()); g.ocultas[a].pop(); g.ocultas[b].push(false); n++; }
  if (A.length) g.ocultas[a][A.length - 1] = false; // se destapa la nueva capa de arriba
  g.chorro = { a, b, c, t: 0.35 };
  return true;
}
function click(g, i) {
  if (g.sel < 0) { if (g.tubos[i].length && !lleno(g.tubos[i])) { g.sel = i; g.sfx('click'); } return; }
  if (g.sel === i) { g.sel = -1; return; }
  if (verter(g, g.sel, i)) { g.moves++; g.tone(500 + g.tubos[i].length * 80, 0.12, 'sine', 0.06); if (lleno(g.tubos[i])) { g.sfx('coin'); g.burst(pos(g, i).x, pos(g, i).y, COLS[g.tubos[i][0]], 12); } }
  else g.sfx('bad');
  g.sel = -1;
  if (resuelto(g)) { g.add(Math.max(20, 100 - g.moves * 2)); g.sfx('win'); g.lvl++; g.paso = 0.8; }
}

Kit.game({
  w: W, h: H, px: S, bg: '0', medallas: [400, 600, 750],
  controls: 'Clic en un tubo y después en otro para trasvasar · solo sobre el mismo color o un tubo vacío · U deshacer',
  init(g) { g.lvl = 1; nivel(g); },
  update(g, dt) {
    if (g.chorro && (g.chorro.t -= dt) <= 0) g.chorro = null;
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) { if (g.lvl > 8) return g.win('Ordenaste los 8 niveles'); nivel(g); } return; }
    if (g.mouse.click) g.tubos.forEach((_, i) => { const p = pos(g, i); if (Math.abs(g.mouse.x - p.x) < TW / 2 + 6 && g.mouse.y > p.y - 20 && g.mouse.y < p.y + TH) click(g, i); });
    if (g.hit('u')) g.deshacer = true;
    if (g.deshacer && g.hist.length) { const h = g.hist.pop(); g.tubos = h.tubos; g.ocultas = h.ocultas; g.moves++; g.sel = -1; g.sfx('click'); }
    g.deshacer = false;
    g.hud(`Nivel ${Math.min(8, g.lvl)}/8 · Movimientos ${g.moves}`);
  },
  draw(g) {
    g.txt(`Nivel ${Math.min(8, g.lvl)}/8`, 16, 20, { al: 'l', s: 2 });
    if (g.lvl >= 4) g.txt('Capas ocultas', W - 16, 20, { al: 'r', s: 2, c: 'M' });
    g.tubos.forEach((t, i) => {
      const p = pos(g, i), x0 = p.x - TW / 2;
      t.forEach((c, k) => {
        const y = p.y + TH - 4 * S - (k + 1) * CAPA;
        if (g.ocultas[i][k]) g.spr('oculta', x0 + S, y, { ox: 0, oy: 0, s: S });
        else g.spr('capa', x0 + S, y, { ox: 0, oy: 0, s: S, t: COLS[c] });
      });
      g.spr('tubo', x0, p.y, { ox: 0, oy: 0, s: S, a: 0.9 });
      if (lleno(t)) g.spr('tapon', p.x, p.y - 2 * S, { s: S });
    });
    if (g.chorro) { // chorrito del tubo origen al destino
      const a = pos(g, g.chorro.a), b = pos(g, g.chorro.b);
      g.linea(a.x, a.y, b.x, b.y + 10, COLS[g.chorro.c], S * 1.5, g.chorro.t / 0.35);
    }
    const by = H - 46;
    if (g.boton('Deshacer', W / 2 - 170, by, 160, 34, { s: 2, desactivado: !g.hist.length || !g.playing })) g.deshacer = true;
    if (g.boton('Reiniciar', W / 2 + 10, by, 160, 34, { s: 2, desactivado: !g.playing })) { g.tubos = g.t0.tubos.map(t => [...t]); g.ocultas = g.t0.ocultas.map(o => [...o]); g.hist = []; g.sel = -1; }
  },
});
