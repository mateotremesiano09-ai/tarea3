// Ahorcado (Phaser, pixel art, versión globos): el explorador cuelga de seis globos sobre un precipicio;
// cada letra que no está revienta un globo. Categorías como pista, teclado en pantalla y físico.
// Rejugable: racha de palabras que multiplica, una pista por palabra (revela una letra a cambio de un globo)
// y las palabras salen de un banco grande con categorías al azar.
const W = 600, H = 560, LETRAS = 'abcdefghijklmnñopqrstuvwxyz'.split('');
const COLG = ['R', 'Y', 'B', 'G', 'P', 'O'];

function nueva(g) { g.cat = g.pick(Object.keys(PALABRAS)); g.pal = g.pick(PALABRAS[g.cat]); g.usadas = new Set(); g.err = 0; g.pista = 1; g.pops = []; }
function probar(g, l) {
  if (g.usadas.has(l) || g.pausa > 0) return;
  g.usadas.add(l);
  if (g.pal.includes(l)) g.sfx('coin');
  else { g.err++; g.sfx('bad'); g.pops.push({ i: g.err - 1, t: 0.4 }); g.shake(3); }
  revisar(g);
}
function revisar(g) {
  if ([...g.pal].every(c => g.usadas.has(c))) {
    g.racha++; const pts = (10 + (6 - g.err) * 5) * Math.min(4, 1 + Math.floor(g.racha / 3)); g.add(pts);
    g.sfx('win'); g.msg = `¡Bien! Era "${g.pal}" (+${pts})`; g.pausa = 1.3; return;
  }
  if (g.err >= 6) { g.msg = `Era "${g.pal}"`; g.cae = 0.01; }
}

Kit.game({
  w: W, h: H, px: 4, bg: 'C', medallas: [150, 500, 1200],
  controls: 'Escribí letras con el teclado o tocá los botones · ? pista (revela una letra y cuesta un globo) · seguís mientras adivines',
  init(g) { g.racha = 0; g.pausa = 0; g.msg = ''; g.cae = 0; nueva(g); },
  update(g, dt) {
    g.pops = g.pops.filter(p => (p.t -= dt) > 0);
    if (g.cae > 0) { g.cae += dt; if (g.cae > 1.4) return g.over(`Adivinaste ${g.racha} palabras seguidas`); return; }
    if (g.pausa > 0) { if ((g.pausa -= dt) <= 0) { g.msg = ''; nueva(g); } return; }
    for (const k of g.pressed) if (LETRAS.includes(k)) probar(g, k);
    if ((g.hit('?') || g.pidePista) && g.pista && g.err < 5) {
      const faltan = [...new Set([...g.pal].filter(c => !g.usadas.has(c)))];
      if (faltan.length) { g.pista = 0; g.err++; g.pops.push({ i: g.err - 1, t: 0.4 }); g.usadas.add(g.pick(faltan)); g.sfx('power'); revisar(g); }
    }
    g.pidePista = false;
    g.hud(`Racha ${g.racha}`);
  },
  draw(g) {
    // cielo, nubes y precipicio
    g.sky('B', 'C', 'C');
    for (let i = 0; i < 3; i++) g.spr('nube', ((i * 230 + g.t * 8) % (W + 120)) - 60, 40 + i * 50, { s: 3, a: 0.8 });
    g.mosaico('roca', 0, 300, 170, 60, { s: 4 }); g.mosaico('roca', W - 170, 300, 170, 60, { s: 4 });
    g.rect(170, 300, W - 340, 60, 'b');
    // explorador colgando de los globos que quedan; baja un poco por cada globo perdido
    const quedan = 6 - g.err, ex = W / 2, ey = 150 + g.err * 18 + (g.cae > 0 ? g.cae * g.cae * 300 : 0) + Math.sin(g.t * 2) * 4;
    for (let i = 0; i < 6; i++) {
      const gx = ex - 75 + i * 30, gy = 70 + (i % 2) * 14 + g.err * 18 + Math.sin(g.t * 2 + i) * 4;
      const pop = g.pops.find(p => p.i === i);
      if (i < g.err && !pop) continue;
      if (pop) { g.burst(gx, gy, COLG[i], 1); continue; }
      g.linea(gx, gy + 18, ex, ey - 26, '5', 1);
      g.spr('globo', gx, gy, { s: 4, t: COLG[i] });
    }
    g.spr('explorador', ex, ey, { s: 4, f: quedan <= 2 ? 1 : 0 });
    // palabra
    const pal = [...g.pal], tam = Math.min(40, (W - 40) / pal.length);
    pal.forEach((c, i) => {
      const x = W / 2 + (i - (pal.length - 1) / 2) * tam;
      g.rect(x - tam / 2 + 4, 410, tam - 8, 4, '0');
      if (g.usadas.has(c) || g.err >= 6) g.txt(c.toUpperCase(), x, 392, { s: 4, c: g.usadas.has(c) ? '0' : 'R', sombra: false });
    });
    g.txt(`Categoría: ${g.cat}`, W / 2, 438, { s: 2, c: '1', sombra: false });
    g.txt(g.msg, W / 2, 20, { s: 2, c: '0', sombra: false });
    // teclado
    LETRAS.forEach((l, i) => {
      const x = 12 + (i % 14) * 41, y = 456 + Math.floor(i / 14) * 48, usada = g.usadas.has(l), bien = usada && g.pal.includes(l);
      if (g.boton(l.toUpperCase(), x, y, 38, 42, { s: 2, c: usada ? (bien ? 'g' : 'r') : null, desactivado: usada || !g.playing || g.pausa > 0 || g.cae > 0 })) probar(g, l);
    });
    if (g.boton(`? Pista ${g.pista}`, W - 130, 40, 120, 30, { s: 1, desactivado: !g.pista || g.err >= 5 || !g.playing })) g.pidePista = true;
  },
});
