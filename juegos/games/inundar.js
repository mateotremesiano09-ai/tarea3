// Inundar (DOM): pintás la mancha que nace en la esquina; absorbe los vecinos del color elegido.
const N = 14, COLS = ['#ff4d6d', '#4dabff', '#ffd23d', '#5ee07a', '#b46bff', '#ff9a3c'];
const css = document.createElement('style');
css.textContent = `
.in-g{display:grid;grid-template-columns:repeat(${N},1fr);width:min(420px,90vw);margin:8px auto;border-radius:8px;overflow:hidden}
.in-g div{aspect-ratio:1;transition:background .25s}
.in-b{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.in-b button{width:52px;height:52px;border-radius:12px;border:2px solid #0006;cursor:pointer}
.in-b button:hover{transform:translateY(-2px)}`;
document.head.appendChild(css);

function mancha(g) {
  const c = g.b[0], seen = new Set([0]), st = [0];
  while (st.length) {
    const i = st.pop(), x = i % N, y = Math.floor(i / N);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * N + nx;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || seen.has(j) || g.b[j] !== c) continue;
      seen.add(j); st.push(j);
    }
  }
  return seen;
}
function pintar(g) { g.cells.forEach((d, i) => (d.style.background = COLS[g.b[i]])); }
function elegir(g, c) {
  if (!g.playing || c === g.b[0]) return;
  for (const i of mancha(g)) g.b[i] = c;
  g.moves++; g.sfx('click'); pintar(g);
  const tam = mancha(g).size;
  g.msg.textContent = `Movimientos ${g.moves}/${g.max} · Cubierto ${Math.round(tam / (N * N) * 100)}%`;
  if (tam === N * N) { g.score = (g.max - g.moves) * 50 + 100; return g.win(`Lo lograste en ${g.moves} movimientos`); }
  if (g.moves >= g.max) g.over(`Cubriste el ${Math.round(tam / (N * N) * 100)}%`);
}

Kit.game({
  dom: true, w: 460,
  controls: `Elegí colores para expandir la mancha de arriba a la izquierda. Teclas 1-6.`,
  init(g) {
    g.b = Array.from({ length: N * N }, () => g.ri(0, 5)); g.moves = 0; g.max = 25;
    g.el.innerHTML = `<p class="ui-msg">Movimientos 0/${g.max}</p><div class="in-g"></div><div class="in-b"></div>`;
    g.msg = g.el.querySelector('.ui-msg');
    g.cells = g.b.map(() => g.el.querySelector('.in-g').appendChild(document.createElement('div')));
    COLS.forEach((c, i) => { const b = document.createElement('button'); b.style.background = c; b.title = 'Tecla ' + (i + 1); b.onclick = () => elegir(g, i); g.el.querySelector('.in-b').appendChild(b); });
    pintar(g);
  },
  update(g) { for (let i = 0; i < 6; i++) if (g.hit(String(i + 1))) elegir(g, i); },
});
