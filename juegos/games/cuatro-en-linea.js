// Cuatro en Línea (Phaser, pixel art): minimax con poda alfa-beta y evaluación por ventanas de 4. La profundidad sube cada ronda ganada.
// Rejugable: en cada ronda tenés una ficha bloque (gris, no es de nadie) para tapar una jugada de la CPU,
// y la ronda la empieza uno distinto cada vez.
const CO = 7, RO = 6, C = 70, TOP = 80, W = CO * C, H = RO * C + TOP;
const ORDEN = [3, 2, 4, 1, 5, 0, 6];

const libre = (b, c) => b[0][c] === 0;
function soltar(b, c, p) { for (let r = RO - 1; r >= 0; r--) if (!b[r][c]) { b[r][c] = p; return r; } return -1; }
function gana(b, p) {
  for (let r = 0; r < RO; r++) for (let c = 0; c < CO; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    let k = 0; while (k < 4 && b[r + dr * k] && b[r + dr * k][c + dc * k] === p) k++;
    if (k === 4) return [[r, c], [r + dr * 3, c + dc * 3]];
  }
  return null;
}
function evaluar(b) {
  let s = 0;
  for (let r = 0; r < RO; r++) if (b[r][3] === 2) s += 3; else if (b[r][3] === 1) s -= 3;
  for (let r = 0; r < RO; r++) for (let c = 0; c < CO; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    if (!b[r + dr * 3] || b[r + dr * 3][c + dc * 3] === undefined) continue;
    let a = 0, h = 0;
    for (let k = 0; k < 4; k++) { const v = b[r + dr * k][c + dc * k]; if (v === 2) a++; else if (v === 1) h++; }
    if (a && h) continue;
    s += [0, 1, 4, 20, 1000][a] - [0, 1, 5, 25, 1000][h];
  }
  return s;
}
function ab(b, d, alfa, beta, max) {
  if (gana(b, 2)) return [100000 + d, -1];
  if (gana(b, 1)) return [-100000 - d, -1];
  const mov = ORDEN.filter(c => libre(b, c));
  if (!mov.length) return [0, -1];
  if (d === 0) return [evaluar(b), -1];
  let best = [max ? -Infinity : Infinity, mov[0]];
  for (const c of mov) {
    const r = soltar(b, c, max ? 2 : 1);
    const [v] = ab(b, d - 1, alfa, beta, !max);
    b[r][c] = 0;
    if (max ? v > best[0] : v < best[0]) best = [v, c];
    if (max) alfa = Math.max(alfa, v); else beta = Math.min(beta, v);
    if (alfa >= beta) break;
  }
  return best;
}
function ronda(g) { g.b = g.grid(CO, RO, 0); g.turn = g.round % 2 ? 2 : 1; g.bloque = 1; g.usaBloque = false; g.drop = null; g.raya = null; g.wait = 0; g.depth = [2, 3, 5, 6, 7][Math.min(g.round, 4)]; }

Kit.game({
  w: W, h: H, px: 5, bg: '0', medallas: [2, 4, 6],
  controls: 'Clic en la columna (o ← → y Espacio) · sos el rojo · B o clic derecho: ficha bloque (una por ronda)',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  scoreLabel: 'Victorias',
  init(g) { g.round = 0; g.col = 3; g.perdio = false; ronda(g); },
  update(g, dt) {
    if (g.drop) { // animación de caída
      g.drop.y += 1400 * dt;
      if (g.drop.y >= TOP + g.drop.r * C + C / 2) { g.b[g.drop.r][g.drop.c] = g.drop.p; g.drop = null; g.sfx('click'); despues(g); }
      return;
    }
    if (g.wait > 0) { if ((g.wait -= dt) <= 0) { if (g.perdio) return g.over(`Ganaste ${g.score} rondas`); g.round++; ronda(g); } return; }
    if (g.turn === 2) {
      const [, c] = ab(g.b.map(r => [...r]), g.depth, -Infinity, Infinity, true);
      lanzar(g, c, 2); return;
    }
    if (g.mouse.x) g.col = g.clamp(Math.floor(g.mouse.x / C), 0, CO - 1);
    if (g.hit('ArrowLeft', 'a')) g.col = Math.max(0, g.col - 1);
    if (g.hit('ArrowRight', 'd')) g.col = Math.min(CO - 1, g.col + 1);
    if ((g.hit('b') || g.usaBloque || g.mouse.rclick) && g.bloque && libre(g.b, g.col)) { g.bloque = 0; g.usaBloque = false; lanzar(g, g.col, 3); return; }
    g.usaBloque = false;
    if ((g.mouse.click || g.hit(' ', 'Enter', 'ArrowDown')) && libre(g.b, g.col) && g.mouse.y > 30) lanzar(g, g.col, 1);
    g.hud(`Ronda ${g.round + 1} · Profundidad IA ${g.depth}`);
  },
  draw(g) {
    const COLF = { 1: 'R', 2: 'Y', 3: '3' };
    if (g.turn === 1 && !g.drop && g.wait <= 0) { g.spr('ficha', g.col * C + C / 2, TOP / 2 + 6, { s: 4, t: 'R' }); g.spr('flecha', g.col * C + C / 2, TOP - 8, { s: 2 }); }
    if (g.drop) g.spr('ficha', g.drop.c * C + C / 2, g.drop.y, { s: 4.6, t: COLF[g.drop.p] });
    for (let r = 0; r < RO; r++) for (let c = 0; c < CO; c++) if (g.b[r][c]) g.spr('ficha', c * C + C / 2, TOP + r * C + C / 2, { s: 4.6, t: COLF[g.b[r][c]] });
    for (let r = 0; r < RO; r++) for (let c = 0; c < CO; c++) g.spr('celda', c * C, TOP + r * C, { ox: 0, oy: 0, s: C / 14 });
    if (g.raya) { const [[r1, c1], [r2, c2]] = g.raya; g.linea(c1 * C + C / 2, TOP + r1 * C + C / 2, c2 * C + C / 2, TOP + r2 * C + C / 2, '5', 8); }
    if (g.boton(`Bloque ${g.bloque}`, W - 110, 4, 104, 26, { s: 1, c: '2', desactivado: !g.bloque || g.turn !== 1 || !!g.drop || !g.playing })) g.usaBloque = true;
    g.txt(`Ronda ${g.round + 1}`, 8, 16, { al: 'l', s: 2, c: '4' });
  },
});

function lanzar(g, c, p) { let r = RO - 1; while (g.b[r][c]) r--; g.drop = { c, r, p, y: TOP / 2 }; g.ultimo = p; g.turn = 0; }
function despues(g) {
  const p = g.ultimo === 3 ? 1 : g.ultimo; // el bloque cuenta como jugada tuya
  const l = gana(g.b, p);
  if (l) {
    g.raya = l;
    if (p === 1) { g.add(1); g.sfx('win'); g.float('¡Ganaste la ronda!', W / 2, TOP / 2, '5'); g.wait = 1.6; }
    else { g.sfx('lose'); g.perdio = true; g.wait = 1.2; }
    return;
  }
  if (g.b[0].every(Boolean)) { g.float('Empate', W / 2, TOP / 2, '5'); g.round--; g.wait = 1.4; return; }
  g.turn = p === 1 ? 2 : 1;
}
