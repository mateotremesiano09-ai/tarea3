// Memoria (DOM): cartas con giro 3D por CSS, 3 niveles de tamaño, puntaje por intentos y tiempo.
const SIMB = ['★', '♠', '♣', '♥', '♦', '●', '▲', '■', '◆', '✿', '☾', '✚', '♫', '☀', '⚑'];
const COL = ['#ffd23d', '#4dabff', '#5ee07a', '#ff4d6d', '#ff9a3c', '#b46bff', '#3dd0c0', '#ff6bd6', '#9be36b', '#ff8a8a', '#c3dcff', '#ffb020', '#7fd4ff', '#ffe36e', '#ff5d5d'];
const NIVELES = [[4, 3], [4, 4], [6, 5]];
const css = document.createElement('style');
css.textContent = `
.mem-g{display:grid;gap:8px;justify-content:center}
.mem-c{width:72px;height:88px;perspective:600px;cursor:pointer}
.mem-i{position:relative;width:100%;height:100%;transition:transform .35s;transform-style:preserve-3d}
.mem-c.up .mem-i{transform:rotateY(180deg)}
.mem-f,.mem-b{position:absolute;inset:0;border-radius:10px;display:flex;align-items:center;justify-content:center;backface-visibility:hidden}
.mem-b{background:linear-gradient(135deg,#3b4470,#252b4a);border:1px solid #4a5590}
.mem-b::after{content:'';width:26px;height:26px;border:3px solid #5b6bb0;border-radius:50%}
.mem-f{background:#0d1224;border:1px solid #26304d;transform:rotateY(180deg);font-size:38px}
.mem-c.ok .mem-f{box-shadow:0 0 0 2px #4ad991 inset}
@media(max-width:520px){.mem-c{width:52px;height:64px}.mem-f{font-size:28px}}`;
document.head.appendChild(css);

function nivel(g) {
  const [cols, rows] = NIVELES[g.lvl], pares = cols * rows / 2;
  const cartas = g.shuffle([...Array(pares).keys(), ...Array(pares).keys()]);
  g.el.innerHTML = `<p class="ui-msg">Nivel ${g.lvl + 1} de ${NIVELES.length}</p><div class="mem-g" style="grid-template-columns:repeat(${cols},auto)"></div>`;
  const grid = g.el.querySelector('.mem-g');
  g.open = []; g.found = 0; g.pares = pares; g.lock = false;
  cartas.forEach(v => {
    const c = document.createElement('div'); c.className = 'mem-c'; c.dataset.i = v;
    c.innerHTML = `<div class="mem-i"><div class="mem-b"></div><div class="mem-f" style="color:${COL[v]}">${SIMB[v]}︎</div></div>`;
    c.onclick = () => voltear(g, c);
    grid.appendChild(c);
  });
}
function voltear(g, c) {
  if (g.lock || c.classList.contains('up') || !g.playing) return;
  c.classList.add('up'); g.sfx('click'); g.open.push(c);
  if (g.open.length < 2) return;
  g.tries++;
  const [a, b] = g.open;
  if (a.dataset.i === b.dataset.i) {
    a.classList.add('ok'); b.classList.add('ok'); g.open = []; g.found++; g.add(50); g.sfx('coin');
    if (g.found === g.pares) {
      g.lvl++;
      if (g.lvl >= NIVELES.length) { g.add(Math.max(0, 600 - Math.floor(g.t) * 2)); return setTimeout(() => g.win(`${g.tries} intentos en ${Math.floor(g.t)} s`), 500); }
      g.sfx('win'); setTimeout(() => nivel(g), 700);
    }
  } else {
    g.lock = true; g.add(-5);
    setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); g.open = []; g.lock = false; }, 750);
  }
}

Kit.game({
  dom: true, w: 520,
  controls: 'Hacé clic en dos cartas. Si son iguales quedan descubiertas.',
  init(g) { g.lvl = 0; g.tries = 0; nivel(g); },
  update(g) { g.hud(`Intentos ${g.tries} · ${Math.floor(g.t)} s`); },
});
