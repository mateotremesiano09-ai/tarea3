// Ta-Te-Ti (DOM): minimax completo; en Fácil/Normal la CPU a veces juega al azar.
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const css = document.createElement('style');
css.textContent = `
.tt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(330px,85vw);margin:10px auto}
.tt button{aspect-ratio:1;border-radius:14px;border:1px solid #26304d;background:#0d1224;font:800 64px system-ui;cursor:pointer;color:#fff}
.tt button.x{color:#5b8cff}.tt button.o{color:#ff5d7a}.tt button.win{background:#1f3a2e}`;
document.head.appendChild(css);

const ganador = b => { for (const l of LINEAS) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { p: b[l[0]], l }; return b.every(Boolean) ? { p: 'empate' } : null; };
function minimax(b, turno) { // devuelve [puntaje, jugada] desde el punto de vista de O (CPU)
  const w = ganador(b);
  if (w) return [w.p === 'O' ? 10 : w.p === 'X' ? -10 : 0, -1];
  let best = [turno === 'O' ? -99 : 99, -1];
  for (let i = 0; i < 9; i++) if (!b[i]) {
    b[i] = turno; const [s] = minimax(b, turno === 'O' ? 'X' : 'O'); b[i] = null;
    const v = s - Math.sign(s) * 0.1; // preferir ganar rápido / perder lento
    if (turno === 'O' ? v > best[0] : v < best[0]) best = [v, i];
  }
  return best;
}

function partida(g) {
  g.b = Array(9).fill(null); g.fin = false;
  g.el.innerHTML = `<p class="ui-msg"></p><div class="tt"></div><div class="ui-row"></div>`;
  g.msg = g.el.querySelector('.ui-msg');
  g.btns = g.b.map((_, i) => { const b = document.createElement('button'); b.onclick = () => jugar(g, i); g.el.querySelector('.tt').appendChild(b); return b; });
  g.empiezaCPU = !g.empiezaCPU;
  pintar(g);
  if (g.empiezaCPU) setTimeout(() => cpu(g), 400); else g.msg.textContent = 'Tu turno (X)';
}
function pintar(g) { g.btns.forEach((b, i) => { b.textContent = g.b[i] || ''; b.className = (g.b[i] || '').toLowerCase(); }); }
function jugar(g, i) {
  if (!g.playing || g.fin || g.b[i] || g.pensando) return;
  g.b[i] = 'X'; g.sfx('click'); pintar(g);
  if (!revisar(g)) { g.pensando = true; g.msg.textContent = 'Pensando...'; setTimeout(() => cpu(g), 350); }
}
function cpu(g) {
  if (!g.playing) return;
  const libres = g.b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
  const i = Math.random() < g.azar ? g.pick(libres) : minimax(g.b, 'O')[1];
  g.b[i] = 'O'; g.pensando = false; g.tone(300, 0.08, 'triangle', 0.05); pintar(g);
  if (!revisar(g)) g.msg.textContent = 'Tu turno (X)';
}
function revisar(g) {
  const w = ganador(g.b); if (!w) return false;
  g.fin = true;
  if (w.l) w.l.forEach(i => g.btns[i].classList.add('win'));
  if (w.p === 'O') { g.sfx('lose'); return setTimeout(() => g.over(`Ganaste ${g.v} y empataste ${g.e}`), 600), true; }
  if (w.p === 'X') { g.v++; g.add(3); g.sfx('win'); g.msg.textContent = '¡Ganaste esta!'; }
  else { g.e++; g.add(1); g.sfx('coin'); g.msg.textContent = 'Empate'; }
  const b = document.createElement('button'); b.className = 'ui-btn pri'; b.textContent = 'Siguiente partida'; b.onclick = () => partida(g);
  g.el.querySelector('.ui-row').appendChild(b);
  return true;
}

Kit.game({
  dom: true, w: 420,
  controls: 'Ganar suma 3, empatar suma 1. Si perdés, se termina la serie. Las partidas alternan quién empieza.',
  init(g) {
    g.v = 0; g.e = 0; g.empiezaCPU = true;
    g.el.innerHTML = '<p class="ui-big">Dificultad</p><div class="ui-row"></div>';
    [['Fácil', 0.6], ['Normal', 0.25], ['Imposible', 0]].forEach(([n, a]) => {
      const b = document.createElement('button'); b.className = 'ui-btn pri'; b.textContent = n;
      b.onclick = () => { g.azar = a; g.nivel = n; partida(g); };
      g.el.querySelector('.ui-row').appendChild(b);
    });
  },
  update(g) { if (g.nivel) g.hud(`${g.nivel} · Ganadas ${g.v} · Empates ${g.e}`); },
});
