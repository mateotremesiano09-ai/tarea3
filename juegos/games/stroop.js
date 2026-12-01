// Colores Stroop (DOM): la palabra dice un color y está pintada de otro. Hay que elegir el color de la TINTA.
const COL = [['ROJO', '#ff4d5e'], ['AZUL', '#4d8bff'], ['VERDE', '#3fd17a'], ['AMARILLO', '#ffd23d']];

function nueva(g) {
  const pal = g.ri(0, 3); let tinta = g.ri(0, 3);
  if (Math.random() < 0.75) while (tinta === pal) tinta = g.ri(0, 3); // casi siempre en conflicto
  g.q = { pal, tinta };
  const orden = g.score > 10 ? g.shuffle([0, 1, 2, 3]) : [0, 1, 2, 3]; // después de 10 aciertos los botones se mezclan
  g.orden = orden;
  g.el.innerHTML = `<p class="ui-msg">¿De qué color está pintada la palabra?</p>
    <div class="ui-big" style="font-size:64px;margin:28px 0;color:${COL[tinta][1]}">${COL[pal][0]}</div>
    <div class="ui-row">${orden.map((c, i) => `<button class="ui-btn" style="min-width:110px" data-c="${c}">${COL[c][0]} <small>(${i + 1})</small></button>`).join('')}</div>
    <p class="ui-msg">${g.msg || ''}</p><div style="height:10px;background:#26304d;border-radius:5px;overflow:hidden"><div id="st-t" style="height:100%;background:#5b8cff"></div></div>`;
  g.el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => elegir(g, +b.dataset.c)));
}
function elegir(g, c) {
  if (!g.playing) return;
  if (c === g.q.tinta) { g.add(1); g.racha++; g.msg = g.racha >= 5 ? `Racha ${g.racha}` : ''; g.sfx('coin'); }
  else { g.time -= 3; g.racha = 0; g.msg = 'Era el color de la tinta (−3 s)'; g.sfx('bad'); }
  nueva(g);
}

Kit.game({
  dom: true, w: 600,
  controls: 'Elegí el color de la tinta, no lo que dice la palabra. Teclas 1-4. 40 segundos.',
  scoreLabel: 'Aciertos',
  init(g) { g.time = 40; g.racha = 0; g.msg = ''; nueva(g); },
  update(g, dt) {
    for (let i = 0; i < 4; i++) if (g.hit(String(i + 1))) elegir(g, g.orden[i]);
    g.time -= dt;
    const b = document.getElementById('st-t'); if (b) b.style.width = Math.max(0, g.time / 40 * 100) + '%';
    if (g.time <= 0) return g.over(`${g.score} aciertos`);
    g.hud(`Tiempo ${Math.ceil(g.time)} s`);
  },
});
