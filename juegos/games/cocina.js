// Cocina Rápida (Phaser, pixel art): clientes con paciencia; armás la hamburguesa apilando ingredientes en orden y la entregás.
// 3 turnos con meta de plata; la complejidad de los pedidos sube.
// Rejugable: pedidos al azar, clientes VIP (gorro dorado: pagan el doble pero esperan menos) y propina
// según lo rápido que los atendiste.
const W = 760, H = 540;
const ING = [
  { id: 'pan', n: 'Pan' }, { id: 'carne', n: 'Carne' }, { id: 'queso', n: 'Queso' }, { id: 'lechuga', n: 'Lechuga' },
  { id: 'tomate', n: 'Tomate' }, { id: 'huevo', n: 'Huevo' }, { id: 'panceta', n: 'Panceta' }, { id: 'cebolla', n: 'Cebolla' },
];
const IDX = Object.fromEntries(ING.map((i, k) => [i.id, k]));
const META = [60, 110, 170];

function pedido(g) {
  const extra = Math.min(1 + g.turno + Math.floor((90 - g.tiempo) / 40), 4);
  const medio = ['carne', ...[...Array(g.ri(1, extra))].map(() => g.pick(ING.slice(2).map(i => i.id)))];
  return ['pan', ...g.shuffle(medio), 'pan'];
}
function agregar(g, id) { if (g.plato.length >= 8) return; g.plato.push(id); g.tone(400 + g.plato.length * 50, 0.05, 'triangle', 0.04); }
function entregar(g, i) {
  const c = g.clientes[i]; if (!c || !g.plato.length) return;
  if (c.p.join() === g.plato.join()) {
    const propina = Math.round(c.pac / c.max * 4), pago = (c.p.length * 3 + propina) * (c.vip ? 2 : 1);
    g.plata += pago; g.add(pago); g.msg = `¡Perfecto! +$${pago}${propina ? ` (propina $${propina})` : ''}`; g.sfx('coin'); g.clientes[i] = null;
    g.burst(130 + i * 170, 150, 'Y', 14);
  } else { g.msg = 'Ese no es su pedido. ¡Mirá el orden de las capas!'; g.sfx('bad'); c.pac -= 3; g.shake(4); }
  g.plato = [];
}
// dibuja una pila de capas (de abajo hacia arriba) con la base en (x, y)
function pila(g, capas, x, y, s) { capas.forEach((id, k) => g.spr('capas', x, y - k * 4 * s, { s, f: IDX[id], fy: id === 'pan' && k === 0, oy: 1 })); }

Kit.game({
  w: W, h: H, px: 3, bg: 'n', scoreLabel: 'Plata', medallas: [170, 260, 360],
  controls: 'Apilá los ingredientes en el mismo orden que el pedido (de abajo hacia arriba) y hacé clic en el cliente · teclas 1-8 · Retroceso tira el plato',
  init(g) { g.turno = 0; g.plata = 0; g.tiempo = 90; g.plato = []; g.clientes = [null, null, null, null]; g.llega = 1; g.msg = '¡Abrimos!'; },
  update(g, dt) {
    ING.forEach((i, k) => { if (g.hit(String(k + 1))) agregar(g, i.id); });
    if (g.hit('Backspace')) { g.plato = []; g.sfx('bad'); }
    if (g.pide) { const p = g.pide; g.pide = null; if (p.i) agregar(g, p.i); if (p.c != null) entregar(g, p.c); if (p.tirar) { g.plato = []; g.sfx('bad'); } }
    g.tiempo -= dt;
    if ((g.llega -= dt) <= 0) {
      const libre = g.clientes.findIndex(c => !c);
      if (libre >= 0) { const p = pedido(g), vip = Math.random() < 0.15, max = (18 + p.length * 3 - g.turno * 3) * (vip ? 0.7 : 1); g.clientes[libre] = { p, pac: max, max, vip }; g.sfx('click'); }
      g.llega = g.rnd(4, 8) - g.turno;
    }
    g.clientes.forEach((c, i) => { if (c && (c.pac -= dt) <= 0) { g.clientes[i] = null; g.msg = 'Un cliente se fue enojado.'; g.sfx('bad'); g.plata = Math.max(0, g.plata - 3); } });
    if (g.tiempo <= 0) {
      if (g.plata < META[g.turno]) return g.over(`No llegaste a la meta del turno ${g.turno + 1} ($${g.plata} de $${META[g.turno]})`);
      g.turno++; g.sfx('win');
      if (g.turno >= 3) return g.win(`Terminaste los 3 turnos con $${g.plata}`);
      g.tiempo = 90; g.clientes = [null, null, null, null]; g.plato = []; g.msg = `¡Turno ${g.turno + 1}! Meta: $${META[g.turno]}`;
    }
    g.hud(`Turno ${g.turno + 1}/3 · $${g.plata} / meta $${META[g.turno]}`);
  },
  draw(g) {
    g.rect(0, 0, W, 250, 'C', 0.3);
    g.txt(`Turno ${g.turno + 1}/3 · $${g.plata} / meta $${META[g.turno]} · ${Math.ceil(Math.max(0, g.tiempo))} s`, W / 2, 16, { s: 2, c: 'Y' });
    g.clientes.forEach((c, i) => {
      const x = 130 + i * 170;
      if (!c) { g.txt('...', x, 150, { s: 2, c: '3' }); return; }
      const f = c.pac / c.max;
      g.spr('cliente', x, 236, { s: 5, oy: 1, f: f > 0.6 ? 0 : f > 0.3 ? 1 : 2 });
      if (c.vip) g.spr('gorro', x, 236 - 12 * 5, { s: 5, oy: 1 });
      // globo con el pedido
      g.panel(x - 70, 34, 140, 104, '5', '0');
      pila(g, c.p, x, 124, 2);
      g.rect(x - 62, 40, 124 * f, 6, f < 0.3 ? 'R' : 'G');
      g.txt(`$${c.p.length * 3 * (c.vip ? 2 : 1)}${c.vip ? ' VIP' : ''}`, x, 236 + 12, { s: 1, c: c.vip ? 'Y' : '5' });
      if (g.mouse.click && Math.abs(g.mouse.x - x) < 75 && g.mouse.y > 30 && g.mouse.y < 250) g.pide = { c: i };
    });
    g.mosaico('mostrador', 0, 250, W, 30, { s: 5 });
    // plato y botonera
    g.spr('plato', 160, 470, { s: 3 });
    pila(g, g.plato, 160, 466, 3);
    g.txt('Tu plato (clic en el cliente para entregar)', 160, 500, { s: 1, c: 'k' });
    ING.forEach((ing, k) => {
      const x = 330 + (k % 4) * 106, y = 300 + Math.floor(k / 4) * 86;
      if (g.boton('', x, y, 98, 78, { desactivado: !g.playing })) g.pide = { i: ing.id };
      g.spr('capas', x + 49, y + 34, { s: 3, f: k, fy: k === 0 });
      g.txt(`${ing.n} (${k + 1})`, x + 49, y + 64, { s: 1 });
    });
    if (g.boton('Tirar plato', 330, 478, 200, 34, { s: 2, c: 'r', desactivado: !g.plato.length || !g.playing })) g.pide = { tirar: true };
    g.txt(g.msg, 650, 495, { s: 1, c: 'k' });
  },
});
