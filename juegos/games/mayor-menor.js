// Mayor o Menor (Phaser, pixel art): muestra la probabilidad real según las cartas que quedan en el mazo.
// Si sale igual, no pasa nada. 3 vidas; cada 10 de racha recuperás una.
// Rejugable: la racha multiplica los puntos (×2 desde 5, ×3 desde 10) y podés "cobrar" la racha
// para asegurarla antes de arriesgar, como en un juego de televisión.
const W = 480, H = 460, S = 4;
function prob(g) {
  const v = g.actual.v; let may = 0, men = 0;
  for (const c of g.mazo) { if (c.v > v) may++; else if (c.v < v) men++; }
  const n = g.mazo.length || 1; return [Math.round(may / n * 100), Math.round(men / n * 100)];
}
function adivinar(g, d) {
  if (g.giro > 0) return;
  if (!g.mazo.length) { g.mazo = Cartas.mazo(); g.sfx('power'); }
  const c = g.mazo.pop(), dif = Math.sign(c.v - g.actual.v);
  g.prev = g.actual; g.actual = c; g.giro = 0.3;
  if (dif === 0) { g.res = 'Salió igual: no suma ni resta.'; g.sfx('click'); }
  else if (dif === d) {
    g.racha++; const mult = g.racha >= 10 ? 3 : g.racha >= 5 ? 2 : 1; g.pozo += 10 * mult;
    g.res = `¡Bien! Racha ${g.racha} (×${mult})`; g.sfx('coin');
    if (g.racha % 10 === 0 && g.vidas < 3) { g.vidas++; g.res += ' · +1 vida'; }
  } else {
    g.vidas--; g.racha = 0; g.res = g.pozo ? `Fallaste: perdiste el pozo de ${g.pozo}` : 'Fallaste.'; g.pozo = 0; g.sfx('bad'); g.shake(5);
    if (g.vidas <= 0) return g.over(`Juntaste ${g.score} puntos`);
  }
}
function cobrar(g) { if (!g.pozo) return; g.add(g.pozo); g.float(`+${g.pozo}`, W / 2, 200, 'Y'); g.sfx('win'); g.res = `Cobraste ${g.pozo}`; g.pozo = 0; g.racha = 0; }

Kit.game({
  w: W, h: H, px: S, bg: 'g', medallas: [200, 500, 1000],
  controls: 'Flechas ↑ ↓ o botones · C cobra el pozo · los porcentajes están calculados con las cartas que quedan',
  scoreLabel: 'Puntos',
  init(g) { g.mazo = Cartas.mazo(); g.actual = g.mazo.pop(); g.prev = null; g.vidas = 3; g.racha = 0; g.pozo = 0; g.giro = 0; g.res = '¿La próxima es mayor o menor? (A es la más baja, K la más alta)'; },
  update(g, dt) {
    g.giro = Math.max(0, g.giro - dt);
    if (g.hit('ArrowUp', 'w')) adivinar(g, 1);
    if (g.hit('ArrowDown', 's')) adivinar(g, -1);
    if (g.hit('c')) cobrar(g);
    if (g.pide) { const p = g.pide; g.pide = null; p === 'c' ? cobrar(g) : adivinar(g, p); }
    g.hud(`Vidas ${g.vidas} · Pozo ${g.pozo} · Quedan ${g.mazo.length} cartas`);
  },
  draw(g) {
    const [pM, pm] = prob(g), cw = 24 * S;
    if (g.prev) Cartas.dibujar(g, g.prev, W / 2 - cw - 40, 60, { s: S, a: 0.5 });
    const k = g.giro / 0.3;
    Cartas.dibujar(g, g.actual, W / 2 + 10 + k * 120, 60 - k * 40, { s: S });
    g.spr('dorso', W - 50, 70, { s: 2 }); g.txt(g.mazo.length, W - 50, 130, { s: 2 });
    g.txt(g.res, W / 2, 222, { s: 1.5, c: '5' });
    if (g.boton(`Mayor  ${pM}%`, 40, 250, 190, 50, { s: 2, c: 'b', desactivado: !g.playing })) g.pide = 1;
    if (g.boton(`Menor  ${pm}%`, 250, 250, 190, 50, { s: 2, c: 'r', desactivado: !g.playing })) g.pide = -1;
    g.spr('flecha', 60, 275, { s: 3 }); g.spr('flecha', 270, 275, { s: 3, fy: true, t: 'R' });
    if (g.boton(`Cobrar pozo ${g.pozo}`, 120, 320, 240, 44, { s: 2, c: g.pozo ? 'o' : null, desactivado: !g.pozo || !g.playing })) g.pide = 'c';
    for (let i = 0; i < 3; i++) g.spr('corazon', 40 + i * 30, H - 40, { s: 3, a: i < g.vidas ? 1 : 0.2 });
    g.txt(`Racha ${g.racha}`, W - 40, H - 40, { al: 'r', s: 2, c: g.racha >= 5 ? 'Y' : '4' });
  },
});
