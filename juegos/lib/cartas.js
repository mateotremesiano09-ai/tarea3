// Cartas compartidas para Blackjack y Mayor o Menor (Phaser, pixel art). Los sprites vienen de arte/_cartas.js
// (cada juego los incluye en su propio arte): carta, dorso, palos (4 cuadros) y caras (sota, reina, rey).
const Cartas = (() => {
  const VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function mazo(n = 1) {
    const m = [];
    for (let k = 0; k < n; k++) for (let p = 0; p < 4; p++) for (let v = 0; v < 13; v++) m.push({ p, v });
    return Kit.U.shuffle(m);
  }
  // dibuja la carta con su esquina superior izquierda en (x, y); s = escala (24x34 píxeles de arte)
  function dibujar(g, c, x, y, o = {}) {
    const s = o.s || 3;
    if (o.oculta) return g.spr('dorso', x, y, { ox: 0, oy: 0, s, a: o.a });
    g.spr('carta', x, y, { ox: 0, oy: 0, s, a: o.a });
    const roja = c.p === 1 || c.p === 2, col = roja ? 'R' : '0';
    g.txt(VAL[c.v], x + 5 * s, y + 5 * s, { s: Math.max(1, s * 0.75), c: col, sombra: false, a: o.a });
    g.spr('palos', x + 5 * s, y + 11 * s, { s: s * 0.7, f: c.p, a: o.a });
    if (c.v >= 10) g.spr('caras', x + 12 * s, y + 19 * s, { s, f: c.v - 10, a: o.a });
    else g.spr('palos', x + 13 * s, y + 20 * s, { s: s * 1.4, f: c.p, a: o.a });
  }
  return { mazo, dibujar, VAL };
})();
