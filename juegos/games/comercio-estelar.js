// Comercio Estelar (Phaser, pixel art): precios por planeta con oferta/demanda (comprar sube el precio, vender lo baja),
// viajes que consumen días y combustible, piratas, noticias y mejora de bodega. 30 días.
// Rejugable: precios y noticias al azar, y cuando te cruzás piratas decidís: pagar peaje o pelear
// (si ganás te llevás su botín, si perdés te vacían parte de la bodega). El viaje se ve en el mapa.
const W = 760, H = 520, MX = 190, MY = 250, ESC = 46;
const BIENES = [
  { n: 'Agua', base: 20 }, { n: 'Comida', base: 45 }, { n: 'Minerales', base: 90 },
  { n: 'Medicinas', base: 220 }, { n: 'Chips', base: 480 }, { n: 'Cristales', base: 900 },
];
const PLANETAS = [
  { n: 'Terra', x: 0, y: 0, mod: [1.3, 0.7, 1.2, 0.9, 0.8, 1.4], c: 'b', anillo: false },
  { n: 'Ferrum', x: 3, y: 1, mod: [1.6, 1.3, 0.55, 1.2, 1.1, 1.0], c: 'o', anillo: false },
  { n: 'Glacia', x: -2, y: 3, mod: [0.5, 1.4, 1.1, 1.3, 1.2, 1.1], c: 'C', anillo: true },
  { n: 'Neón', x: 1, y: -3, mod: [1.2, 1.1, 1.3, 1.1, 0.6, 1.3], c: 'M', anillo: false },
  { n: 'Ámbar', x: -3, y: -1, mod: [1.1, 0.9, 1.0, 0.6, 1.4, 0.7], c: 'Y', anillo: true },
];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const px = p => [MX + p.x * ESC, MY + p.y * ESC];

function precios(g) { g.pr = PLANETAS.map((p, i) => BIENES.map((b, j) => Math.max(3, Math.round(b.base * p.mod[j] * g.ruido[i][j])))); }
function ruido(g) { g.ruido = g.ruido.map(r => r.map(v => Math.max(0.6, Math.min(1.6, v * g.rnd(0.9, 1.1) + (1 - v) * 0.15)))); }
const carga = g => g.bod.reduce((a, b) => a + b, 0);
function comprar(g, j, n) { const pr = g.pr[g.aqui]; for (let k = 0; k < n && g.cr >= pr[j] && carga(g) < g.cap; k++) { g.cr -= pr[j]; g.bod[j]++; g.ruido[g.aqui][j] *= 1.02; precios(g); } g.sfx('click'); }
function vender(g, j, n) { const pr = g.pr[g.aqui]; for (let k = 0; k < n && g.bod[j]; k++) { g.cr += pr[j]; g.bod[j]--; g.ruido[g.aqui][j] *= 0.98; precios(g); } g.sfx('coin'); g.score = g.cr; }
function viajar(g, i) {
  const d = dist(PLANETAS[g.aqui], PLANETAS[i]);
  g.fuel -= Math.ceil(d * 1.5); g.dia += Math.ceil(d / 2);
  for (let k = 0; k < Math.ceil(d / 2); k++) ruido(g);
  g.vuelo = { de: g.aqui, a: i, t: 0 }; g.sfx('power');
}
function llegar(g) {
  g.aqui = g.vuelo.a; g.vuelo = null; g.msg = '';
  if (Math.random() < 0.18 && carga(g)) { g.piratas = { peaje: Math.max(50, Math.round(g.cr * 0.15)) }; g.msg = '¡Piratas! Pagá el peaje o peleá.'; g.sfx('hit'); g.shake(6); }
  g.noticia = '';
  if (Math.random() < 0.3) {
    const pl = g.ri(0, 4), b = g.ri(0, 5), sube = Math.random() < 0.5;
    g.ruido[pl][b] *= sube ? 1.6 : 0.55;
    g.noticia = `${sube ? 'Escasez' : 'Sobreproducción'} de ${BIENES[b].n.toLowerCase()} en ${PLANETAS[pl].n}.`;
  }
  precios(g); g.score = g.cr;
  revisarFin(g);
}
function revisarFin(g) {
  if (g.dia >= 30) { const valor = g.bod.reduce((s, q, j) => s + q * Math.round(BIENES[j].base * 0.8), 0); g.cr += valor; g.score = g.cr; return g.win(`Terminaste con ${g.cr} créditos (la carga se liquidó por ${valor}). Empezaste con 1000.`); }
  if (g.fuel < 2 && g.cr < 15 && !carga(g)) g.over('Quedaste varado sin combustible ni plata');
}
function pirata(g, pelear) {
  const p = g.piratas; g.piratas = null;
  if (!pelear) { g.cr = Math.max(0, g.cr - p.peaje); g.msg = `Pagaste ${p.peaje} y te dejaron pasar.`; g.sfx('click'); return; }
  if (Math.random() < 0.55) { const botin = g.ri(150, 400); g.cr += botin; g.msg = `¡Los espantaste! Botín: ${botin} créditos.`; g.sfx('win'); g.burst(px(PLANETAS[g.aqui])[0], px(PLANETAS[g.aqui])[1], 'O', 30); }
  else {
    const pierde = Math.ceil(carga(g) * g.rnd(0.3, 0.5)); let r = pierde;
    for (let j = BIENES.length - 1; j >= 0 && r; j--) { const q = Math.min(g.bod[j], r); g.bod[j] -= q; r -= q; }
    g.msg = `Perdiste la pelea: te robaron ${pierde} unidades de carga.`; g.sfx('bad'); g.shake(10);
  }
  g.score = g.cr;
}

