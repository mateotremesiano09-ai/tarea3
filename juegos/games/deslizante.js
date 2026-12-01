// Deslizante 15 (DOM): se mezcla con movimientos válidos desde el estado resuelto, así siempre tiene solución.
const N = 4, SZ = 82;
const css = document.createElement('style');
css.textContent = `
.dz{position:relative;width:${N * SZ + 8}px;height:${N * SZ + 8}px;margin:10px auto;background:#0d1224;border-radius:12px;border:1px solid #26304d;max-width:100%}
.dz div{position:absolute;width:${SZ - 6}px;height:${SZ - 6}px;border-radius:10px;display:flex;align-items:center;justify-content:center;font:800 30px system-ui;color:#fff;cursor:pointer;transition:transform .12s;background:linear-gradient(135deg,#5b8cff,#3b5bd0)}
.dz div.ok{background:linear-gradient(135deg,#4ad991,#2a9a63)}`;
document.head.appendChild(css);

function pintar(g) {
  g.tiles.forEach((el, v) => {
    if (!el) return; const i = g.b.indexOf(v);
    el.style.transform = `translate(${7 + (i % N) * SZ}px,${7 + Math.floor(i / N) * SZ}px)`;
    el.classList.toggle('ok', i === v - 1);
  });
}
function mover(g, i) {
  const e = g.b.indexOf(0), ex = e % N, ey = Math.floor(e / N), x = i % N, y = Math.floor(i / N);
  if (Math.abs(ex - x) + Math.abs(ey - y) !== 1) return false;
  [g.b[e], g.b[i]] = [g.b[i], g.b[e]]; return true;
}
function jugar(g, i) {
  if (!g.playing || !mover(g, i)) return;
  g.moves++; g.score = g.moves; g.sfx('click'); pintar(g);
  if (g.b.every((v, k) => v === (k + 1) % (N * N))) g.win(`${g.moves} movimientos en ${Math.floor(g.t)} s`);
}

Kit.game({
  dom: true, w: 420,
  controls: 'Clic en una ficha vecina al hueco, o flechas para mover el hueco',
  scoreLabel: 'Movimientos', lowerIsBetter: true,
  init(g) {
    g.b = [...Array(N * N - 1).keys()].map(i => i + 1).concat(0);
    for (let k = 0; k < 300; k++) { const e = g.b.indexOf(0); const op = [e - 1, e + 1, e - N, e + N].filter(i => i >= 0 && i < N * N && (Math.abs((i % N) - (e % N)) + Math.abs(Math.floor(i / N) - Math.floor(e / N)) === 1)); mover(g, g.pick(op)); }
    g.moves = 0;
    g.el.innerHTML = '<div class="dz"></div>';
    const box = g.el.querySelector('.dz');
    g.tiles = [null];
    for (let v = 1; v < N * N; v++) { const d = document.createElement('div'); d.textContent = v; d.onclick = () => jugar(g, g.b.indexOf(v)); box.appendChild(d); g.tiles.push(d); }
    pintar(g);
  },
  update(g) {
    const e = g.b.indexOf(0);
    const m = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: N, ArrowDown: -N }; // la ficha que entra al hueco
    for (const k in m) if (g.hit(k)) { const i = e + m[k]; if (i >= 0 && i < N * N && (m[k] === N || m[k] === -N || Math.floor(i / N) === Math.floor(e / N))) jugar(g, i); }
    g.hud(`${Math.floor(g.t)} s`);
  },
});
