// Torre de Hanoi (DOM): de 3 a 7 discos; el mínimo es 2^n − 1 movimientos y da más puntos acercarse.
const css = document.createElement('style');
css.textContent = `
.hn{display:flex;gap:10px;justify-content:center;margin:14px 0}
.hn-p{position:relative;width:min(170px,30vw);height:240px;display:flex;flex-direction:column-reverse;align-items:center;cursor:pointer;border-radius:10px;padding-bottom:10px;background:#0d1224;border:1px solid #26304d}
.hn-p.sel{border-color:#ffd23d}
.hn-p::before{content:'';position:absolute;bottom:10px;width:8px;height:200px;background:#5a4a3a;border-radius:4px}
.hn-d{position:relative;height:24px;border-radius:12px;margin-top:3px;transition:transform .15s}
.hn-p.sel .hn-d:last-child{transform:translateY(-20px)}`;
document.head.appendChild(css);

function nivel(g) { g.p = [[...Array(g.n).keys()].reverse().map(i => i + 1), [], []]; g.sel = -1; g.moves = 0; render(g); }
function render(g) {
  const min = 2 ** g.n - 1;
  g.el.innerHTML = `<p class="ui-msg">${g.n} discos · Movimientos ${g.moves} · Mínimo posible ${min}</p><div class="hn"></div>`;
  g.p.forEach((pila, i) => {
    const d = document.createElement('div'); d.className = 'hn-p' + (g.sel === i ? ' sel' : ''); d.dataset.i = i;
    pila.forEach(v => { const disc = document.createElement('div'); disc.className = 'hn-d'; disc.style.width = (20 + v * 12) + '%'; disc.style.background = `hsl(${v * 45},70%,58%)`; d.appendChild(disc); });
    d.onclick = () => elegir(g, i); g.el.querySelector('.hn').appendChild(d);
  });
}
function elegir(g, i) {
  if (!g.playing) return;
  if (g.sel < 0) { if (g.p[i].length) { g.sel = i; g.sfx('click'); } }
  else if (g.sel === i) g.sel = -1;
  else {
    const a = g.p[g.sel], b = g.p[i];
    if (!b.length || b[b.length - 1] > a[a.length - 1]) { b.push(a.pop()); g.moves++; g.tone(200 + b[b.length - 1] * 60, 0.08, 'triangle', 0.06); }
    else g.sfx('bad');
    g.sel = -1;
  }
  render(g);
  if (g.p[2].length === g.n) {
    const min = 2 ** g.n - 1; g.add(Math.max(10, g.n * 50 - (g.moves - min) * 5)); g.sfx('win');
    if (g.n >= 7) return g.win(`Torre de 7 en ${g.moves} movimientos`);
    g.n++; setTimeout(() => g.playing && nivel(g), 600);
  }
}

Kit.game({
  dom: true, w: 620,
  controls: 'Clic en una varilla para tomar su disco de arriba y clic en otra para soltarlo. Teclas 1 2 3.',
  init(g) { g.n = 3; nivel(g); },
  update(g) { for (let i = 0; i < 3; i++) if (g.hit(String(i + 1))) elegir(g, i); g.hud(`Discos ${g.n}`); },
});