Kit.game({
  w: W, h: H, px: 3, bg: '0', scoreLabel: 'Créditos', medallas: [3000, 6000, 12000],
  controls: 'Comprá barato, viajá y vendé caro · comprar mucho sube el precio y vender mucho lo baja · clic en un planeta para viajar',
  init(g) {
    g.dia = 1; g.cr = 1000; g.fuel = 20; g.cap = 20; g.costoCap = 1500; g.aqui = 0; g.bod = BIENES.map(() => 0);
    g.ruido = PLANETAS.map(() => BIENES.map(() => g.rnd(0.85, 1.15))); g.msg = 'Bienvenido, comerciante.'; g.noticia = '';
    g.vuelo = null; g.piratas = null; g.estrellas = Array.from({ length: 70 }, () => [g.rnd(0, 380), g.rnd(0, H), Math.random()]);
    precios(g); g.score = g.cr;
  },
  update(g, dt) {
    if (g.vuelo) { if ((g.vuelo.t += dt) >= 1.2) llegar(g); return; }
    const a = g.pide; g.pide = null;
    if (!a || !g.playing) return;
    if (g.piratas) { if (a.pirata) pirata(g, a.pirata === 'pelear'); return; }
    if (a.c != null) comprar(g, a.c, a.n);
    if (a.v != null) vender(g, a.v, a.n);
    if (a.t != null) viajar(g, a.t);
    if (a.fuel) { const n = Math.min(20 - g.fuel, Math.floor(g.cr / 15)); g.fuel += n; g.cr -= n * 15; g.sfx('click'); }
    if (a.cap && g.cr >= g.costoCap) { g.cr -= g.costoCap; g.cap += 10; g.costoCap = Math.round(g.costoCap * 1.8); g.sfx('power'); }
    revisarFin(g);
  },
  draw(g) {
    // mapa estelar
    for (const [x, y, b] of g.estrellas) g.rect(x, y, 2, 2, '5', 0.2 + b * 0.5 * (0.7 + 0.3 * Math.sin(g.t * 2 + b * 9)));
    const aqui = PLANETAS[g.aqui];
    PLANETAS.forEach((p, i) => {
      const [x, y] = px(p), d = dist(aqui, p), comb = Math.ceil(d * 1.5), puede = i !== g.aqui && comb <= g.fuel && !g.vuelo && !g.piratas;
      if (puede) g.linea(px(aqui)[0], px(aqui)[1], x, y, '3', 1, 0.5);
      g.spr('planeta', x, y, { s: 2, t: p.c });
      if (p.anillo) g.spr('anillo', x, y + 4, { s: 2, t: p.c });
      g.txt(p.n, x, y + 26, { s: 1, c: i === g.aqui ? 'Y' : '4' });
      if (i !== g.aqui) g.txt(`${Math.ceil(d / 2)}d ${comb}c`, x, y + 38, { s: 1, c: puede ? '3' : 'r' });
      if (puede && g.mouse.click && Math.hypot(g.mouse.x - x, g.mouse.y - y) < 24) g.pide = { t: i };
    });
    let nx, ny, ang = -Math.PI / 2;
    if (g.vuelo) { const [ax, ay] = px(PLANETAS[g.vuelo.de]), [bx, by] = px(PLANETAS[g.vuelo.a]), k = g.vuelo.t / 1.2; nx = ax + (bx - ax) * k; ny = ay + (by - ay) * k; ang = Math.atan2(by - ay, bx - ax) + Math.PI / 2; }
    else { [nx, ny] = px(aqui); ny -= 24; }
    g.spr('nave', nx, ny, { s: 2, r: ang, f: g.vuelo ? Math.floor(g.t * 12) % 2 : 0 });
    if (g.piratas) g.spr('pirata', px(aqui)[0] + 36, px(aqui)[1] - 30 + Math.sin(g.t * 4) * 4, { s: 3 });
    // panel
    g.rect(380, 0, W - 380, H, '1');
    g.txt(`Día ${g.dia}/30 · ${g.cr} créditos`, 392, 16, { al: 'l', s: 2, c: 'Y' });
    g.txt(`Combustible ${g.fuel}/20 · Bodega ${carga(g)}/${g.cap}`, 392, 36, { al: 'l', s: 1, c: '4' });
    g.txt(`En ${aqui.n}: ${g.msg}`, 392, 54, { al: 'l', s: 1, c: '5' });
    if (g.noticia) g.txt(`Noticia: ${g.noticia}`, 392, 68, { al: 'l', s: 1, c: 'L' });
    const off = !g.playing || !!g.vuelo || !!g.piratas, pr = g.pr[g.aqui];
    BIENES.forEach((b, j) => {
      const y = 86 + j * 50;
      g.spr('bienes', 404, y + 20, { s: 3, f: j });
      g.txt(b.n, 424, y + 12, { al: 'l', s: 2 });
      g.txt(`$${pr[j]} · tenés ${g.bod[j]}`, 424, y + 30, { al: 'l', s: 1, c: '4' });
      if (g.boton('+1', 570, y + 4, 40, 34, { s: 1, desactivado: off || g.cr < pr[j] || carga(g) >= g.cap })) g.pide = { c: j, n: 1 };
      if (g.boton('+5', 614, y + 4, 40, 34, { s: 1, desactivado: off || g.cr < pr[j] * 5 || carga(g) + 5 > g.cap })) g.pide = { c: j, n: 5 };
      if (g.boton('-1', 664, y + 4, 40, 34, { s: 1, desactivado: off || !g.bod[j] })) g.pide = { v: j, n: 1 };
      if (g.boton('Todo', 708, y + 4, 44, 34, { s: 1, desactivado: off || !g.bod[j] })) g.pide = { v: j, n: 999 };
    });
    if (g.piratas) {
      if (g.boton(`Pagar ${g.piratas.peaje}`, 392, H - 80, 170, 36, { s: 2 })) g.pide = { pirata: 'pagar' };
      if (g.boton('Pelear', 572, H - 80, 170, 36, { s: 2, c: 'r' })) g.pide = { pirata: 'pelear' };
    } else {
      if (g.boton('Combustible (15 c/u)', 392, H - 80, 170, 34, { s: 1, desactivado: off || g.fuel >= 20 || g.cr < 15 })) g.pide = { fuel: true };
      if (g.boton(`Bodega +10 (${g.costoCap})`, 572, H - 80, 170, 34, { s: 1, desactivado: off || g.cr < g.costoCap })) g.pide = { cap: true };
    }
    g.txt('Clic en un planeta del mapa para viajar', 566, H - 22, { s: 1, c: '3' });
  },
});
