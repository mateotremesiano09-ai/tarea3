// Reacción (Phaser, pixel art): semáforo de largada; 5 intentos, se toma el promedio. Clic antes del verde = intento anulado.
// Rejugable: a veces se prende una luz amarilla de trampa (si hacés clic, perdés el intento),
// las luces rojas se prenden una por una y tu mejor tiempo queda guardado. Menos es mejor.
const W = 560, H = 440;

function estado(g, e) {
  g.e = e;
  if (e === 'espera') { g.cuando = g.t + g.rnd(1.5, 4); g.luces = 0; g.trampa = Math.random() < 0.25 ? g.t + g.rnd(0.6, 1.2) : 0; }
  if (e === 'ya') g.t0 = performance.now();
  if (e === 'temprano') { g.sfx('bad'); g.shake(6); }
}
function click(g) {
  if (g.e === 'espera') return estado(g, 'temprano');
  if (g.e === 'ya') {
    g.ult = Math.round(performance.now() - g.t0); g.tiempos.push(g.ult); g.sfx('coin');
    if (g.ult < g.mejor) { g.mejor = g.ult; g.save('mejor', g.ult); }
    if (g.tiempos.length >= 5) {
      const prom = Math.round(g.tiempos.reduce((a, b) => a + b) / 5);
      g.score = prom; return g.win(`Promedio ${prom} ms (${g.tiempos.join(', ')})${prom < 250 ? ' · ¡Muy rápido!' : ''}`);
    }
    return estado(g, 'res');
  }
  estado(g, 'espera');
}

Kit.game({
  w: W, h: H, px: 6, bg: '0', medallas: [400, 300, 240], lowerIsBetter: true,
  controls: 'Clic (o Espacio) apenas las luces se pongan verdes · si se prende la amarilla, no toques',
  scoreLabel: 'ms',
  init(g) { g.tiempos = []; g.mejor = g.load('mejor', 9999); estado(g, 'espera'); },
  update(g) {
    if (g.e === 'espera') {
      const falta = g.cuando - g.t; g.luces = Math.min(3, Math.floor((1 - Math.max(0, falta) / 1.5) * 4));
      if (g.trampa && g.t >= g.trampa && g.t < g.trampa + 0.35) g.enTrampa = true; else g.enTrampa = false;
      if (g.t >= g.cuando) estado(g, 'ya');
    }
    if (g.hit(' ') || (g.mouse.click && g.mouse.y > 40)) click(g);
    g.hud(`Intentos ${g.tiempos.length}/5${g.mejor < 9999 ? ' · Mejor ' + g.mejor + ' ms' : ''}`);
  },
  draw(g) {
    const verde = g.e === 'ya', x = W / 2, y = 60;
    g.spr('semaforo', x, y, { ox: 0.5, oy: 0, s: 8 });
    for (let i = 0; i < 3; i++) {
      const on = verde ? 'G' : g.e === 'espera' && g.enTrampa && i === 1 ? 'Y' : g.e === 'espera' && i < g.luces ? 'R' : '2';
      g.spr('luz', x, y + 8 * (4 + i * 5), { s: 5, t: on });
    }
    g.spr('bandera', 80, 300, { s: 5, r: Math.sin(g.t * 3) * 0.1 });
    const msg = g.e === 'espera' ? ['Esperá el verde...', '4'] : verde ? ['¡AHORA!', 'G'] : g.e === 'temprano' ? ['Muy pronto: clic para reintentar', 'P'] : [`${g.ult} ms · clic para seguir`, 'C'];
    g.txt(msg[0], W / 2, H - 50, { s: 3, c: msg[1] });
    g.tiempos.forEach((t, i) => g.txt(`${t}`, W - 60, 80 + i * 26, { s: 2, c: '4' }));
  },
});
