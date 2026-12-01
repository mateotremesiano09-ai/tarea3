// Piedra, Papel o Tijera (DOM): la IA guarda una cadena de Markov de orden 2 de tus jugadas
// y juega lo que le gana a tu jugada más probable. Primero a 10.
const OP = ['Piedra', 'Papel', 'Tijera'], LE_GANA = [1, 2, 0]; // LE_GANA[x] = lo que vence a x
const css = document.createElement('style');
css.textContent = `
.pp{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:10px 0}
.pp button{width:120px;height:120px;border-radius:18px;border:1px solid #26304d;background:#0d1224;color:#e6ebff;cursor:pointer;font:700 16px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
.pp button:hover{border-color:#5b8cff}
.pp svg{width:54px;height:54px}
.pp-res{display:flex;justify-content:center;gap:30px;align-items:center;font:800 22px system-ui;margin:12px 0}`;
document.head.appendChild(css);
const ICON = [
  '<svg viewBox="0 0 50 50"><circle cx="25" cy="27" r="17" fill="#9aa3b5"/><circle cx="19" cy="22" r="4" fill="#c5cbd8"/></svg>',
  '<svg viewBox="0 0 50 50"><rect x="10" y="6" width="30" height="38" rx="3" fill="#f4f1ea"/><path d="M15 16h20M15 23h20M15 30h14" stroke="#9aa3b5" stroke-width="2"/></svg>',
  '<svg viewBox="0 0 50 50"><circle cx="15" cy="36" r="7" fill="none" stroke="#ff5d7a" stroke-width="4"/><circle cx="35" cy="36" r="7" fill="none" stroke="#ff5d7a" stroke-width="4"/><path d="M19 30L36 6M31 30L14 6" stroke="#c5cbd8" stroke-width="4" stroke-linecap="round"/></svg>',
];

function predecir(g) {
  const h = g.hist, k = h.slice(-2).join('');
  const t = g.markov[k];
  if (h.length < 2 || !t) return { jug: g.ri(0, 2), conf: 0 };
  const tot = t[0] + t[1] + t[2], max = Math.max(...t), prob = t.indexOf(max);
  return { jug: Math.random() < 0.12 ? g.ri(0, 2) : LE_GANA[prob], conf: Math.round(max / tot * 100) };
}
function jugar(g, yo) {
  if (!g.playing) return;
  const pred = predecir(g), cpu = pred.jug;
  if (g.hist.length >= 2) { const k = g.hist.slice(-2).join(''); (g.markov[k] = g.markov[k] || [0, 0, 0])[yo]++; }
  g.hist.push(yo);
  const r = yo === cpu ? 0 : LE_GANA[cpu] === yo ? 1 : -1;
  if (r > 0) { g.yo++; g.score = g.yo; g.sfx('coin'); } else if (r < 0) { g.ia++; g.sfx('bad'); } else g.sfx('click');
  g.ult = { yo, cpu, r, conf: pred.conf };
  render(g);
  if (g.yo >= 10) return g.win(`${g.yo} a ${g.ia}`);
  if (g.ia >= 10) return g.over(`${g.yo} a ${g.ia}. La IA te leyó.`);
}
function render(g) {
  const u = g.ult;
  g.el.innerHTML = `<p class="ui-big">${g.yo} — ${g.ia}</p>
    ${u ? `<div class="pp-res"><div>${ICON[u.yo]}<br>Vos</div><div style="color:${u.r > 0 ? '#4ad991' : u.r < 0 ? '#ff5d5d' : '#ccc'}">${u.r > 0 ? 'Ganás' : u.r < 0 ? 'Perdés' : 'Empate'}</div><div>${ICON[u.cpu]}<br>IA</div></div>
      <p class="ui-msg">${u.conf ? `La IA estaba ${u.conf}% segura de lo que ibas a jugar` : 'La IA todavía te está estudiando'}</p>` : '<p class="ui-msg">Elegí tu jugada</p>'}
    <div class="pp">${OP.map((o, i) => `<button data-i="${i}">${ICON[i]}${o} <small>(${i + 1})</small></button>`).join('')}</div>`;
  g.el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => jugar(g, +b.dataset.i)));
}

Kit.game({
  dom: true, w: 520,
  controls: 'Clic o teclas 1 2 3. Primero a 10 puntos. Tratá de no ser predecible.',
  init(g) { g.hist = []; g.markov = {}; g.yo = 0; g.ia = 0; g.ult = null; render(g); },
  update(g) { for (let i = 0; i < 3; i++) if (g.hit(String(i + 1))) jugar(g, i); },
});
