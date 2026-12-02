// Mascota Virtual (Phaser, pixel art): necesidades que bajan en tiempo real (también con el juego cerrado, más lento),
// etapas de crecimiento, monedas que se ganan jugando y salud que cae si la descuidás.
// Rejugable: cada mascota nace de un color distinto, al jugar se tira una moneda que podés atrapar (más monedas
// si la agarrás), y si de joven la cuidaste bien llega a adulta dorada.
const W = 760, H = 480, NACE = 20; // segundos que tarda el huevo
const ETAPAS = [[0, 'Huevo'], [NACE / 60, 'Bebé'], [10, 'Joven'], [30, 'Adulto'], [90, 'Anciano sabio']]; // minutos de vida
const COLORES = ['C', 'M', 'L', 'O', 'm'];
const ACC = [['comer', 'Comida (5)', 0], ['snack', 'Golosina (2)', 1], ['jugar', 'Jugar', 2], ['bañar', 'Bañar', 3], ['dormir', 'Dormir', 4], ['remedio', 'Remedio (15)', 5]];

const etapa = s => ETAPAS.filter(e => s.edad / 60 >= e[0]).pop()[1];
function accion(g, a) {
  const s = g.s, c = (k, v) => (s[k] = Math.max(0, Math.min(100, s[k] + v)));
  if (s.edad < NACE) { g.msg = 'Todavía es un huevo: esperá a que nazca.'; return; }
  if (a === 'comer') { if (s.monedas < 5 || s.durmiendo) return; s.monedas -= 5; c('hambre', 35); c('salud', 3); g.msg = '¡Ñam!'; }
  if (a === 'snack') { if (s.monedas < 2 || s.durmiendo) return; s.monedas -= 2; c('hambre', 10); c('felicidad', 10); c('salud', -2); g.msg = 'Le encantó, pero no abuses.'; }
  if (a === 'jugar') {
    if (s.durmiendo || s.energia < 10) return;
    c('felicidad', 20); c('energia', -12); c('hambre', -6); c('higiene', -5); s.monedas += 2;
    g.moneda = { x: g.rnd(80, 300), y: 60, vy: 0 }; g.msg = '¡Atrapá la moneda que tiró! (+2 y +3 si la agarrás)';
  }
  if (a === 'bañar') { if (s.durmiendo) return; c('higiene', 50); c('felicidad', -5); g.msg = 'Limpito.'; g.burst(190, 260, 'C', 16); }
  if (a === 'dormir') { s.durmiendo = !s.durmiendo; g.msg = s.durmiendo ? 'Buenas noches...' : '¡Buen día!'; }
  if (a === 'remedio') { if (s.monedas < 15 || s.salud > 80) return; s.monedas -= 15; c('salud', 40); g.msg = 'Se siente mejor.'; }
  g.sfx('click'); g.save('mascota', s); g.salta = 0.3;
}
function pasar(g, seg) { // simula el paso del tiempo
  const s = g.s, c = (k, v) => (s[k] = Math.max(0, Math.min(100, s[k] + v)));
  s.edad += seg;
  if (s.edad < NACE) return;
  c('hambre', -seg * 0.12); c('higiene', -seg * 0.07);
  c('felicidad', -seg * (s.durmiendo ? 0.02 : 0.09));
  c('energia', s.durmiendo ? seg * 0.4 : -seg * 0.05);
  if (s.durmiendo && s.energia >= 100) s.durmiendo = false;
  const mal = ['hambre', 'felicidad', 'higiene', 'energia'].filter(k => s[k] < 15).length;
  c('salud', mal ? -seg * 0.12 * mal : seg * 0.03);
  // cuidado de joven: promedio de las necesidades mientras crece (decide si llega dorada)
  if (etapa(s) === 'Joven') { s.cuidado = (s.cuidado ?? 70) * 0.999 + ((s.hambre + s.felicidad + s.higiene + s.salud) / 4) * 0.001; }
}

