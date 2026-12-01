// Comercio Estelar (DOM): precios por planeta con oferta/demanda (comprar sube el precio, vender lo baja),
// viajes que consumen días y combustible, piratas, noticias y mejora de bodega. 30 días.
const BIENES = [
  { n: 'Agua', base: 20 }, { n: 'Comida', base: 45 }, { n: 'Minerales', base: 90 },
  { n: 'Medicinas', base: 220 }, { n: 'Chips', base: 480 }, { n: 'Cristales', base: 900 },
];
const PLANETAS = [
  { n: 'Terra', x: 0, y: 0, mod: [1.3, 0.7, 1.2, 0.9, 0.8, 1.4] },
  { n: 'Ferrum', x: 3, y: 1, mod: [1.6, 1.3, 0.55, 1.2, 1.1, 1.0] },
  { n: 'Glacia', x: -2, y: 3, mod: [0.5, 1.4, 1.1, 1.3, 1.2, 1.1] },
  { n: 'Neón', x: 1, y: -3, mod: [1.2, 1.1, 1.3, 1.1, 0.6, 1.3] },
  { n: 'Ámbar', x: -3, y: -1, mod: [1.1, 0.9, 1.0, 0.6, 1.4, 0.7] },
];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function precios(g) {
  g.pr = PLANETAS.map((p, i) => BIENES.map((b, j) => Math.max(3, Math.round(b.base * p.mod[j] * g.ruido[i][j]))));
}
function ruido(g) { g.ruido = g.ruido.map(r => r.map(v => Math.max(0.6, Math.min(1.6, v * g.rnd(0.9, 1.1) + (1 - v) * 0.15)))); }
function carga(g) { return g.bod.reduce((a, b) => a + b, 0); }
function render(g) {
  const p = PLANETAS[g.aqui], pr = g.pr[g.aqui];
  g.el.innerHTML = `<div class="ui-row" style="justify-content:space-between"><b>Día ${g.dia}/30</b><b>Créditos ${g.cr}</b><b>Combustible ${g.fuel}/20</b><b>Bodega ${carga(g)}/${g.cap}</b></div>
    <div class="ui-card"><b>Estás en ${p.n}.</b> ${g.msg}</div>
    <table class="ui-table"><tr><th>Bien</th><th>Precio</th><th>En bodega</th><th></th></tr>
    ${BIENES.map((b, j) => `<tr><td>${b.n}</td><td>${pr[j]}</td><td>${g.bod[j]}</td><td><button class="ui-btn" data-c="${j}" ${g.cr < pr[j] || carga(g) >= g.cap ? 'disabled' : ''}>Comprar</button> <button class="ui-btn" data-c5="${j}" ${g.cr < pr[j] * 5 || carga(g) + 5 > g.cap ? 'disabled' : ''}>×5</button> <button class="ui-btn" data-v="${j}" ${!g.bod[j] ? 'disabled' : ''}>Vender</button> <button class="ui-btn" data-va="${j}" ${!g.bod[j] ? 'disabled' : ''}>Todo</button></td></tr>`).join('')}</table>
    <h3 style="margin:12px 0 6px">Viajar</h3><div class="ui-row">${PLANETAS.map((q, i) => i === g.aqui ? '' : `<button class="ui-btn" data-t="${i}" ${Math.ceil(dist(p, q) * 1.5) > g.fuel ? 'disabled' : ''}>${q.n} <small>(${Math.ceil(dist(p, q) / 2)} días, ${Math.ceil(dist(p, q) * 1.5)} comb.)</small></button>`).join('')}</div>
    <div class="ui-row"><button class="ui-btn" data-a="fuel" ${g.fuel >= 20 || g.cr < 15 ? 'disabled' : ''}>Cargar combustible (15 c/u)</button>
    <button class="ui-btn" data-a="cap" ${g.cr < g.costoCap ? 'disabled' : ''}>Ampliar bodega +10 (${g.costoCap})</button></div>
    ${g.noticia ? `<p class="ui-msg">Noticia: ${g.noticia}</p>` : ''}`;
  const pr2 = g.pr[g.aqui];
  const comprar = (j, n) => { for (let k = 0; k < n && g.cr >= pr2[j] && carga(g) < g.cap; k++) { g.cr -= pr2[j]; g.bod[j]++; g.ruido[g.aqui][j] *= 1.02; precios(g); } g.sfx('click'); render(g); };
  const vender = (j, n) => { for (let k = 0; k < n && g.bod[j]; k++) { g.cr += pr2[j]; g.bod[j]--; g.ruido[g.aqui][j] *= 0.98; precios(g); } g.sfx('coin'); g.score = g.cr; render(g); };
  g.el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => comprar(+b.dataset.c, 1)));
  g.el.querySelectorAll('[data-c5]').forEach(b => (b.onclick = () => comprar(+b.dataset.c5, 5)));
  g.el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => vender(+b.dataset.v, 1)));
  g.el.querySelectorAll('[data-va]').forEach(b => (b.onclick = () => vender(+b.dataset.va, 999)));
  g.el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => viajar(g, +b.dataset.t)));
  g.el.querySelector('[data-a=fuel]').onclick = () => { const n = Math.min(20 - g.fuel, Math.floor(g.cr / 15)); g.fuel += n; g.cr -= n * 15; g.sfx('click'); render(g); };
  g.el.querySelector('[data-a=cap]').onclick = () => { g.cr -= g.costoCap; g.cap += 10; g.costoCap = Math.round(g.costoCap * 1.8); g.sfx('power'); render(g); };
}
function viajar(g, i) {
  if (!g.playing) return;
  const d = dist(PLANETAS[g.aqui], PLANETAS[i]);
  g.fuel -= Math.ceil(d * 1.5); g.dia += Math.ceil(d / 2); g.aqui = i;
  for (let k = 0; k < Math.ceil(d / 2); k++) ruido(g);
  g.msg = '';
  if (Math.random() < 0.18 && carga(g)) {
    const pierde = Math.ceil(carga(g) * g.rnd(0.2, 0.4)); let r = pierde;
    for (let j = BIENES.length - 1; j >= 0 && r; j--) { const q = Math.min(g.bod[j], r); g.bod[j] -= q; r -= q; }
    g.msg = `¡Piratas! Te robaron ${pierde} unidades de carga.`; g.sfx('hit');
  } else g.sfx('power');
  g.noticia = '';
  if (Math.random() < 0.3) {
    const pl = g.ri(0, 4), b = g.ri(0, 5), sube = Math.random() < 0.5;
    g.ruido[pl][b] *= sube ? 1.6 : 0.55;
    g.noticia = `${sube ? 'Escasez' : 'Sobreproducción'} de ${BIENES[b].n.toLowerCase()} en ${PLANETAS[pl].n}.`;
  }
  precios(g); g.score = g.cr;
  if (g.dia >= 30) { const valor = g.bod.reduce((s, q, j) => s + q * Math.round(BIENES[j].base * 0.8), 0); g.cr += valor; g.score = g.cr; return g.win(`Terminaste con ${g.cr} créditos (la carga se liquidó por ${valor}). Empezaste con 1000.`); }
  if (g.fuel < 2 && g.cr < 15 && !carga(g)) return g.over('Quedaste varado sin combustible ni plata');
  render(g);
}

Kit.game({
  dom: true, w: 760, scoreLabel: 'Créditos',
  controls: 'Comprá barato, viajá y vendé caro. Ojo: comprar mucho sube el precio y vender mucho lo baja.',
  init(g) {
    g.dia = 1; g.cr = 1000; g.fuel = 20; g.cap = 20; g.costoCap = 1500; g.aqui = 0; g.bod = BIENES.map(() => 0);
    g.ruido = PLANETAS.map(() => BIENES.map(() => g.rnd(0.85, 1.15))); g.msg = 'Bienvenido, comerciante.'; g.noticia = '';
    precios(g); g.score = g.cr; render(g);
  },
});
