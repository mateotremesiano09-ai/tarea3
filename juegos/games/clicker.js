// Fábrica de Galletas (DOM): incremental con edificios (costo × 1,15 por compra), mejoras,
// guardado automático y progreso mientras estás afuera (hasta 2 horas, al 50%).
const EDIF = [
  { id: 'cursor', n: 'Cursor', base: 15, gps: 0.1 }, { id: 'abuela', n: 'Abuela', base: 100, gps: 1 },
  { id: 'horno', n: 'Horno', base: 1100, gps: 8 }, { id: 'fabrica', n: 'Fábrica', base: 12000, gps: 47 },
  { id: 'banco', n: 'Banco', base: 130000, gps: 260 }, { id: 'templo', n: 'Laboratorio', base: 1.4e6, gps: 1400 },
];
const MEJ = [
  { id: 'c2', n: 'Dedo de acero', d: 'Clic ×2', costo: 100, req: g => true },
  { id: 'c3', n: 'Mouse gamer', d: 'Clic ×2', costo: 5000, req: g => g.e.cursor >= 10 },
  { id: 'ab', n: 'Recetas de la abuela', d: 'Abuelas ×2', costo: 1000, req: g => g.e.abuela >= 5 },
  { id: 'ho', n: 'Hornos a leña', d: 'Hornos ×2', costo: 11000, req: g => g.e.horno >= 5 },
  { id: 'fa', n: 'Cinta transportadora', d: 'Fábricas ×2', costo: 120000, req: g => g.e.fabrica >= 5 },
  { id: 'cp', n: 'Clic proporcional', d: 'Cada clic suma 1% de tu producción', costo: 50000, req: g => g.gps >= 100 },
  { id: 'ba', n: 'Intereses compuestos', d: 'Bancos ×2', costo: 1.3e6, req: g => g.e.banco >= 5 },
];
const fmt = n => (n < 1e3 ? n.toFixed(n < 10 && n % 1 ? 1 : 0) : n < 1e6 ? (n / 1e3).toFixed(1) + ' mil' : n < 1e9 ? (n / 1e6).toFixed(2) + ' M' : (n / 1e9).toFixed(2) + ' MM');
const costo = (g, e) => Math.ceil(e.base * Math.pow(1.15, g.e[e.id]));
const css = document.createElement('style');
css.textContent = `.ck{display:grid;grid-template-columns:1fr 1.2fr;gap:14px}@media(max-width:620px){.ck{grid-template-columns:1fr}}
.ck-gall{width:190px;height:190px;border-radius:50%;margin:10px auto;display:block;border:0;cursor:pointer;background:radial-gradient(circle at 35% 35%,#e8b46a,#b57a35);box-shadow:0 10px 30px #0008;position:relative;transition:transform .05s}
.ck-gall:active{transform:scale(.95)}
.ck-gall i{position:absolute;width:20px;height:16px;border-radius:50%;background:#5a3418}
.ck-l{display:flex;flex-direction:column;gap:6px;max-height:420px;overflow:auto}
.ck-l button{display:flex;justify-content:space-between;align-items:center;text-align:left}
.ck-l small{opacity:.7}`;
document.head.appendChild(css);

