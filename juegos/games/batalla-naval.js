// Batalla Naval (DOM): ubicación aleatoria reubicable; la CPU busca en damero y, al acertar, sigue la línea del barco.
const N = 10, FLOTA = [5, 4, 3, 3, 2];
const css = document.createElement('style');
css.textContent = `
.bn{display:flex;gap:20px;flex-wrap:wrap;justify-content:center}
.bn h3{text-align:center;margin:4px 0;font-size:15px;color:#c5cdec}
.bn-g{display:grid;grid-template-columns:repeat(${N},26px);gap:2px}
.bn-g div{width:26px;height:26px;border-radius:4px;background:#163a5c}
.bn-g.ene div{cursor:crosshair}.bn-g.ene div:hover{background:#215080}
.bn-g .b{background:#6d7a94}.bn-g .a{background:#ff5d5d!important}.bn-g .h{background:#8a1f1f!important}.bn-g .f{background:#0a1a2a!important;position:relative}
.bn-g .f::after{content:'';position:absolute;inset:10px;border-radius:50%;background:#4a6a8a}`;
document.head.appendChild(css);

function ubicar(g) {
  const tab = Array(N * N).fill(0), barcos = [];
  for (const len of FLOTA) {
    for (;;) {
      const hor = Math.random() < 0.5, x = g.ri(0, hor ? N - len : N - 1), y = g.ri(0, hor ? N - 1 : N - len);
      const cel = [...Array(len)].map((_, k) => (y + (hor ? 0 : k)) * N + x + (hor ? k : 0));
      if (cel.some(c => tab[c])) continue;
      cel.forEach(c => (tab[c] = barcos.length + 1)); barcos.push({ cel, hits: 0 }); break;
    }
  }
  return { tab, barcos, tiros: Array(N * N).fill(false) };
}
const hundido = b => b.hits === b.cel.length;

function render(g) {
  const cel = (m, i, mio) => {
    const t = m.tiros[i], b = m.tab[i];
    let c = '';
    if (t && b) c = hundido(m.barcos[b - 1]) ? 'h' : 'a'; else if (t) c = 'f'; else if (b && mio) c = 'b';
    return `<div class="${c}" data-i="${i}"></div>`;
  };
  const quedan = m => m.barcos.filter(b => !hundido(b)).length;
  g.el.innerHTML = `<p class="ui-msg">${g.msg}</p><div class="bn">
    <div><h3>Flota enemiga (${quedan(g.cpu)} barcos)</h3><div class="bn-g ene">${g.cpu.tab.map((_, i) => cel(g.cpu, i, false)).join('')}</div></div>
    <div><h3>Tu flota (${quedan(g.yo)} barcos)</h3><div class="bn-g">${g.yo.tab.map((_, i) => cel(g.yo, i, true)).join('')}</div></div></div>
    ${g.fase === 'ubicar' ? '<div class="ui-row"><button class="ui-btn" data-a="r">Reubicar mi flota</button><button class="ui-btn pri" data-a="ok">¡A la batalla!</button></div>' : ''}`;
  if (g.fase === 'ubicar') {
    g.el.querySelector('[data-a=r]').onclick = () => { g.yo = ubicar(g); render(g); };
    g.el.querySelector('[data-a=ok]').onclick = () => { g.fase = 'jugar'; g.msg = 'Disparale a la grilla de la izquierda'; render(g); };
  } else g.el.querySelectorAll('.ene div').forEach(d => (d.onclick = () => disparar(g, +d.dataset.i)));
}
function tiro(g, m, i) { // devuelve 'agua' | 'tocado' | 'hundido'
  m.tiros[i] = true; const b = m.tab[i];
  if (!b) return 'agua';
  const bar = m.barcos[b - 1]; bar.hits++;
  return hundido(bar) ? 'hundido' : 'tocado';
}
function disparar(g, i) {
  if (!g.playing || g.fase !== 'jugar' || g.cpu.tiros[i] || g.ocupado) return;
  g.shots++;
  const r = tiro(g, g.cpu, i);
  g.sfx(r === 'agua' ? 'click' : r === 'hundido' ? 'boom' : 'hit');
  g.msg = r === 'agua' ? 'Agua.' : r === 'tocado' ? '¡Tocado! Seguí disparando.' : '¡Hundido!';
  if (g.cpu.barcos.every(hundido)) { g.score = Math.max(10, 130 - g.shots); render(g); return g.win(`Hundiste la flota en ${g.shots} disparos`); }
  render(g);
  if (r === 'agua') { g.ocupado = true; setTimeout(() => turnoCPU(g), 600); }
}
function turnoCPU(g) {
  if (!g.playing) return;
  const libre = i => i >= 0 && i < N * N && !g.yo.tiros[i];
  let i = -1;
  // modo caza: si hay tocados sin hundir, seguir su línea
  const tocados = g.yo.tab.map((b, k) => (g.yo.tiros[k] && b && !hundido(g.yo.barcos[b - 1]) ? k : -1)).filter(k => k >= 0);
  if (tocados.length) {
    const op = [];
    if (tocados.length > 1) {
      const hor = Math.floor(tocados[0] / N) === Math.floor(tocados[1] / N);
      const mn = Math.min(...tocados), mx = Math.max(...tocados), paso = hor ? 1 : N;
      for (const c of [mn - paso, mx + paso]) if (libre(c) && (!hor || Math.floor(c / N) === Math.floor(mn / N))) op.push(c);
    }
    if (!op.length) for (const t of tocados) for (const d of [1, -1, N, -N]) { const c = t + d; if (libre(c) && (Math.abs(d) === N || Math.floor(c / N) === Math.floor(t / N))) op.push(c); }
    if (op.length) i = g.pick(op);
  }
  if (i < 0) { const dam = g.yo.tiros.map((t, k) => (!t && (k % N + Math.floor(k / N)) % 2 === 0 ? k : -1)).filter(k => k >= 0); i = dam.length ? g.pick(dam) : g.yo.tiros.findIndex(t => !t); }
  const r = tiro(g, g.yo, i);
  g.sfx(r === 'agua' ? 'click' : 'hit');
  if (g.yo.barcos.every(hundido)) { render(g); g.score = 0; return g.over('La CPU hundió tu flota'); }
  if (r !== 'agua') { g.msg = r === 'hundido' ? 'La CPU te hundió un barco...' : 'La CPU te tocó un barco...'; render(g); return setTimeout(() => turnoCPU(g), 550); }
  g.ocupado = false; g.msg = 'La CPU tiró al agua. Tu turno.'; render(g);
}

Kit.game({
  dom: true, w: 680,
  controls: 'Reubicá tu flota si querés y empezá. Si acertás, volvés a tirar.',
  init(g) { g.yo = ubicar(g); g.cpu = ubicar(g); g.fase = 'ubicar'; g.shots = 0; g.ocupado = false; g.msg = 'Así quedó tu flota'; render(g); },
  update(g) { g.hud(`Disparos ${g.shots}`); },
});
