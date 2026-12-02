// Blackjack (Phaser, pixel art): 6 mazos, la banca se planta en 17, blackjack paga 3:2, doblar. El saldo se guarda entre sesiones.
// Rejugable: medallas por llegar a 2000, 5000 y 10000 fichas, cartas que llegan deslizándose
// y un contador de "cartas altas restantes" para los que quieran contar.
const W = 640, H = 480, S = 3, CW = 24 * S;
const valor = mano => { let t = 0, ases = 0; for (const c of mano) { const v = c.v === 0 ? 11 : Math.min(c.v + 1, 10); t += v; if (!c.v) ases++; } while (t > 21 && ases--) t -= 10; return t; };
const esBJ = m => m.length === 2 && valor(m) === 21;
const FICHAS = [[10, 'B'], [50, 'R'], [100, '2'], [500, 'P']];
function sacar(g) { if (g.mazo.length < 40) { g.mazo = Cartas.mazo(6); g.aviso = 'Se mezclaron las cartas'; } const c = g.mazo.pop(); c.t = 0.25; return c; }

function accion(g, a) {
  if (a === 'limpiar') { g.saldo += g.apuesta; g.apuesta = 0; }
  if (a === 'retirar') { g.saldo += g.apuesta; g.apuesta = 0; g.score = g.saldo; g.save('saldo', 1000); return g.win(`Te retirás con ${g.saldo}`); }
  if (a === 'repartir' && g.apuesta) {
    g.mano = [sacar(g), sacar(g)]; g.banca = [sacar(g), sacar(g)]; g.fase = 'jugar'; g.msg = g.aviso || '¿Pedís o te plantás?'; g.aviso = ''; g.sfx('click');
    g.mano[1].t = 0.45; g.banca[0].t = 0.35; g.banca[1].t = 0.55;
    if (esBJ(g.mano) || esBJ(g.banca)) return resolver(g);
  }
  if (g.fase === 'jugar') {
    if (a === 'pedir') { g.mano.push(sacar(g)); g.sfx('click'); if (valor(g.mano) > 21) return resolver(g); if (valor(g.mano) === 21) return banca(g); }
    if (a === 'plantar') return banca(g);
    if (a === 'doblar' && g.mano.length === 2 && g.saldo >= g.apuesta) { g.saldo -= g.apuesta; g.apuesta *= 2; g.mano.push(sacar(g)); if (valor(g.mano) > 21) return resolver(g); return banca(g); }
  }
  if (a === 'otra') { g.fase = 'apostar'; g.mano = []; g.banca = []; g.apuesta = 0; g.msg = 'Hacé tu apuesta'; if (g.saldo <= 0) { g.save('saldo', 1000); return g.over('Te quedaste sin fichas'); } }
  g.score = g.saldo + g.apuesta;
}
function banca(g) { let k = 0; while (valor(g.banca) < 17) { const c = sacar(g); c.t = 0.3 + k++ * 0.25; g.banca.push(c); } resolver(g); }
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
  if (pago > g.apuesta) g.float(`+${Math.floor(pago - g.apuesta)}`, W / 2, 250, 'Y');
  g.msg = msg; g.fase = 'fin'; g.save('saldo', g.saldo); g.score = g.saldo;
}

Kit.game({
  w: W, h: H, px: S, bg: 'g', medallas: [2000, 5000, 10000],
  controls: 'Apostá con las fichas y repartí · P pedir · S plantarse · D doblar · el saldo queda guardado',
  scoreLabel: 'Saldo',
  init(g) {
    g.saldo = g.load('saldo', 1000); if (g.saldo <= 0) g.saldo = 1000;
    g.mazo = Cartas.mazo(6); g.mano = []; g.banca = []; g.apuesta = 0; g.fase = 'apostar'; g.msg = 'Hacé tu apuesta'; g.score = g.saldo;
  },
  update(g, dt) {
    for (const c of [...g.mano, ...g.banca]) c.t = Math.max(0, c.t - dt);
    if (g.fase === 'jugar') { if (g.hit('p')) accion(g, 'pedir'); if (g.hit('s')) accion(g, 'plantar'); if (g.hit('d')) accion(g, 'doblar'); }
    if (g.pide) { const a = g.pide; g.pide = null; accion(g, a); }
    const altas = g.mazo.filter(c => c.v === 0 || c.v >= 9).length;
    g.hud(`Cartas en el mazo: ${g.mazo.length} · altas: ${Math.round(altas / Math.max(1, g.mazo.length) * 100)}%`);
  },
  draw(g) {
    g.mosaico('pano', 0, 0, W, H, { s: S });
    g.rect(0, H - 110, W, 110, 'n', 0.6);
    const fila = (mano, y, ocultar) => mano.forEach((c, i) => {
      const k = c.t / 0.25, x = 40 + i * (CW + 8) + k * 300, yy = y - k * 120;
      Cartas.dibujar(g, c, x, yy, { s: S, oculta: ocultar && i === 1, a: c.t > 0.24 ? 0 : 1 });
    });
    const enJuego = g.fase === 'jugar';
    g.txt(`Banca ${g.fase === 'fin' ? '(' + valor(g.banca) + ')' : ''}`, 40, 22, { al: 'l', s: 2 });
    fila(g.banca, 36, enJuego);
    g.txt(`Vos ${g.mano.length ? '(' + valor(g.mano) + ')' : ''}`, 40, 172, { al: 'l', s: 2 });
    fila(g.mano, 186, false);
    g.txt(g.msg, W / 2, 316, { s: 2, c: 'Y' });
    g.txt(`Saldo ${g.saldo} · Apuesta ${g.apuesta}`, W / 2, H - 96, { s: 2 });
    for (let k = 0; k < Math.min(12, Math.ceil(g.apuesta / 50)); k++) g.spr('ficha', W - 60, 290 - k * 5, { s: 2.4, t: FICHAS[Math.min(3, Math.floor(g.apuesta / 200))][1] });
    const by = H - 70;
    if (!g.playing) return;
    if (g.fase === 'apostar') {
      FICHAS.forEach(([v, c], i) => {
        const x = 40 + i * 64;
        if (g.boton('', x, by - 6, 56, 56, { desactivado: g.saldo < v })) { g.saldo -= v; g.apuesta += v; g.sfx('click'); }
        g.spr('ficha', x + 28, by + 16, { s: 3, t: c }); g.txt(v, x + 28, by + 17, { s: 1, c: '5' });
      });
      if (g.boton('Limpiar', 310, by, 90, 40, { s: 1 })) g.pide = 'limpiar';
      if (g.boton('Repartir', 410, by, 100, 40, { s: 2, c: 'g', desactivado: !g.apuesta })) g.pide = 'repartir';
      if (g.boton('Retirarme', 520, by, 100, 40, { s: 1 })) g.pide = 'retirar';
    } else if (enJuego) {
      if (g.boton('Pedir (P)', 60, by, 160, 44, { s: 2, c: 'g' })) g.pide = 'pedir';
      if (g.boton('Plantarse (S)', 240, by, 170, 44, { s: 2 })) g.pide = 'plantar';
      if (g.boton('Doblar (D)', 430, by, 160, 44, { s: 2, desactivado: !(g.mano.length === 2 && g.saldo >= g.apuesta) })) g.pide = 'doblar';
    } else if (g.boton('Otra mano', W / 2 - 100, by, 200, 44, { s: 2, c: 'g' })) g.pide = 'otra';
  },
});
