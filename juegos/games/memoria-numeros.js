// Memoria de Números (DOM): los números se esconden al tocar el 1; hay que seguir el orden de memoria.
const CO = 8, FI = 5;
const css = document.createElement('style');
css.textContent = `.mn{display:grid;grid-template-columns:repeat(${CO},1fr);gap:8px;width:min(560px,92vw);margin:10px auto}
.mn div{aspect-ratio:1;border-radius:10px}
.mn .n{background:#fff;color:#14182c;font:800 26px system-ui;display:flex;align-items:center;justify-content:center;cursor:pointer;border:2px solid #fff}
.mn .n.oc{color:transparent;background:#e6ebff}.mn .n.ok{visibility:hidden}`;
document.head.appendChild(css);

function nivel(g) {
  const pos = g.shuffle([...Array(CO * FI).keys()]).slice(0, g.n);
  g.celdas = Array(CO * FI).fill(0); pos.forEach((p, i) => (g.celdas[p] = i + 1));
  g.sig = 1; g.ocultos = false;
  g.el.innerHTML = `<p class="ui-msg">${g.n} números · Vidas ${'● '.repeat(g.vidas)}</p><div class="mn">${g.celdas.map((v, i) => (v ? `<div class="n" data-i="${i}">${v}</div>` : '<div></div>')).join('')}</div>`;
  g.el.querySelectorAll('.n').forEach(d => (d.onclick = () => tocar(g, d)));
}
function tocar(g, d) {
  if (!g.playing) return;
  const v = g.celdas[+d.dataset.i];
  if (v !== g.sig) {
    g.vidas--; g.sfx('bad');
    g.el.querySelectorAll('.n').forEach(x => x.classList.remove('oc'));
    if (g.vidas <= 0) return g.over(`Llegaste a recordar ${g.n - 1} números`);
    return setTimeout(() => g.playing && nivel(g), 900);
  }
  if (v === 1) { g.el.querySelectorAll('.n').forEach(x => x.classList.add('oc')); g.ocultos = true; }
  d.classList.add('ok'); g.sig++; g.tone(300 + v * 40, 0.06, 'triangle', 0.05);
  if (g.sig > g.n) { g.score = g.n; g.sfx('coin'); g.n++; setTimeout(() => g.playing && nivel(g), 500); }
}

Kit.game({
  dom: true, w: 620,
  controls: 'Memorizá dónde están los números y tocalos del 1 en adelante. Al tocar el 1 se esconden.',
  scoreLabel: 'Números',
  init(g) { g.n = 4; g.vidas = 3; nivel(g); },
});
