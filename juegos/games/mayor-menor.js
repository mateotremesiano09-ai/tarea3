// Mayor o Menor (DOM): muestra la probabilidad real según las cartas que quedan en el mazo.
// Si sale igual, no pasa nada. 3 vidas; cada 10 de racha recuperás una.
function prob(g) {
  const v = g.actual.v; let may = 0, men = 0;
  for (const c of g.mazo) { if (c.v > v) may++; else if (c.v < v) men++; }
  const n = g.mazo.length || 1; return [Math.round(may / n * 100), Math.round(men / n * 100)];
}
function render(g, res) {
  const [pM, pm] = prob(g);
  g.el.innerHTML = `<div class="ui-row" style="min-height:120px">${g.prev ? `<div style="opacity:.5">${Cartas.html(g.prev)}</div>` : ''}${Cartas.html(g.actual)}</div>
    <p class="ui-msg">${res || '¿La próxima es mayor o menor? (A es la más baja, K la más alta)'}</p>
    <div class="ui-row"><button class="ui-btn pri" data-a="1">Mayor ↑ <small>${pM}%</small></button><button class="ui-btn pri" data-a="-1">Menor ↓ <small>${pm}%</small></button></div>
    <p class="ui-msg">Vidas: ${'● '.repeat(g.vidas)} · Quedan ${g.mazo.length} cartas</p>`;
  g.el.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => adivinar(g, +b.dataset.a)));
}
function adivinar(g, d) {
  if (!g.playing) return;
  if (!g.mazo.length) { g.mazo = Cartas.mazo(); g.sfx('power'); }
  const c = g.mazo.pop(), dif = Math.sign(c.v - g.actual.v);
  g.prev = g.actual; g.actual = c;
  let res;
  if (dif === 0) { res = 'Salió igual: no suma ni resta.'; g.sfx('click'); }
  else if (dif === d) { g.add(1); g.racha++; res = `¡Bien! Racha ${g.racha}`; g.sfx('coin'); if (g.racha % 10 === 0 && g.vidas < 3) { g.vidas++; res += ' · +1 vida'; } }
  else { g.vidas--; g.racha = 0; res = 'Fallaste.'; g.sfx('bad'); if (g.vidas <= 0) { render(g, res); return g.over(`Acertaste ${g.score} cartas`); } }
  render(g, res);
}

Kit.game({
  dom: true, w: 480,
  controls: 'Botones o flechas ↑ ↓. Mirá los porcentajes: están calculados con las cartas que quedan.',
  scoreLabel: 'Aciertos',
  init(g) { g.mazo = Cartas.mazo(); g.actual = g.mazo.pop(); g.prev = null; g.vidas = 3; g.racha = 0; render(g); },
  update(g) { if (g.hit('ArrowUp', 'w')) adivinar(g, 1); if (g.hit('ArrowDown', 's')) adivinar(g, -1); },
});