function calcular(g) {
  const m = id => (g.m.includes(id) ? 2 : 1);
  g.gps = EDIF.reduce((s, e) => s + g.e[e.id] * e.gps * (e.id === 'abuela' ? m('ab') : e.id === 'horno' ? m('ho') : e.id === 'fabrica' ? m('fa') : e.id === 'banco' ? m('ba') : 1), 0);
  g.porClic = 1 * m('c2') * m('c3') + (g.m.includes('cp') ? g.gps * 0.01 : 0);
}
function guardar(g) { g.save('estado', { c: g.c, total: g.total, e: g.e, m: g.m, t: Date.now() }); }
function render(g) {
  g.el.innerHTML = `<div class="ck"><div style="text-align:center">
      <div class="ui-big" id="ck-c"></div><p class="ui-msg" id="ck-g"></p>
      <button class="ck-gall">${[[40, 50], [110, 40], [70, 110], [130, 120], [50, 140], [100, 80]].map(([x, y]) => `<i style="left:${x}px;top:${y}px"></i>`).join('')}</button>
      <p class="ui-msg" id="ck-tot"></p><button class="ui-btn" data-a="reset" style="font-size:12px">Borrar progreso</button></div>
    <div><h3 style="margin:4px 0">Edificios</h3><div class="ck-l" id="ck-e"></div><h3 style="margin:10px 0 4px">Mejoras</h3><div class="ck-l" id="ck-m"></div></div></div>`;
  g.el.querySelector('.ck-gall').onclick = e => {
    g.c += g.porClic; g.total += g.porClic; g.tone(500 + Math.random() * 200, 0.03, 'sine', 0.03);
    const f = document.createElement('div'); f.textContent = '+' + fmt(g.porClic);
    Object.assign(f.style, { position: 'fixed', left: e.clientX + 'px', top: e.clientY + 'px', pointerEvents: 'none', font: '700 18px system-ui', color: '#ffd23d', transition: 'all .8s', zIndex: 9 });
    document.body.appendChild(f); requestAnimationFrame(() => { f.style.transform = 'translateY(-50px)'; f.style.opacity = 0; }); setTimeout(() => f.remove(), 800);
  };
  g.el.querySelector('[data-a=reset]').onclick = () => { if (confirm('¿Borrar todo el progreso?')) { g.save('estado', null); g.c = 0; g.total = 0; g.e = Object.fromEntries(EDIF.map(e => [e.id, 0])); g.m = []; calcular(g); } };
  listas(g);
}
function listas(g) {
  const le = g.el.querySelector('#ck-e'), lm = g.el.querySelector('#ck-m');
  le.innerHTML = EDIF.map((e, i) => `<button class="ui-btn" data-e="${i}" ${g.c < costo(g, e) ? 'disabled' : ''}><span><b>${e.n}</b> <small>×${g.e[e.id]} · ${fmt(e.gps)}/s c/u</small></span><span>${fmt(costo(g, e))}</span></button>`).join('');
  const disp = MEJ.filter(m => !g.m.includes(m.id) && m.req(g));
  lm.innerHTML = disp.map(m => `<button class="ui-btn" data-m="${m.id}" ${g.c < m.costo ? 'disabled' : ''}><span><b>${m.n}</b> <small>${m.d}</small></span><span>${fmt(m.costo)}</span></button>`).join('') || '<small style="opacity:.6">Seguí creciendo para desbloquear mejoras</small>';
  le.querySelectorAll('[data-e]').forEach(b => (b.onclick = () => { const e = EDIF[+b.dataset.e], k = costo(g, e); if (g.c >= k) { g.c -= k; g.e[e.id]++; g.sfx('coin'); calcular(g); listas(g); } }));
  lm.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => { const m = MEJ.find(x => x.id === b.dataset.m); if (g.c >= m.costo) { g.c -= m.costo; g.m.push(m.id); g.sfx('power'); calcular(g); listas(g); } }));
  g.firma = EDIF.map(e => (g.c >= costo(g, e) ? 1 : 0)).join('') + disp.map(m => (g.c >= m.costo ? 1 : 0)).join('') + disp.length;
}

Kit.game({
  dom: true, w: 760, scoreLabel: 'Galletas totales',
  controls: 'Hacé clic en la galleta, comprá edificios que producen solos y mejoras que multiplican. Se guarda automáticamente.',
  init(g) {
    const s = g.load('estado', null);
    g.c = s ? s.c : 0; g.total = s ? s.total : 0; g.m = s ? s.m : [];
    g.e = Object.fromEntries(EDIF.map(e => [e.id, s && s.e[e.id] ? s.e[e.id] : 0]));
    calcular(g);
    if (s && s.t) { const seg = Math.min(7200, (Date.now() - s.t) / 1000), extra = g.gps * seg * 0.5; if (extra > 1) { g.c += extra; g.total += extra; g.bienvenida = `Mientras no estabas: +${fmt(extra)} galletas`; } }
    render(g); g.guardarT = 0;
  },
  update(g, dt) {
    g.c += g.gps * dt; g.total += g.gps * dt;
    g.el.querySelector('#ck-c').textContent = fmt(g.c) + ' galletas';
    g.el.querySelector('#ck-g').textContent = `${fmt(g.gps)} por segundo · ${fmt(g.porClic)} por clic`;
    g.el.querySelector('#ck-tot').textContent = g.bienvenida || `Producidas en total: ${fmt(g.total)}`;
    const firma = EDIF.map(e => (g.c >= costo(g, e) ? 1 : 0)).join('') + MEJ.filter(m => !g.m.includes(m.id) && m.req(g)).map(m => (g.c >= m.costo ? 1 : 0)).join('') + MEJ.filter(m => !g.m.includes(m.id) && m.req(g)).length;
    if (firma !== g.firma) listas(g); // solo se redibuja cuando cambia qué se puede comprar
    if ((g.guardarT += dt) > 5) { g.guardarT = 0; g.bienvenida = ''; guardar(g); }
    g.score = Math.floor(g.total);
    g.hud(`Edificios ${Object.values(g.e).reduce((a, b) => a + b, 0)}`);
  },
});
addEventListener('beforeunload', () => { const g = window.kitGame; if (g && g.e) guardar(g); });
