// Apagá las Luces (DOM): niveles generados aplicando clics al azar sobre el tablero apagado (siempre resolubles).
const N = 5;
const css = document.createElement('style');
css.textContent = `
.al{display:grid;grid-template-columns:repeat(${N},1fr);gap:8px;width:min(380px,90vw);margin:10px auto}
.al button{aspect-ratio:1;border-radius:12px;border:1px solid #26304d;background:#141a30;cursor:pointer;transition:background .15s,box-shadow .15s}
.al button.on{background:#ffd23d;box-shadow:0 0 18px #ffd23d88}`;
document.head.appendChild(css);

function nivel(g) {
  g.b = Array(N * N).fill(false); g.moves = 0;
  const clics = Math.min(3 + g.lvl * 2, 15);
  const usados = new Set();
  while (usados.size < clics) usados.add(g.ri(0, N * N - 1));
  usados.forEach(i => alternar(g, i));
  g.par = clics;
  g.el.innerHTML = `<p class="ui-msg">Nivel ${g.lvl} · se puede en ${clics} clics o menos</p><div class="al"></div><div class="ui-row"><button class="ui-btn">Reiniciar nivel</button></div>`;
  const inicial = [...g.b];
  g.el.querySelector('.ui-row button').onclick = () => { g.b = [...inicial]; g.moves = 0; pintar(g); };
  g.btns = g.b.map((_, i) => { const b = document.createElement('button'); b.onclick = () => jugar(g, i); g.el.querySelector('.al').appendChild(b); return b; });
  pintar(g);
}
function alternar(g, i) {
  const x = i % N, y = Math.floor(i / N);
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N) g.b[ny * N + nx] = !g.b[ny * N + nx]; }
}
function pintar(g) { g.btns.forEach((b, i) => b.classList.toggle('on', g.b[i])); }
function jugar(g, i) {
  if (!g.playing) return;
  alternar(g, i); g.moves++; g.sfx('click'); pintar(g);
  if (g.b.every(v => !v)) {
    const pts = Math.max(10, 100 - Math.max(0, g.moves - g.par) * 10); g.add(pts); g.sfx('win');
    g.lvl++;
    if (g.lvl > 10) return g.win('Apagaste los 10 tableros');
    setTimeout(() => g.playing && nivel(g), 500);
  }
}

Kit.game({
  dom: true, w: 440,
  controls: 'Cada clic cambia la luz y sus 4 vecinas. Apagalas todas.',
  init(g) { g.lvl = 1; nivel(g); },
  update(g) { g.hud(`Nivel ${g.lvl}/10 · Clics ${g.moves}`); },
});
