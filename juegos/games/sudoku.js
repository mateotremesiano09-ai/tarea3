// Sudoku (DOM): genera una solución por backtracking aleatorio y quita números mientras la solución siga siendo única.
const css = document.createElement('style');
css.textContent = `
.sdk{display:grid;grid-template-columns:repeat(9,1fr);width:min(450px,92vw);margin:8px auto;border:3px solid #8b95b8;border-radius:6px;overflow:hidden}
.sdk div{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font:700 22px system-ui;background:#0d1224;border:1px solid #26304d;cursor:pointer;color:#7fb0ff;user-select:none}
.sdk div.fijo{color:#e6ebff}.sdk div.sel{background:#2b3a6e}.sdk div.hl{background:#18203d}.sdk div.mal{color:#ff5d5d}.sdk div.igual{background:#253463}
.sdk div:nth-child(9n+3),.sdk div:nth-child(9n+6){border-right:2px solid #8b95b8}
.sdk div:nth-child(n+19):nth-child(-n+27),.sdk div:nth-child(n+46):nth-child(-n+54){border-bottom:2px solid #8b95b8}
.sdk-n{display:grid;grid-template-columns:repeat(11,1fr);gap:6px;width:min(450px,92vw);margin:8px auto}`;
document.head.appendChild(css);

const puede = (b, i, v) => {
  const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3;
  for (let k = 0; k < 9; k++) if (b[r * 9 + k] === v || b[k * 9 + c] === v || b[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === v) return false;
  return true;
};
function resolver(b, limite, rnd) { // devuelve cantidad de soluciones (hasta "limite")
  const i = b.indexOf(0); if (i < 0) return 1;
  let n = 0; const vals = [1, 2, 3, 4, 5, 6, 7, 8, 9]; if (rnd) Kit.U.shuffle(vals);
  for (const v of vals) if (puede(b, i, v)) { b[i] = v; n += resolver(b, limite - n, rnd); if (n >= limite) { if (rnd) return n; b[i] = 0; return n; } b[i] = 0; }
  return n;
}
function generar(g, huecos) {
  const sol = Array(81).fill(0); resolver(sol, 1, true);
  const p = [...sol]; let quitados = 0;
  for (const i of g.shuffle([...Array(81).keys()])) {
    if (quitados >= huecos) break;
    const v = p[i]; p[i] = 0;
    if (resolver([...p], 2, false) !== 1) p[i] = v; else quitados++;
  }
  return { sol, p };
}
function elegir(g, huecos, nombre) {
  const { sol, p } = generar(g, huecos);
  g.sol = sol; g.b = [...p]; g.fijo = p.map(Boolean); g.sel = -1; g.err = 0; g.nombre = nombre; g.huecos = huecos;
  g.el.innerHTML = `<div class="sdk"></div><div class="sdk-n"></div><p class="ui-msg">Elegí una casilla y un número. Teclado: 1-9, 0 o Borrar.</p>`;
  const grid = g.el.querySelector('.sdk');
  g.cells = g.b.map((v, i) => { const d = document.createElement('div'); d.onclick = () => { g.sel = i; pintar(g); }; grid.appendChild(d); return d; });
  const nums = g.el.querySelector('.sdk-n');
  for (let n = 1; n <= 10; n++) { const b = document.createElement('button'); b.className = 'ui-btn'; b.textContent = n === 10 ? 'Borrar' : n; if (n === 10) b.style.gridColumn = 'span 2'; b.onclick = () => poner(g, n === 10 ? 0 : n); nums.appendChild(b); }
  g.t = 0; pintar(g);
}
function poner(g, v) {
  const i = g.sel; if (i < 0 || g.fijo[i] || !g.playing) return;
  g.b[i] = v;
  if (v && v !== g.sol[i]) { g.err++; g.sfx('bad'); if (g.err >= 3) { pintar(g); return g.over('Tres errores'); } }
  else if (v) g.sfx('click');
  pintar(g);
  if (g.b.every((x, k) => x === g.sol[k])) { g.score = Math.max(10, g.huecos * 20 - Math.floor(g.t)); g.win(`Sudoku ${g.nombre} en ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`); }
}
function pintar(g) {
  const s = g.sel, sr = Math.floor(s / 9), sc = s % 9;
  g.cells.forEach((d, i) => {
    const r = Math.floor(i / 9), c = i % 9;
    d.textContent = g.b[i] || '';
    d.className = (g.fijo[i] ? 'fijo ' : '') + (i === s ? 'sel ' : s >= 0 && (r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3))) ? 'hl ' : '') +
      (s >= 0 && g.b[s] && g.b[i] === g.b[s] && i !== s ? 'igual ' : '') + (g.b[i] && g.b[i] !== g.sol[i] ? 'mal' : '');
  });
}

Kit.game({
  dom: true, w: 500,
  controls: 'Clic en casilla + número. Flechas para moverte. 3 errores y perdés.',
  init(g) {
    g.cells = null;
    g.el.innerHTML = `<p class="ui-big">Elegí la dificultad</p><div class="ui-row"></div>`;
    [['Fácil', 38], ['Medio', 48], ['Difícil', 54]].forEach(([n, h]) => {
      const b = document.createElement('button'); b.className = 'ui-btn pri'; b.textContent = n;
      b.onclick = () => { g.el.innerHTML = '<p class="ui-msg">Generando...</p>'; setTimeout(() => elegir(g, h, n.toLowerCase()), 30); };
      g.el.querySelector('.ui-row').appendChild(b);
    });
  },
  update(g) {
    if (!g.cells) { g.t = 0; return; }
    for (let n = 0; n <= 9; n++) if (g.hit(String(n))) poner(g, n);
    if (g.hit('Backspace', 'Delete')) poner(g, 0);
    const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 };
    for (const k in mv) if (g.hit(k)) { g.sel = g.clamp((g.sel < 0 ? 40 : g.sel) + mv[k], 0, 80); pintar(g); }
    g.hud(`${g.nombre} · Errores ${g.err}/3 · ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`);
  },
});
