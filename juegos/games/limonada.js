// Puesto de Limonada (DOM): 20 días. Comprás insumos, ajustás receta y precio según el pronóstico.
// La demanda depende del clima, la reputación, el precio y qué tan buena es la receta para ese día.
const CLIMA = [
  { n: 'Soleado', base: 70, temp: [24, 30] }, { n: 'Caluroso', base: 95, temp: [31, 38] },
  { n: 'Nublado', base: 45, temp: [16, 23] }, { n: 'Lluvia', base: 18, temp: [12, 19] },
];
const PRECIO = { limones: [12, 2.4], azucar: [20, 1.6], vasos: [25, 1.0], hielo: [50, 1.5] }; // [cantidad por paquete, costo base]

function nuevoDia(g) {
  g.dia++;
  g.clima = g.pick(g.dia < 3 ? CLIMA.slice(0, 2) : CLIMA); g.temp = g.ri(...g.clima.temp);
  g.precios = Object.fromEntries(Object.entries(PRECIO).map(([k, [q, c]]) => [k, +(c * g.rnd(0.85, 1.2)).toFixed(2)]));
  g.evento = Math.random() < 0.15 ? g.pick(['Hay un partido en el parque: más gente', 'Feria en el barrio: más gente', 'Obras en la calle: menos gente']) : '';
  g.inv.hielo = 0; // el hielo se derrite de un día para otro
}
function simular(g) {
  const r = g.receta, jarras = Math.min(Math.floor(g.inv.limones / r.limones), Math.floor(g.inv.azucar / r.azucar));
  let vasosPosibles = Math.min(jarras * 8, g.inv.vasos, r.hielo ? Math.floor(g.inv.hielo / r.hielo) : Infinity);
  // calidad: el ideal es 4 limones y 4 de azúcar por jarra; con calor se quiere más hielo
  const hieloIdeal = g.temp > 30 ? 4 : g.temp > 22 ? 3 : 1;
  const sabor = 1 - (Math.abs(r.limones - 4) + Math.abs(r.azucar - 4)) * 0.09 - Math.abs(r.hielo - hieloIdeal) * 0.08;
  const precioJusto = 0.5 + (g.temp - 10) * 0.05;
  let gente = g.clima.base * (0.6 + g.rep / 100) * (g.evento.includes('menos') ? 0.6 : g.evento ? 1.5 : 1) * g.rnd(0.85, 1.15);
  gente = Math.round(gente);
  let vendidos = 0, caro = 0, feos = 0;
  for (let i = 0; i < gente && vendidos < vasosPosibles; i++) {
    const quiere = Math.random() < Math.max(0.05, Math.min(0.97, 0.9 - (g.precio - precioJusto) * 0.9));
    if (!quiere) { caro++; continue; }
    if (Math.random() > Math.max(0.15, sabor)) { feos++; continue; }
    vendidos++;
  }
  const jarrasUsadas = Math.ceil(vendidos / 8);
  g.inv.limones -= jarrasUsadas * r.limones; g.inv.azucar -= jarrasUsadas * r.azucar; g.inv.vasos -= vendidos; g.inv.hielo -= vendidos * r.hielo;
  const ganancia = +(vendidos * g.precio).toFixed(2);
  g.plata = +(g.plata + ganancia).toFixed(2);
  const sinStock = vendidos >= vasosPosibles && gente > vendidos + caro + feos;
  g.rep = Math.max(0, Math.min(100, g.rep + (sabor > 0.8 ? 4 : sabor < 0.55 ? -6 : 0) + (caro > gente * 0.5 ? -3 : 1) - (sinStock ? 3 : 0)));
  const notas = [];
  if (caro > gente * 0.35) notas.push('Muchos dijeron que estaba cara.');
  if (feos > vendidos * 0.25) notas.push(r.limones > r.azucar + 1 ? 'Demasiado ácida.' : r.azucar > r.limones + 1 ? 'Demasiado dulce.' : Math.abs(r.hielo - hieloIdeal) > 1 ? (r.hielo < hieloIdeal ? 'Le faltaba hielo.' : 'Demasiado hielo.') : 'No convenció el sabor.');
  if (sinStock) notas.push('Te quedaste sin stock: hubo gente que se fue sin comprar.');
  if (!notas.length) notas.push('¡Clientes contentos!');
  g.reporte = `Día ${g.dia}: ${gente} personas pasaron, vendiste ${vendidos} vasos y ganaste $${ganancia.toFixed(2)}. ${notas.join(' ')}`;
  g.historial.push({ dia: g.dia, v: vendidos, gan: ganancia });
}
function render(g) {
  const inv = g.inv, p = g.precios;
  g.el.innerHTML = `<div class="ui-row" style="justify-content:space-between"><b>Día ${g.dia} de 20</b><b>Plata: $${g.plata.toFixed(2)}</b><b>Reputación: ${g.rep}</b></div>
    <div class="ui-card"><b>Pronóstico:</b> ${g.clima.n}, ${g.temp} °C ${g.evento ? '· <b>' + g.evento + '</b>' : ''}</div>
    ${g.reporte ? `<p class="ui-msg">${g.reporte}</p>` : ''}
    <table class="ui-table"><tr><th>Insumo</th><th>Tenés</th><th>Paquete</th><th></th></tr>
    ${Object.entries(PRECIO).map(([k, [q]]) => `<tr><td>${k[0].toUpperCase() + k.slice(1)}</td><td>${inv[k]}</td><td>${q} por $${p[k].toFixed(2)}</td><td><button class="ui-btn" data-c="${k}" ${g.plata < p[k] ? 'disabled' : ''}>Comprar</button></td></tr>`).join('')}</table>
    <div class="ui-row" style="margin-top:12px">${[['limones', 'Limones por jarra'], ['azucar', 'Azúcar por jarra'], ['hielo', 'Hielo por vaso']].map(([k, n]) => `<label>${n}: <button class="ui-btn" data-r="${k}" data-d="-1">−</button> <b>${g.receta[k]}</b> <button class="ui-btn" data-r="${k}" data-d="1">+</button></label>`).join('')}</div>
    <div class="ui-row">Precio por vaso: <button class="ui-btn" data-p="-0.05">−</button> <b>$${g.precio.toFixed(2)}</b> <button class="ui-btn" data-p="0.05">+</button></div>
    <div class="ui-row"><button class="ui-btn pri" data-a="abrir">Abrir el puesto</button></div>
    <p class="ui-msg" style="font-size:13px">Una jarra rinde 8 vasos. El hielo se derrite cada noche.</p>`;
  g.el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { const k = b.dataset.c; if (g.plata >= p[k]) { g.plata = +(g.plata - p[k]).toFixed(2); inv[k] += PRECIO[k][0]; g.sfx('coin'); render(g); } }));
  g.el.querySelectorAll('[data-r]').forEach(b => (b.onclick = () => { const k = b.dataset.r; g.receta[k] = Math.max(k === 'hielo' ? 0 : 1, Math.min(8, g.receta[k] + +b.dataset.d)); g.sfx('click'); render(g); }));
  g.el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => { g.precio = Math.max(0.1, Math.min(5, +(g.precio + +b.dataset.p).toFixed(2))); g.sfx('click'); render(g); }));
  g.el.querySelector('[data-a=abrir]').onclick = () => {
    simular(g); g.score = Math.round(g.plata); g.sfx('coin');
    if (g.dia >= 20) return g.win(`Terminaste los 20 días con $${g.plata.toFixed(2)} (empezaste con $20)`);
    if (g.plata < 1 && Object.values(g.inv).every(v => v < 1)) return g.over('Te fundiste');
    nuevoDia(g); render(g);
  };
}

Kit.game({
  dom: true, w: 680, scoreLabel: 'Plata',
  controls: 'Mirá el pronóstico, comprá insumos, ajustá receta y precio y abrí el puesto. Leé lo que dicen los clientes.',
  init(g) {
    g.dia = 0; g.plata = 20; g.rep = 20; g.inv = { limones: 0, azucar: 0, vasos: 0, hielo: 0 };
    g.receta = { limones: 4, azucar: 4, hielo: 2 }; g.precio = 1; g.reporte = ''; g.historial = [];
    nuevoDia(g); g.score = 20; render(g);
  },
});
