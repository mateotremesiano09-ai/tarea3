// Reacción (DOM): 5 intentos, se toma el promedio. Clic antes del verde = intento anulado. Menos es mejor.
const css = document.createElement('style');
css.textContent = `.rx{height:320px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font:800 30px system-ui;color:#fff;text-align:center;transition:background .08s}
.rx small{font:500 16px system-ui;opacity:.85;margin-top:8px}`;
document.head.appendChild(css);

function estado(g, e) {
  g.e = e; const box = g.box;
  if (e === 'espera') { box.style.background = '#b3263a'; box.innerHTML = 'Esperá el verde...<small>No hagas clic todavía</small>'; g.cuando = performance.now() + g.rnd(1500, 4000); }
  if (e === 'ya') { box.style.background = '#1f9d55'; box.innerHTML = '¡AHORA!'; g.t0 = performance.now(); }
  if (e === 'temprano') { box.style.background = '#5b3a8a'; box.innerHTML = 'Muy pronto<small>Clic para reintentar</small>'; g.sfx('bad'); }
  if (e === 'res') { box.style.background = '#2b3a6e'; box.innerHTML = `${g.ult} ms<small>Intento ${g.tiempos.length} de 5 · clic para seguir</small>`; }
}
function click(g) {
  if (!g.playing) return;
  if (g.e === 'espera') return estado(g, 'temprano');
  if (g.e === 'ya') {
    g.ult = Math.round(performance.now() - g.t0); g.tiempos.push(g.ult); g.sfx('coin');
    if (g.tiempos.length >= 5) {
      const prom = Math.round(g.tiempos.reduce((a, b) => a + b) / 5);
      g.score = prom; return g.win(`Promedio ${prom} ms (${g.tiempos.join(', ')})${prom < 250 ? ' · ¡Muy rápido!' : ''}`);
    }
    return estado(g, 'res');
  }
  estado(g, 'espera');
}

Kit.game({
  dom: true, w: 560,
  controls: 'Clic (o Espacio) apenas el panel se ponga verde',
  scoreLabel: 'ms', lowerIsBetter: true,
  init(g) {
    g.tiempos = [];
    g.el.innerHTML = '<div class="rx"></div>'; g.box = g.el.querySelector('.rx');
    g.box.onpointerdown = () => click(g);
    estado(g, 'espera');
  },
  update(g) {
    if (g.e === 'espera' && performance.now() >= g.cuando) estado(g, 'ya');
    if (g.hit(' ')) click(g);
    g.hud(`Intentos ${g.tiempos.length}/5`);
  },
});