Kit.game({
  w: W, h: H, px: 6, bg: '1', scoreLabel: 'Minutos de vida', medallas: [10, 30, 90],
  controls: 'Cuidá sus necesidades · jugar da monedas para comprar comida · se guarda solo y sigue viviendo (más despacio) aunque cierres el juego',
  init(g) {
    g.s = g.load('mascota', null);
    if (!g.s || g.s.salud <= 0) g.s = { nombre: g.pick(['Pipo', 'Luna', 'Toto', 'Kiwi', 'Nube']), color: g.pick(COLORES), edad: 0, hambre: 80, felicidad: 80, energia: 80, higiene: 80, salud: 100, monedas: 20, durmiendo: false, t: Date.now() };
    g.s.color = g.s.color || 'C';
    const fuera = Math.min(6 * 3600, (Date.now() - (g.s.t || Date.now())) / 1000);
    g.msg = fuera > 60 ? `Estuviste ${Math.round(fuera / 60)} min afuera.` : '';
    if (fuera > 60) pasar(g, fuera * 0.25);
    g.acc = 0; g.moneda = null; g.salta = 0;
  },
  update(g, dt) {
    pasar(g, dt); g.acc += dt; g.salta = Math.max(0, g.salta - dt);
    if (g.moneda) {
      const m = g.moneda; m.vy += 500 * dt; m.y += m.vy * dt;
      if (g.mouse.click && Math.hypot(g.mouse.x - m.x, g.mouse.y - m.y) < 30) { g.s.monedas += 3; g.sfx('coin'); g.float('+3', m.x, m.y, 'Y'); g.moneda = null; }
      else if (m.y > H) g.moneda = null;
    }
    if (g.pide) { accion(g, g.pide); g.pide = null; }
    if (g.acc > 3) { g.acc = 0; g.s.t = Date.now(); g.save('mascota', g.s); }
    g.score = Math.floor(g.s.edad / 60);
    if (g.s.salud <= 0) { g.save('mascota', null); return g.over(`${g.s.nombre} se enfermó demasiado y se fue al hospital de mascotas. Vivió ${Math.floor(g.s.edad / 60)} minutos.`); }
    g.hud(g.s.edad < NACE ? `Nace en ${Math.ceil(NACE - g.s.edad)} s` : '');
  },
  draw(g) {
    const s = g.s, et = etapa(s), x = 190, y = 250;
    g.rect(0, 0, 380, H, s.durmiendo ? '0' : 'b'); g.rect(0, 360, 380, H - 360, s.durmiendo ? '1' : 'g');
    if (s.durmiendo) for (let i = 0; i < 15; i++) g.rect((i * 71) % 380, (i * 37) % 300, 3, 3, '5', 0.6);
    g.rect(x - 60, 356, 120, 8, '0', 0.3);
    if (et === 'Huevo') g.spr('huevo', x, 300, { s: 6, oy: 1, f: Math.floor(g.t * 3) % 2 });
    else {
      const key = { 'Bebé': 'bebe', 'Joven': 'joven', 'Adulto': 'adulto', 'Anciano sabio': 'adulto' }[et];
      const dorada = (et === 'Adulto' || et === 'Anciano sabio') && (s.cuidado ?? 70) > 75;
      const bote = s.durmiendo ? 0 : Math.abs(Math.sin(g.t * 3)) * 8 + g.salta * 40;
      const col = s.salud < 40 ? 'g' : dorada ? 'Y' : s.color;
      g.spr(key, x, 360 - bote, { s: 8, oy: 1, t: col });
      const feliz = s.felicidad > 60 && s.hambre > 40, triste = s.felicidad < 30 || s.salud < 50;
      g.spr('caras', x, 360 - bote - 50, { s: 6, f: s.durmiendo ? 3 : feliz ? 0 : triste ? 2 : 1 });
      if (et === 'Anciano sabio') g.spr('barba', x, 360 - bote - 24, { s: 6 });
      if (s.higiene < 35) g.spr('mugre', x, 360 - bote - 50, { s: 6, a: 0.8 });
      if (s.durmiendo) g.spr('zeta', x + 70, 180 - Math.sin(g.t * 2) * 10, { s: 5 });
    }
    if (g.moneda) g.circ(g.moneda.x, g.moneda.y, 12 + Math.sin(g.t * 20) * 2, 'Y');
    g.txt(`${s.nombre} · ${et} · ${Math.floor(s.edad / 60)} min · ${s.monedas} monedas`, 190, 24, { s: 1, c: 'Y' });
    // necesidades
    [['Hambre', 'hambre', 'O'], ['Felicidad', 'felicidad', 'M'], ['Energía', 'energia', 'B'], ['Higiene', 'higiene', 'G'], ['Salud', 'salud', '5']].forEach(([n, k, c], i) => {
      const yy = 30 + i * 36, v = s[k];
      g.txt(n, 400, yy + 8, { al: 'l', s: 2 });
      g.rect(540, yy, 200, 16, '0'); g.rect(542, yy + 2, 196 * v / 100, 12, v < 25 ? 'R' : c);
    });
    ACC.forEach(([a, n, ic], i) => {
      const bx = 400 + (i % 2) * 178, by = 220 + Math.floor(i / 2) * 62;
      const lbl = a === 'dormir' && s.durmiendo ? 'Despertar' : n;
      if (g.boton(lbl, bx, by, 170, 54, { s: 2, desactivado: !g.playing })) g.pide = a;
      g.spr('iconos', bx + 12, by + 27, { s: 1.6, f: ic });
    });
    g.txt(g.msg, 570, H - 14, { s: 1, c: '4' });
  },
});
