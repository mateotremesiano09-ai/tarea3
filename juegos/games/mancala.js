// Mancala (reglas Kalah, DOM): 0-5 tus hoyos, 6 tu depósito, 7-12 hoyos CPU, 13 depósito CPU.
// CPU con minimax de profundidad 5 (los turnos extra se encadenan).
const css = document.createElement('style');
css.textContent = `
.mc{display:grid;grid-template-columns:80px repeat(6,1fr) 80px;grid-template-rows:1fr 1fr;gap:8px;background:#6b4423;border-radius:40px;padding:14px;max-width:640px;margin:10px auto}
.mc-s{grid-row:1/3;border-radius:36px;background:#4a2e15;display:flex;align-items:center;justify-content:center;font:800 28px system-ui;color:#ffe2b0}
.mc-h{aspect-ratio:1;border-radius:50%;background:#4a2e15;border:0;font:800 22px system-ui;color:#ffe2b0;display:flex;align-items:center;justify-content:center}
.mc-h.mio{cursor:pointer}.mc-h.mio:not(:disabled):hover{box-shadow:0 0 0 3px #ffd23d}.mc-h:disabled{opacity:.75;cursor:default}
.mc-h.ult{box-shadow:0 0 0 3px #7fd4ff}`;
document.head.appendChild(css);

function sembrar(b, i, quien) { // devuelve [tablero, turnoExtra, último]
  b = [...b]; let s = b[i]; b[i] = 0; let j = i;
  const ajeno = quien === 0 ? 13 : 6;
  while (s) { j = (j + 1) % 14; if (j === ajeno) continue; b[j]++; s--; }
  const mio = quien === 0 ? [0, 5] : [7, 12], dep = quien === 0 ? 6 : 13;
  if (j >= mio[0] && j <= mio[1] && b[j] === 1 && b[12 - j] > 0) { b[dep] += b[12 - j] + 1; b[12 - j] = 0; b[j] = 0; }
  if (b.slice(0, 6).every(v => !v) || b.slice(7, 13).every(v => !v)) {
    for (let k = 0; k < 6; k++) { b[6] += b[k]; b[k] = 0; b[13] += b[k + 7]; b[k + 7] = 0; }
  }
  return [b, j === dep, j];
}
const terminado = b => b.slice(0, 6).every(v => !v) && b.slice(7, 13).every(v => !v);
function mm(b, d, quien) {
  if (!d || terminado(b)) return [b[13] - b[6], -1];
  const op = (quien === 1 ? [12, 11, 10, 9, 8, 7] : [0, 1, 2, 3, 4, 5]).filter(i => b[i]);
  let best = [quien === 1 ? -Infinity : Infinity, op[0]];
  for (const i of op) {
    const [nb, extra] = sembrar(b, i, quien);
    const [v] = mm(nb, d - 1, extra ? quien : 1 - quien);
    if (quien === 1 ? v > best[0] : v < best[0]) best = [v, i];
  }
  return best;
}

function render(g) {
  const b = g.b, mi = g.turn === 0 && g.playing;
  g.el.innerHTML = `<p class="ui-msg">${g.msgTxt}</p><div class="mc">
    <div class="mc-s" style="grid-column:1">${b[13]}</div>
    ${[12, 11, 10, 9, 8, 7].map((i, c) => `<button class="mc-h ${g.ult === i ? 'ult' : ''}" disabled style="grid-column:${c + 2};grid-row:1">${b[i]}</button>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map((i, c) => `<button class="mc-h mio ${g.ult === i ? 'ult' : ''}" data-i="${i}" ${mi && b[i] ? '' : 'disabled'} style="grid-column:${c + 2};grid-row:2">${b[i]}</button>`).join('')}
    <div class="mc-s" style="grid-column:8">${b[6]}</div></div>`;
  g.el.querySelectorAll('.mio').forEach(e => (e.onclick = () => mover(g, +e.dataset.i, 0)));
}
function mover(g, i, quien) {
  if (!g.playing || g.turn !== quien || !g.b[i]) return;
  const [nb, extra, ult] = sembrar(g.b, i, quien);
  g.b = nb; g.ult = ult; g.tone(quien ? 300 : 500, 0.1, 'triangle', 0.06);
  if (terminado(g.b)) { render(g); g.score = g.b[6]; return g.b[6] > g.b[13] ? g.win(`${g.b[6]} a ${g.b[13]}`) : g.over(g.b[6] === g.b[13] ? 'Empate' : `${g.b[6]} a ${g.b[13]}`); }
  g.turn = extra ? quien : 1 - quien;
  g.msgTxt = g.turn === 0 ? (extra ? '¡Turno extra! Volvé a jugar' : 'Tu turno: elegí un hoyo de abajo') : 'Juega la CPU...';
  render(g);
  if (g.turn === 1) setTimeout(() => { if (g.playing) mover(g, mm(g.b, 5, 1)[1], 1); }, 700);
}

Kit.game({
  dom: true, w: 680,
  controls: 'Sembrás en sentido antihorario. Si la última semilla cae en tu depósito, repetís. Si cae en un hoyo tuyo vacío, capturás lo de enfrente.',
  scoreLabel: 'Semillas',
  init(g) { g.b = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]; g.turn = 0; g.ult = -1; g.msgTxt = 'Tu turno: elegí un hoyo de abajo'; render(g); },
  update(g) { g.score = g.b[6]; g.hud(`Vos ${g.b[6]} · CPU ${g.b[13]}`); for (let i = 0; i < 6; i++) if (g.hit(String(i + 1))) mover(g, i, 0); },
});
