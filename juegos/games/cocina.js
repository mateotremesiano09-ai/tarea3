// Cocina Rápida (DOM): clientes con paciencia; armás el plato apilando ingredientes en orden y lo entregás.
// 3 turnos con meta de plata; la complejidad de los pedidos sube.
const ING = [
  { id: 'pan', n: 'Pan', c: '#d9a05b' }, { id: 'carne', n: 'Carne', c: '#7a3b1e' }, { id: 'queso', n: 'Queso', c: '#ffd23d' },
  { id: 'lechuga', n: 'Lechuga', c: '#5ec269' }, { id: 'tomate', n: 'Tomate', c: '#e8433a' }, { id: 'huevo', n: 'Huevo', c: '#fff6d6' },
  { id: 'panceta', n: 'Panceta', c: '#c46a5a' }, { id: 'cebolla', n: 'Cebolla', c: '#d9a8e8' },
];
const META = [60, 110, 170];
const css = document.createElement('style');
css.textContent = `.co-cl{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.co-c{background:#0d1224;border:1px solid #26304d;border-radius:10px;padding:8px;min-height:150px;cursor:pointer;display:flex;flex-direction:column;gap:4px}
.co-c:hover{border-color:#5b8cff}.co-c.vacio{opacity:.35;cursor:default}
.co-st{display:flex;flex-direction:column-reverse;align-items:center;gap:2px;min-height:90px;justify-content:flex-start}
.co-st i{display:block;height:9px;border-radius:5px}
.co-plato{background:#1a2140;border-radius:12px;padding:10px;min-height:120px}
.co-ing{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}`;
document.head.appendChild(css);

const capa = (id, w = 70) => { const i = ING.find(x => x.id === id); return `<i style="background:${i.c};width:${id === 'pan' ? w : w - 10}px;${id === 'carne' ? 'height:13px' : ''}"></i>`; };
function pedido(g) {
  const extra = Math.min(1 + g.turno + Math.floor(g.t / 40), 4);
  const medio = ['carne', ...[...Array(g.ri(1, extra))].map(() => g.pick(ING.slice(2).map(i => i.id)))];
  return ['pan', ...g.shuffle(medio), 'pan'];
}
function render(g) {
  g.el.innerHTML = `<div class="ui-row" style="justify-content:space-between"><b>Turno ${g.turno + 1}/3</b><b>Plata $${g.plata} / meta $${META[g.turno]}</b><b id="co-t">Tiempo ${Math.ceil(g.tiempo)} s</b></div>
    <div class="co-cl">${g.clientes.map((c, i) => c ? `<div class="co-c" data-c="${i}"><b>Cliente ${i + 1}</b><div style="height:6px;background:#26304d;border-radius:3px"><div id="co-p${i}" style="height:100%;width:${c.pac / c.max * 100}%;background:${c.pac / c.max < 0.3 ? '#ff5d5d' : '#4ad991'};border-radius:3px"></div></div><div class="co-st">${c.p.map(x => capa(x)).join('')}</div><small>$${c.p.length * 3}</small></div>` : '<div class="co-c vacio">Esperando cliente...</div>').join('')}</div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:12px;margin-top:12px"><div class="co-plato"><b>Tu plato</b><div class="co-st">${g.plato.map(x => capa(x, 90)).join('')}</div></div>
    <div><div class="co-ing">${ING.map((i, k) => `<button class="ui-btn" data-i="${i.id}" style="border-left:6px solid ${i.c}">${i.n} <small>(${k + 1})</small></button>`).join('')}</div>
    <div class="ui-row"><button class="ui-btn" data-a="tirar">Tirar plato (Retroceso)</button></div><p class="ui-msg">${g.msg}</p></div></div>`;
  g.el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => agregar(g, b.dataset.i)));
  g.el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => entregar(g, +b.dataset.c)));
  g.el.querySelector('[data-a=tirar]').onclick = () => { g.plato = []; g.sfx('bad'); render(g); };
}
function agregar(g, id) { if (!g.playing || g.plato.length >= 8) return; g.plato.push(id); g.tone(400 + g.plato.length * 50, 0.05, 'triangle', 0.04); render(g); }
function entregar(g, i) {
  const c = g.clientes[i]; if (!c || !g.playing || !g.plato.length) return;
  if (c.p.join() === g.plato.join()) {
    const propina = Math.round(c.pac / c.max * 4), pago = c.p.length * 3 + propina;
    g.plata += pago; g.add(pago); g.msg = `¡Perfecto! +$${pago}${propina ? ` (propina $${propina})` : ''}`; g.sfx('coin'); g.clientes[i] = null;
  } else { g.msg = 'Ese no es su pedido. ¡Mirá el orden de las capas!'; g.sfx('bad'); c.pac -= 3; }
  g.plato = []; render(g);
}

Kit.game({
  dom: true, w: 760, scoreLabel: 'Plata',
  controls: 'Apilá los ingredientes en el mismo orden que el pedido (de abajo hacia arriba) y hacé clic en el cliente. Teclas 1-8.',
  init(g) { g.turno = 0; g.plata = 0; g.tiempo = 90; g.plato = []; g.clientes = [null, null, null, null]; g.llega = 1; g.msg = '¡Abrimos!'; g.dirty = false; render(g); },
  update(g, dt) {
    ING.forEach((i, k) => { if (g.hit(String(k + 1))) agregar(g, i.id); });
    if (g.hit('Backspace')) { g.plato = []; render(g); }
    g.tiempo -= dt;
    if ((g.llega -= dt) <= 0) {
      const libre = g.clientes.findIndex(c => !c);
      if (libre >= 0) { const p = pedido(g), max = 18 + p.length * 3 - g.turno * 3; g.clientes[libre] = { p, pac: max, max }; g.sfx('click'); g.dirty = true; }
      g.llega = g.rnd(4, 8) - g.turno;
    }
    g.clientes.forEach((c, i) => { if (c && (c.pac -= dt) <= 0) { g.clientes[i] = null; g.msg = 'Un cliente se fue enojado.'; g.sfx('bad'); g.plata = Math.max(0, g.plata - 3); g.dirty = true; } });
    if (g.tiempo <= 0) {
      if (g.plata < META[g.turno]) return g.over(`No llegaste a la meta del turno ${g.turno + 1} ($${g.plata} de $${META[g.turno]})`);
      g.turno++; g.sfx('win');
      if (g.turno >= 3) return g.win(`Terminaste los 3 turnos con $${g.plata}`);
      g.tiempo = 90; g.clientes = [null, null, null, null]; g.plato = []; g.msg = `¡Turno ${g.turno + 1}! Meta: $${META[g.turno]}`; g.dirty = true;
    }
    // redibujo completo solo si cambió algo; si no, se actualizan barras y reloj en el lugar (no se pierden clics)
    if (g.dirty) { g.dirty = false; render(g); }
    else {
      const t = document.getElementById('co-t'); if (t) t.textContent = `Tiempo ${Math.ceil(Math.max(0, g.tiempo))} s`;
      g.clientes.forEach((c, i) => { const b = document.getElementById('co-p' + i); if (c && b) { const f = c.pac / c.max; b.style.width = f * 100 + '%'; b.style.background = f < 0.3 ? '#ff5d5d' : '#4ad991'; } });
    }
  },
});
