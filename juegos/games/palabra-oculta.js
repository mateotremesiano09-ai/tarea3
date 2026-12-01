// Palabra Oculta (DOM): 6 intentos, colores con manejo correcto de letras repetidas y teclado que recuerda pistas.
const css = document.createElement('style');
css.textContent = `.po{display:grid;grid-template-rows:repeat(6,1fr);gap:6px;width:min(300px,80vw);margin:6px auto}
.po-r{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.po-r.mal{animation:po-s .3s}
.po-c{aspect-ratio:1;border:2px solid #26304d;border-radius:6px;display:flex;align-items:center;justify-content:center;font:800 26px system-ui;text-transform:uppercase}
.po-c.v{background:#3a9a5a;border-color:#3a9a5a}.po-c.a{background:#c9a227;border-color:#c9a227}.po-c.g{background:#3a3f55;border-color:#3a3f55}
.po-k{display:flex;flex-direction:column;gap:6px;align-items:center;margin-top:8px}.po-k div{display:flex;gap:4px}
.po-k button{min-width:34px;height:46px;padding:0 6px;text-transform:uppercase}
.po-k .v{background:#3a9a5a}.po-k .a{background:#c9a227}.po-k .g{background:#262a3a;color:#777}
@keyframes po-s{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`;
document.head.appendChild(css);

function colorear(sec, gu) {
  const r = Array(5).fill('g'), resto = [...sec];
  for (let i = 0; i < 5; i++) if (gu[i] === sec[i]) { r[i] = 'v'; resto[i] = null; }
  for (let i = 0; i < 5; i++) if (r[i] !== 'v') { const j = resto.indexOf(gu[i]); if (j >= 0) { r[i] = 'a'; resto[j] = null; } }
  return r;
}
function render(g, mal) {
  const filas = [...g.hist.map(h => h), ...(g.hist.length < 6 ? [{ w: g.cur.padEnd(5), c: null }] : [])];
  while (filas.length < 6) filas.push({ w: '     ', c: null });
  const est = {}; for (const h of g.hist) [...h.w].forEach((l, i) => { const c = h.c[i]; if (est[l] !== 'v') est[l] = c === 'v' ? 'v' : est[l] === 'a' ? 'a' : c; });
  g.el.innerHTML = `<p class="ui-msg">${g.msg}</p><div class="po">${filas.map((f, i) => `<div class="po-r ${mal && i === g.hist.length ? 'mal' : ''}">${[...f.w].map((l, j) => `<div class="po-c ${f.c ? f.c[j] : ''}">${l.trim()}</div>`).join('')}</div>`).join('')}</div>
    <div class="po-k">${['qwertyuiop', 'asdfghjklñ', '<zxcvbnm>'].map(r => `<div>${[...r].map(l => `<button class="ui-btn ${est[l] || ''}" data-k="${l}">${l === '<' ? 'Borrar' : l === '>' ? 'Enter' : l}</button>`).join('')}</div>`).join('')}</div>`;
  g.el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => tecla(g, b.dataset.k === '<' ? 'Backspace' : b.dataset.k === '>' ? 'Enter' : b.dataset.k)));
}
function tecla(g, k) {
  if (!g.playing) return;
  if (k === 'Backspace') { g.cur = g.cur.slice(0, -1); return render(g); }
  if (k === 'Enter') {
    if (g.cur.length < 5) { g.msg = 'Faltan letras'; g.sfx('bad'); return render(g, true); }
    const c = colorear(g.sec, g.cur); g.hist.push({ w: g.cur, c }); g.cur = '';
    if (c.every(x => x === 'v')) { g.score = (7 - g.hist.length) * 100; g.msg = '¡Correcto!'; render(g); return g.win(`La adivinaste en ${g.hist.length} intentos`); }
    g.sfx(c.some(x => x !== 'g') ? 'coin' : 'click');
    if (g.hist.length >= 6) { render(g); return g.over(`La palabra era "${g.sec.toUpperCase()}"`); }
    g.msg = `Intento ${g.hist.length + 1} de 6`; return render(g);
  }
  if (/^[a-zñ]$/.test(k) && g.cur.length < 5) { g.cur += k === 'ñ' ? 'n' : k; g.sfx('click'); render(g); }
}

Kit.game({
  dom: true, w: 560,
  controls: 'Escribí una palabra de 5 letras y Enter. Verde: lugar correcto · Amarillo: está en otro lugar · Gris: no está.',
  init(g) { g.sec = g.pick(CINCO); g.hist = []; g.cur = ''; g.msg = 'Intento 1 de 6'; render(g); },
  update(g) { for (const k of g.pressed) tecla(g, k); },
});
