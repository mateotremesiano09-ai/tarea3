// Código Secreto (DOM): 4 posiciones, 6 colores, se pueden repetir. Pistas: negro = color y lugar, blanco = solo color.
const COLS = ['#ff4d6d', '#4dabff', '#ffd23d', '#5ee07a', '#b46bff', '#ff9a3c'], TRIES = 10, LEN = 4;
const css = document.createElement('style');
css.textContent = `
.cs-b{display:flex;flex-direction:column;gap:6px;align-items:center;margin:8px 0}
.cs-r{display:flex;gap:10px;align-items:center;padding:6px 10px;border-radius:10px;background:#0d1224;border:1px solid #26304d}
.cs-r.act{border-color:#5b8cff}
.cs-s{width:30px;height:30px;border-radius:50%;background:#1d2540;border:2px solid #0006}
.cs-f{display:grid;grid-template-columns:repeat(2,10px);gap:3px;margin-left:8px}
.cs-f i{width:10px;height:10px;border-radius:50%;background:#26304d}
.cs-p{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}
.cs-p button{width:42px;height:42px;border-radius:50%;border:2px solid #0006;cursor:pointer}`;
document.head.appendChild(css);

function evaluar(sec, gu) {
  let neg = 0; const a = [], b = [];
  for (let i = 0; i < LEN; i++) { if (sec[i] === gu[i]) neg++; else { a.push(sec[i]); b.push(gu[i]); } }
  let bla = 0; for (const c of b) { const j = a.indexOf(c); if (j >= 0) { bla++; a.splice(j, 1); } }
  return [neg, bla];
}
function render(g) {
  const filas = g.hist.map(h => ({ ...h, act: false }));
  if (g.playing && filas.length < TRIES) filas.push({ gu: g.cur, fb: null, act: true });
  g.el.innerHTML = `<div class="cs-b">${filas.map(f => `<div class="cs-r ${f.act ? 'act' : ''}">${[...Array(LEN)].map((_, i) => `<div class="cs-s" style="${f.gu[i] != null ? 'background:' + COLS[f.gu[i]] : ''}"></div>`).join('')}
    <div class="cs-f">${f.fb ? [...Array(f.fb[0]).fill('#111'), ...Array(f.fb[1]).fill('#fff')].concat(Array(LEN).fill('')).slice(0, LEN).map(c => `<i style="${c ? 'background:' + c : ''}"></i>`).join('') : '<i></i><i></i><i></i><i></i>'}</div></div>`).join('')}</div>
    <div class="cs-p">${COLS.map((c, i) => `<button data-c="${i}" style="background:${c}" title="Tecla ${i + 1}"></button>`).join('')}</div>
    <div class="ui-row"><button class="ui-btn" data-a="b">Borrar</button><button class="ui-btn pri" data-a="ok">Probar</button></div>
    <p class="ui-msg">Intento ${g.hist.length + 1} de ${TRIES}</p>`;
  g.el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => poner(g, +b.dataset.c)));
  g.el.querySelector('[data-a=b]').onclick = () => { g.cur.pop(); render(g); };
  g.el.querySelector('[data-a=ok]').onclick = () => probar(g);
}
function poner(g, c) { if (g.cur.length < LEN) { g.cur.push(c); g.tone(300 + c * 60, 0.06, 'triangle', 0.05); render(g); } }
function probar(g) {
  if (g.cur.length < LEN || !g.playing) return g.sfx('bad');
  const fb = evaluar(g.sec, g.cur);
  g.hist.push({ gu: g.cur, fb }); g.cur = [];
  if (fb[0] === LEN) { g.score = (TRIES - g.hist.length + 1) * 100; render(g); return g.win(`Lo descifraste en ${g.hist.length} intentos`); }
  g.sfx(fb[0] + fb[1] ? 'coin' : 'click');
  if (g.hist.length >= TRIES) { render(g); return g.over('El código era: ' + g.sec.map(c => `<span style="color:${COLS[c]}">●</span>`).join(' ')); }
  render(g);
}

Kit.game({
  dom: true, w: 440,
  controls: 'Colores con clic o teclas 1-6 · Borrar con Retroceso · Enter para probar',
  init(g) { g.sec = [...Array(LEN)].map(() => g.ri(0, COLS.length - 1)); g.hist = []; g.cur = []; render(g); },
  update(g) {
    for (let i = 0; i < 6; i++) if (g.hit(String(i + 1))) poner(g, i);
    if (g.hit('Backspace')) { g.cur.pop(); render(g); }
    if (g.hit('Enter')) probar(g);
  },
});
