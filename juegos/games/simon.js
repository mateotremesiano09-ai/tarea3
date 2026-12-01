// Simón (DOM): secuencia que crece, se acelera cada 5 rondas. Cada color tiene su nota.
const NOTAS = [329.6, 261.6, 220, 164.8];
const COLS = [['#2ecc71', '#7dffb0'], ['#e74c3c', '#ff9c8f'], ['#f1c40f', '#fff08a'], ['#3498db', '#9fd4ff']];
const css = document.createElement('style');
css.textContent = `
.sim{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(340px,90vw);aspect-ratio:1;margin:10px auto;border-radius:50%;overflow:hidden;padding:12px;background:#0d1224}
.sim button{border:0;cursor:pointer;transition:filter .1s,transform .1s;filter:brightness(.55)}
.sim button.on{filter:brightness(1.2);transform:scale(.97)}
.sim button:nth-child(1){border-top-left-radius:100%}.sim button:nth-child(2){border-top-right-radius:100%}
.sim button:nth-child(3){border-bottom-left-radius:100%}.sim button:nth-child(4){border-bottom-right-radius:100%}`;
document.head.appendChild(css);

function luz(g, i, ms) {
  const b = g.pads[i]; b.classList.add('on'); g.tone(NOTAS[i], ms / 1000, 'triangle', 0.08);
  setTimeout(() => b.classList.remove('on'), ms);
}
function ronda(g) {
  g.seq.push(g.ri(0, 3)); g.pos = 0; g.turno = false;
  g.msg.textContent = 'Mirá la secuencia...';
  const ms = Math.max(180, 480 - Math.floor(g.seq.length / 5) * 80);
  g.seq.forEach((v, k) => setTimeout(() => { if (g.playing) luz(g, v, ms * 0.8); }, 600 + k * ms));
  setTimeout(() => { if (g.playing) { g.turno = true; g.msg.textContent = 'Tu turno'; } }, 600 + g.seq.length * ms);
}
function tocar(g, i) {
  if (!g.turno || !g.playing) return;
  luz(g, i, 220);
  if (i !== g.seq[g.pos]) { g.turno = false; g.sfx('bad'); return g.over(`Llegaste a una secuencia de ${g.seq.length}`); }
  if (++g.pos === g.seq.length) { g.score = g.seq.length; g.turno = false; g.msg.textContent = '¡Bien!'; setTimeout(() => g.playing && ronda(g), 700); }
}

Kit.game({
  dom: true, w: 440,
  controls: 'Clic en los colores, o teclas 1 2 3 4 (también Q W A S)',
  scoreLabel: 'Ronda',
  init(g) {
    g.el.innerHTML = `<p class="ui-msg"></p><div class="sim"></div>`;
    g.msg = g.el.querySelector('.ui-msg');
    g.pads = COLS.map(([c], i) => { const b = document.createElement('button'); b.style.background = c; b.onclick = () => tocar(g, i); g.el.querySelector('.sim').appendChild(b); return b; });
    g.seq = []; ronda(g);
  },
  update(g) {
    [['1', 'q'], ['2', 'w'], ['3', 'a'], ['4', 's']].forEach((ks, i) => { if (g.hit(...ks)) tocar(g, i); });
  },
});
