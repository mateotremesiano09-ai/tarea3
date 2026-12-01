// Cálculo Rápido (DOM): reloj de 30 s; acierto +3 s, error −5 s. La dificultad sube con la racha.
function pregunta(g) {
  const n = g.score, op = g.pick(n < 5 ? ['+', '-'] : n < 12 ? ['+', '-', '×'] : ['+', '-', '×', '÷', '²']);
  const lim = 10 + n * 3;
  let a = g.ri(2, lim), b = g.ri(2, lim), r, txt;
  if (op === '+') { r = a + b; txt = `${a} + ${b}`; }
  if (op === '-') { if (b > a) [a, b] = [b, a]; r = a - b; txt = `${a} − ${b}`; }
  if (op === '×') { a = g.ri(2, 6 + n / 2 | 0); b = g.ri(2, 12); r = a * b; txt = `${a} × ${b}`; }
  if (op === '÷') { b = g.ri(2, 12); r = g.ri(2, 12); a = b * r; txt = `${a} ÷ ${b}`; }
  if (op === '²') { a = g.ri(2, 15); r = a * a; txt = `${a}²`; }
  const ops = new Set([r]);
  while (ops.size < 4) ops.add(Math.max(0, r + g.pick([-1, 1]) * g.ri(1, Math.max(3, Math.ceil(r * 0.15)))));
  g.q = { txt, r, ops: g.shuffle([...ops]) };
  g.el.innerHTML = `<div class="ui-big" style="font-size:44px;margin:20px 0">${txt} = ?</div>
    <div class="ui-row">${g.q.ops.map((o, i) => `<button class="ui-btn" style="min-width:110px;font-size:22px" data-i="${i}">${o} <small style="opacity:.5">(${i + 1})</small></button>`).join('')}</div>
    <p class="ui-msg">${g.msg || ''}</p><div style="height:10px;background:#26304d;border-radius:5px;overflow:hidden"><div id="qm-t" style="height:100%;background:#5ee07a"></div></div>`;
  g.el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => responder(g, +b.dataset.i)));
}
function responder(g, i) {
  if (!g.playing) return;
  if (g.q.ops[i] === g.q.r) { g.add(1); g.time = Math.min(45, g.time + 3); g.msg = '¡Bien! +3 s'; g.sfx('coin'); }
  else { g.time -= 5; g.msg = `No: ${g.q.txt} = ${g.q.r} (−5 s)`; g.sfx('bad'); }
  pregunta(g);
}

Kit.game({
  dom: true, w: 560,
  controls: 'Clic en la respuesta o teclas 1-4',
  scoreLabel: 'Aciertos',
  init(g) { g.time = 30; g.msg = ''; pregunta(g); },
  update(g, dt) {
    for (let i = 0; i < 4; i++) if (g.hit(String(i + 1))) responder(g, i);
    g.time -= dt;
    const bar = document.getElementById('qm-t');
    if (bar) { bar.style.width = Math.max(0, g.time / 45 * 100) + '%'; bar.style.background = g.time < 8 ? '#ff5d5d' : '#5ee07a'; }
    if (g.time <= 0) return g.over(`${g.score} cuentas bien hechas`);
    g.hud(`Tiempo ${Math.ceil(g.time)} s`);
  },
});
