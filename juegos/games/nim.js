// Nim (versión "el que saca el último pierde", DOM). La CPU calcula posiciones ganadoras con memoización
// y juega perfecto: para ganarle no podés cometer ni un error.
const css = document.createElement('style');
css.textContent = `
.nim{display:flex;flex-direction:column;gap:12px;align-items:center;margin:14px 0}
.nim-f{display:flex;gap:10px;padding:6px 12px;border-radius:10px}
.nim-f.sel{background:#1d2540}
.nim-m{width:12px;height:70px;border-radius:6px;background:linear-gradient(#ff5d3d 0 16px,#e8d3a8 16px);cursor:pointer;transition:transform .1s,opacity .2s}
.nim-m:hover,.nim-m.on{transform:translateY(-8px)}
.nim-m.on{filter:brightness(1.3)}`;
document.head.appendChild(css);

const memo = new Map();
function gana(filas) { // ¿gana quien mueve? (misère: sacar el último pierde)
  const k = [...filas].sort().join(','); if (memo.has(k)) return memo.get(k);
  if (filas.every(v => !v)) return memo.set(k, true), true; // el rival sacó el último: gano yo
  let r = false;
  outer: for (let i = 0; i < filas.length; i++) for (let n = 1; n <= filas[i]; n++) { const f = [...filas]; f[i] -= n; if (!gana(f)) { r = true; break outer; } }
  memo.set(k, r); return r;
}
function jugadaCPU(g) {
  const op = [];
  for (let i = 0; i < g.f.length; i++) for (let n = 1; n <= g.f[i]; n++) { const f = [...g.f]; f[i] -= n; if (!gana(f)) return [i, n]; op.push([i, n]); }
  return g.pick(op.filter(([i, n]) => n === 1)) || op[0]; // posición perdida: saca de a uno y espera tu error
}

function render(g) {
  g.el.innerHTML = `<p class="ui-msg">${g.msg}</p><div class="nim">${g.f.map((n, i) => `<div class="nim-f ${g.sel === i ? 'sel' : ''}">${[...Array(n)].map((_, j) => `<div class="nim-m ${g.sel === i && j >= n - g.cant ? 'on' : ''}" data-r="${i}" data-j="${j}"></div>`).join('') || '<small style="color:#666">vacía</small>'}</div>`).join('')}</div>
    <div class="ui-row"><button class="ui-btn pri" ${g.sel < 0 || g.turno ? 'disabled' : ''}>Sacar ${g.cant || ''}</button></div>`;
  g.el.querySelectorAll('.nim-m').forEach(m => (m.onclick = () => { if (g.turno || !g.playing) return; const r = +m.dataset.r; g.sel = r; g.cant = g.f[r] - +m.dataset.j; g.sfx('click'); render(g); }));
  g.el.querySelector('.ui-btn').onclick = () => sacar(g, g.sel, g.cant, 0);
}
function sacar(g, i, n, quien) {
  if (!g.playing || i < 0 || !n) return;
  g.f[i] -= n; g.sel = -1; g.cant = 0; g.tone(quien ? 300 : 500, 0.08, 'triangle', 0.05);
  if (g.f.every(v => !v)) {
    render(g);
    if (quien === 0) return g.over(`Sacaste el último fósforo. Ganaste ${g.score} rondas.`);
    g.add(1); g.sfx('win'); g.msg = '¡La CPU sacó el último! Ganaste la ronda.';
    render(g); return setTimeout(() => g.playing && ronda(g), 1400);
  }
  g.turno = 1 - quien;
  g.msg = g.turno ? 'La CPU piensa...' : `La CPU sacó ${n} de la fila ${i + 1}. Tu turno.`;
  render(g);
  if (g.turno) setTimeout(() => { if (g.playing) { const [a, b] = jugadaCPU(g); sacar(g, a, b, 1); } }, 800);
}
function ronda(g) {
  g.f = g.score === 0 ? [1, 3, 5, 7] : [...Array(g.ri(3, 5))].map(() => g.ri(1, 7));
  g.sel = -1; g.cant = 0;
  // la CPU empieza; si la posición ya es perdida para quien mueve, el que arranca es el jugador
  g.turno = gana(g.f) ? 0 : 1;
  g.msg = g.turno ? 'Empieza la CPU...' : 'Empezás vos';
  render(g);
  if (g.turno) setTimeout(() => { if (g.playing) { const [a, b] = jugadaCPU(g); sacar(g, a, b, 1); } }, 900);
}

Kit.game({
  dom: true, w: 480,
  controls: 'Tocá un fósforo: se marcan ese y los de su derecha. Después "Sacar". Quien saca el último, pierde.',
  scoreLabel: 'Rondas',
  init(g) { ronda(g); },
  update(g) { g.hud(g.turno ? 'Turno CPU' : 'Tu turno'); },
});
