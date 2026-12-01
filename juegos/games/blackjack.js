// Blackjack (DOM): 6 mazos, la banca se planta en 17, blackjack paga 3:2, doblar. El saldo se guarda entre sesiones.
const css = document.createElement('style');
css.textContent = `.bj-mesa{background:radial-gradient(#1f7a4a,#0d4a2b);border-radius:18px;padding:14px;min-height:330px}.bj-mesa h3{margin:4px 0;color:#d8f5e4;font-size:15px}
.bj-fichas button{border-radius:50%;width:56px;height:56px;border:4px dashed #fff8;font:800 15px system-ui;color:#fff;cursor:pointer}`;
document.head.appendChild(css);

const valor = mano => { let t = 0, ases = 0; for (const c of mano) { const v = c.v === 0 ? 11 : Math.min(c.v + 1, 10); t += v; if (!c.v) ases++; } while (t > 21 && ases--) t -= 10; return t; };
const esBJ = m => m.length === 2 && valor(m) === 21;
function sacar(g) { if (g.mazo.length < 40) { g.mazo = Cartas.mazo(6); g.aviso = 'Se mezclaron las cartas'; } return g.mazo.pop(); }

function render(g) {
  const enJuego = g.fase === 'jugar';
  g.el.innerHTML = `<div class="bj-mesa">
    <h3>Banca ${g.fase === 'apostar' ? '' : enJuego ? '' : '(' + valor(g.banca) + ')'}</h3><div>${g.banca.map((c, i) => Cartas.html(c, enJuego && i === 1)).join('')}</div>
    <h3>Vos ${g.mano.length ? '(' + valor(g.mano) + ')' : ''}</h3><div>${g.mano.map(c => Cartas.html(c)).join('')}</div></div>
    <p class="ui-msg">${g.msg}</p>
    <div class="ui-row">Saldo: <b>${g.saldo}</b> · Apuesta: <b>${g.apuesta}</b></div>
    ${g.fase === 'apostar' ? `<div class="ui-row bj-fichas">${[[10, '#3a7bd5'], [50, '#d53a3a'], [100, '#222'], [500, '#8a3ad5']].map(([v, c]) => `<button data-f="${v}" style="background:${c}">${v}</button>`).join('')}</div>
      <div class="ui-row"><button class="ui-btn" data-a="limpiar">Limpiar</button><button class="ui-btn pri" data-a="repartir" ${g.apuesta ? '' : 'disabled'}>Repartir</button><button class="ui-btn" data-a="retirar">Retirarme con ${g.saldo}</button></div>`
    : enJuego ? `<div class="ui-row"><button class="ui-btn pri" data-a="pedir">Pedir (P)</button><button class="ui-btn" data-a="plantar">Plantarse (S)</button><button class="ui-btn" data-a="doblar" ${g.mano.length === 2 && g.saldo >= g.apuesta ? '' : 'disabled'}>Doblar (D)</button></div>`
    : `<div class="ui-row"><button class="ui-btn pri" data-a="otra">Otra mano</button></div>`}`;
  g.el.querySelectorAll('[data-f]').forEach(b => (b.onclick = () => { const v = +b.dataset.f; if (g.saldo >= v) { g.saldo -= v; g.apuesta += v; g.sfx('click'); render(g); } else g.sfx('bad'); }));
  g.el.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => accion(g, b.dataset.a)));
}
function accion(g, a) {
  if (!g.playing) return;
  if (a === 'limpiar') { g.saldo += g.apuesta; g.apuesta = 0; }
  if (a === 'retirar') { g.saldo += g.apuesta; g.apuesta = 0; g.score = g.saldo; g.save('saldo', 1000); return g.win(`Te retirás con ${g.saldo}`); }
  if (a === 'repartir' && g.apuesta) {
    g.mano = [sacar(g), sacar(g)]; g.banca = [sacar(g), sacar(g)]; g.fase = 'jugar'; g.msg = g.aviso || '¿Pedís o te plantás?'; g.aviso = ''; g.sfx('click');
    if (esBJ(g.mano) || esBJ(g.banca)) return resolver(g);
  }
  if (g.fase === 'jugar') {
    if (a === 'pedir') { g.mano.push(sacar(g)); g.sfx('click'); if (valor(g.mano) > 21) return resolver(g); if (valor(g.mano) === 21) return banca(g); }
    if (a === 'plantar') return banca(g);
    if (a === 'doblar' && g.mano.length === 2 && g.saldo >= g.apuesta) { g.saldo -= g.apuesta; g.apuesta *= 2; g.mano.push(sacar(g)); if (valor(g.mano) > 21) return resolver(g); return banca(g); }
  }
  if (a === 'otra') { g.fase = 'apostar'; g.mano = []; g.banca = []; g.apuesta = 0; g.msg = 'Hacé tu apuesta'; if (g.saldo <= 0) { g.save('saldo', 1000); return g.over('Te quedaste sin fichas'); } }
  g.score = g.saldo + g.apuesta; render(g);
}
function banca(g) { while (valor(g.banca) < 17) g.banca.push(sacar(g)); resolver(g); }
function resolver(g) {
  const v = valor(g.mano), b = valor(g.banca);
  let pago = 0, msg;
  if (v > 21) msg = 'Te pasaste.';
  else if (esBJ(g.mano) && !esBJ(g.banca)) { pago = g.apuesta * 2.5; msg = '¡Blackjack! Paga 3 a 2.'; }
  else if (esBJ(g.banca) && !esBJ(g.mano)) msg = 'La banca tiene blackjack.';
  else if (b > 21) { pago = g.apuesta * 2; msg = 'La banca se pasó. ¡Ganás!'; }
  else if (v > b) { pago = g.apuesta * 2; msg = `Ganás ${v} a ${b}.`; }
  else if (v === b) { pago = g.apuesta; msg = 'Empate: se devuelve la apuesta.'; }
  else msg = `Perdés ${v} a ${b}.`;
  g.saldo += Math.floor(pago); g.sfx(pago > g.apuesta ? 'coin' : pago ? 'click' : 'bad');
  g.msg = msg; g.fase = 'fin'; g.save('saldo', g.saldo); g.score = g.saldo; render(g);
}

Kit.game({
  dom: true, w: 640,
  controls: 'Apostá con las fichas y repartí. P pedir · S plantarse · D doblar. El saldo queda guardado.',
  scoreLabel: 'Saldo',
  init(g) {
    g.saldo = g.load('saldo', 1000); if (g.saldo <= 0) g.saldo = 1000;
    g.mazo = Cartas.mazo(6); g.mano = []; g.banca = []; g.apuesta = 0; g.fase = 'apostar'; g.msg = 'Hacé tu apuesta'; g.score = g.saldo; render(g);
  },
  update(g) {
    if (g.fase === 'jugar') { if (g.hit('p')) accion(g, 'pedir'); if (g.hit('s')) accion(g, 'plantar'); if (g.hit('d')) accion(g, 'doblar'); }
    g.hud(`Cartas en el mazo: ${g.mazo.length}`);
  },
});
