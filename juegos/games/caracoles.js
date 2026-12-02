// Carrera de Caracoles (Phaser, pixel art): cada caracol tiene velocidad base y "ganas" aleatorias; las cuotas reflejan sus chances.
// Rejugable: antes de cada carrera se ve la forma de cada caracol (cambia su velocidad), hay lechugas en la pista
// que dan un envión y una tabla con los últimos ganadores para buscar patrones.
const W = 680, H = 460, META = 600, LANE = 64, TOP = 60;
const CAR = [
  { n: 'Turbo', c: 'R', base: 34, var: 20, cuota: 2 }, { n: 'Baba', c: 'B', base: 31, var: 28, cuota: 3 },
  { n: 'Lenta', c: 'G', base: 29, var: 34, cuota: 4 }, { n: 'Rayo', c: 'Y', base: 26, var: 42, cuota: 6 },
  { n: 'Abuela', c: 'P', base: 22, var: 50, cuota: 10 },
];

Kit.game({
  w: W, h: H, px: 3, bg: 'g', medallas: [400, 800, 1500],
  controls: '1-5 elegir caracol · ↑ ↓ cambiar apuesta · Espacio largar. La plata se guarda.',
  pad: ['1', '2', '3', '4', '5', 'ArrowUp', 'ArrowDown', ' '],
  scoreLabel: 'Plata',
  init(g) {
    g.plata = g.load('plata', 200); if (g.plata <= 0) g.plata = 200;
    g.score = g.plata; g.sel = 0; g.bet = Math.min(20, g.plata); g.fase = 'apostar'; g.msg = 'Elegí caracol y apuesta';
    g.pos = CAR.map(() => 0); g.historial = []; nuevaForma(g);
  },
  update(g, dt) {
    if (g.fase === 'apostar') {
      for (let i = 0; i < 5; i++) if (g.hit(String(i + 1))) { g.sel = i; g.sfx('click'); }
      if (g.mouse.click) { const i = Math.floor((g.mouse.y - TOP) / LANE); if (i >= 0 && i < 5) { g.sel = i; g.sfx('click'); } }
      if (g.hit('ArrowUp', 'w')) g.bet = Math.min(g.plata, g.bet + 10);
      if (g.hit('ArrowDown', 's')) g.bet = Math.max(10, g.bet - 10);
      g.bet = Math.min(g.bet, g.plata);
      if (g.hit(' ', 'Enter') || g.largar) { g.largar = false; g.plata -= g.bet; g.score = g.plata; g.fase = 'carrera'; g.pos = CAR.map(() => 0); g.ganas = CAR.map(() => 1); g.msg = '¡Largaron!'; g.sfx('power'); }
      return;
    }
    if (g.fase === 'carrera') {
      CAR.forEach((c, i) => {
        if (Math.random() < dt * 1.5) g.ganas[i] = g.rnd(0.2, 1.8);
        g.pos[i] += (c.base + Math.random() * c.var) * g.ganas[i] * g.forma[i] * dt;
        const l = g.lechugas[i]; if (l && g.pos[i] >= l) { g.lechugas[i] = null; g.ganas[i] = 2.2; g.tone(600, 0.06, 'triangle', 0.04); }
      });
      const gan = g.pos.findIndex(p => p >= META);
      if (gan >= 0) {
        g.fase = 'fin'; g.timer = 2.2;
        if (gan === g.sel) { const p = g.bet * CAR[gan].cuota; g.plata += p; g.msg = `¡Ganó ${CAR[gan].n}! Cobrás ${p}`; g.sfx('win'); }
        else { g.msg = `Ganó ${CAR[gan].n}. Perdiste ${g.bet}`; g.sfx('lose'); }
        g.score = g.plata; g.save('plata', g.plata); g.historial.unshift(gan); g.historial.length = Math.min(g.historial.length, 8);
      }
      return;
    }
    if ((g.timer -= dt) <= 0) {
      if (g.plata < 10) { g.save('plata', 200); return g.over('Te quedaste sin plata'); }
      g.fase = 'apostar'; g.bet = Math.min(g.bet, g.plata); g.msg = 'Elegí caracol y apuesta'; nuevaForma(g); g.pos = CAR.map(() => 0);
    }
    g.hud(`Apuesta ${g.bet} a ${CAR[g.sel].n}`);
  },
  draw(g) {
    g.txt(g.msg, W / 2, 26, { s: 2 });
    const FORMA = f => (f > 1.07 ? ['buena', 'L'] : f < 0.93 ? ['mala', 'R'] : ['normal', '4']);
    CAR.forEach((c, i) => {
      const y = TOP + i * LANE;
      g.mosaico('tierra', 0, y, W, LANE - 4, { s: 3 });
      g.rect(0, y + LANE - 6, W, 2, 'n');
      if (g.sel === i) g.rect(0, y, 6, LANE - 4, '5');
      const [ft, fc] = FORMA(g.forma[i]);
      g.txt(`${i + 1}. ${c.n} ×${c.cuota}`, 14, y + 10, { al: 'l', s: 1, c: '5' });
      g.txt(`forma ${ft}`, 14, y + 22, { al: 'l', s: 1, c: fc });
      if (g.lechugas[i]) g.spr('lechuga', 30 + g.lechugas[i] * (W - 110) / META + 20, y + 40, { s: 2 });
      const x = 30 + g.pos[i] * (W - 110) / META, corre = g.fase === 'carrera';
      g.spr('caracol', x, y + 40, { s: 2.4, t: c.c, f: corre ? Math.floor(g.t * 4 + i) % 2 : 0 });
    });
    g.mosaico('meta', 30 + (W - 110) + 26, TOP, 12, LANE * 5, { s: 3 });
    g.txt(`Plata ${g.plata}  ·  Apuesta ${g.bet}`, W / 2, H - 70, { s: 2 });
    g.txt('Últimos:', 20, H - 40, { al: 'l', s: 1, c: '4' });
    g.historial.forEach((k, j) => g.spr('caracol', 90 + j * 34, H - 40, { s: 1.2, t: CAR[k].c }));
    if (g.fase === 'apostar') {
      if (g.boton('-', W - 260, H - 56, 30, 30, { s: 2 })) g.bet = Math.max(10, g.bet - 10);
      if (g.boton('+', W - 222, H - 56, 30, 30, { s: 2 })) g.bet = Math.min(g.plata, g.bet + 10);
      if (g.boton('¡Largar!', W - 180, H - 56, 160, 40, { s: 2, c: 'g' })) g.largar = true;
    }
  },
});

function nuevaForma(g) {
  g.forma = CAR.map(() => g.rnd(0.85, 1.15));
  g.lechugas = CAR.map(() => (Math.random() < 0.6 ? g.rnd(120, META - 120) : null));
}
