// Colores Stroop (Phaser, pixel art): la palabra dice un color y está pintada de otro. Hay que elegir el color de la TINTA.
// Rejugable: después de 10 aciertos los botones se mezclan y desde los 20 aparecen rondas invertidas
// ("elegí lo que DICE"), marcadas con otro cartel; la racha da tiempo extra.
const W = 600, H = 460;
const COL = [['ROJO', 'R'], ['AZUL', 'B'], ['VERDE', 'G'], ['AMARILLO', 'Y']];

function nueva(g) {
  const pal = g.ri(0, 3); let tinta = g.ri(0, 3);
  if (Math.random() < 0.75) while (tinta === pal) tinta = g.ri(0, 3); // casi siempre en conflicto
  g.q = { pal, tinta, dice: g.score >= 20 && Math.random() < 0.3 };
  g.orden = g.score > 10 ? g.shuffle([0, 1, 2, 3]) : [0, 1, 2, 3];
  g.entra = 0.15;
}
function elegir(g, c) {
  const bien = g.q.dice ? g.q.pal : g.q.tinta;
  if (c === bien) { g.add(1); g.racha++; g.msg = g.racha >= 5 ? `Racha ${g.racha}` : ''; g.sfx('coin'); if (g.racha % 10 === 0) { g.time += 5; g.float('+5 s', W / 2, 140, 'L'); } }
  else { g.time -= 3; g.racha = 0; g.msg = g.q.dice ? 'Había que elegir lo que DICE (-3 s)' : 'Era el color de la tinta (-3 s)'; g.sfx('bad'); g.shake(4); }
  nueva(g);
}

Kit.game({
  w: W, h: H, px: 4, bg: '1', medallas: [25, 40, 55],
  controls: 'Elegí el color de la tinta, no lo que dice la palabra · teclas 1-4 · 40 segundos · ojo con las rondas invertidas',
  scoreLabel: 'Aciertos',
  init(g) { g.time = 40; g.racha = 0; g.msg = ''; nueva(g); },
  update(g, dt) {
    g.entra = Math.max(0, g.entra - dt);
    for (let i = 0; i < 4; i++) if (g.hit(String(i + 1))) elegir(g, g.orden[i]);
    if (g.pide != null) { elegir(g, g.pide); g.pide = null; }
    if ((g.time -= dt) <= 0) return g.over(`${g.score} aciertos`);
    g.hud(`Tiempo ${Math.ceil(g.time)} s`);
  },
  draw(g) {
    g.panel(40, 20, W - 80, 44, g.q.dice ? 'p' : '2');
    g.txt(g.q.dice ? '¡Elegí lo que DICE la palabra!' : '¿De qué color está pintada?', W / 2, 42, { s: 2, c: g.q.dice ? 'Y' : '5' });
    g.spr('mancha', W / 2, 170, { s: 10, t: COL[g.q.tinta][1], a: 0.25 });
    g.txt(COL[g.q.pal][0], W / 2, 170, { s: 8 - g.entra * 20, c: COL[g.q.tinta][1] });
    g.txt(g.msg, W / 2, 262, { s: 2, c: g.msg.startsWith('Racha') ? 'Y' : 'M' });
    g.orden.forEach((c, i) => {
      const x = 20 + i * 142;
      if (g.boton('', x, 290, 132, 110, { desactivado: !g.playing })) g.pide = c;
      g.spr('mancha', x + 66, 335, { s: 4, t: COL[c][1] });
      g.txt(`${COL[c][0]} (${i + 1})`, x + 66, 388, { s: 1, c: '5' });
    });
    g.rect(20, H - 34, W - 40, 14, '0'); g.rect(22, H - 32, (W - 44) * Math.max(0, Math.min(1, g.time / 40)), 10, g.time < 8 ? 'R' : 'C');
    g.spr('pincel', 30, H - 50, { s: 3 });
  },
});
