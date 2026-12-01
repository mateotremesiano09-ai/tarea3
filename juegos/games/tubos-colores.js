// Tubos de Colores (DOM): se vierte toda la "racha" superior que entre. Deshacer ilimitado y reinicio de nivel.
const CAP = 4, COLS = ['#ff4d6d', '#4dabff', '#ffd23d', '#5ee07a', '#b46bff', '#ff9a3c', '#3dd0c0', '#ff6bd6', '#a0a0ff', '#9be36b'];
const css = document.createElement('style');
css.textContent = `
.tc{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:14px 0}
.tc-t{width:46px;height:${CAP * 40 + 14}px;border:3px solid #8b95b8;border-top:0;border-radius:0 0 24px 24px;display:flex;flex-direction:column-reverse;padding:4px;gap:2px;cursor:pointer;transition:transform .15s;background:#0d1224}
.tc-t.sel{transform:translateY(-14px);border-color:#fff}
.tc-t.full{border-color:#4ad991}
.tc-t div{height:38px;border-radius:6px}
.tc-t div:first-child{border-radius:6px 6px 18px 18px}`;
document.head.appendChild(css);

function nivel(g) {
  const n = Math.min(3 + g.lvl, COLS.length);
  let tubos;
  do {
    const u = g.shuffle([...Array(n).keys()].flatMap(c => Array(CAP).fill(c)));
    tubos = [...Array(n)].map((_, i) => u.slice(i * CAP, i * CAP + CAP)).concat([[], []]);
  } while (tubos.some(t => t.length === CAP && t.every(c => c === t[0])));
  g.t0 = tubos.map(t => [...t]); g.tubos = tubos; g.hist = []; g.sel = -1; g.moves = 0;
  render(g);
}
const resuelto = g => g.tubos.every(t => !t.length || (t.length === CAP && t.every(c => c === t[0])));
function verter(g, a, b) {
  const A = g.tubos[a], B = g.tubos[b];
  if (!A.length || B.length >= CAP || (B.length && B[B.length - 1] !== A[A.length - 1])) return false;
  g.hist.push(g.tubos.map(t => [...t]));
  const c = A[A.length - 1];
  while (A.length && A[A.length - 1] === c && B.length < CAP) B.push(A.pop());
  return true;
}
function click(g, i) {
  if (!g.playing) return;
  if (g.sel < 0) { if (g.tubos[i].length) { g.sel = i; g.sfx('click'); } }
  else if (g.sel === i) g.sel = -1;
  else {
    if (verter(g, g.sel, i)) { g.moves++; g.tone(500 + g.tubos[i].length * 80, 0.12, 'sine', 0.06); }
    else g.sfx('bad');
    g.sel = -1;
  }
  render(g);
  if (resuelto(g)) {
    g.add(Math.max(20, 100 - g.moves * 2)); g.sfx('win'); g.lvl++;
    if (g.lvl > 8) return g.win('Ordenaste los 8 niveles');
    setTimeout(() => g.playing && nivel(g), 600);
  }
}
function render(g) {
  g.el.innerHTML = `<p class="ui-msg">Nivel ${g.lvl}/8 · Movimientos ${g.moves}</p><div class="tc"></div>
    <div class="ui-row"><button class="ui-btn" data-a="u">Deshacer</button><button class="ui-btn" data-a="r">Reiniciar nivel</button></div>`;
  const box = g.el.querySelector('.tc');
  g.tubos.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'tc-t' + (g.sel === i ? ' sel' : '') + (t.length === CAP && t.every(c => c === t[0]) ? ' full' : '');
    d.dataset.i = i;
    t.forEach(c => { const s = document.createElement('div'); s.style.background = COLS[c]; d.appendChild(s); });
    d.onclick = () => click(g, i); box.appendChild(d);
  });
  g.el.querySelector('[data-a=u]').onclick = () => { if (g.hist.length) { g.tubos = g.hist.pop(); g.moves++; g.sel = -1; render(g); } };
  g.el.querySelector('[data-a=r]').onclick = () => { g.tubos = g.t0.map(t => [...t]); g.hist = []; g.sel = -1; render(g); };
}

Kit.game({
  dom: true, w: 620,
  controls: 'Clic en un tubo y después en otro para trasvasar. Solo se puede sobre el mismo color o un tubo vacío.',
  init(g) { g.lvl = 1; nivel(g); },
  update(g) { g.hud(`Nivel ${g.lvl}/8`); },
});
