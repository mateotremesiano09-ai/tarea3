// Carrera de Caracoles: cada caracol tiene velocidad base y "ganas" aleatorias; las cuotas reflejan sus chances.
const W = 680, H = 460, META = 600, LANE = 64, TOP = 60;
const CAR = [
  { n: 'Turbo', c: '#ff5d5d', base: 34, var: 20, cuota: 2 }, { n: 'Baba', c: '#4dabf7', base: 31, var: 28, cuota: 3 },
  { n: 'Lenta', c: '#69db7c', base: 29, var: 34, cuota: 4 }, { n: 'Rayo', c: '#ffd43b', base: 26, var: 42, cuota: 6 },
  { n: 'Abuela', c: '#da77f2', base: 22, var: 50, cuota: 10 },
];

Kit.game({
  w: W, h: H, bg: '#2f5d33',
  controls: '1-5 elegir caracol · ↑ ↓ cambiar apuesta · Espacio largar. La plata se guarda.',
  pad: ['1', '2', '3', '4', '5', 'ArrowUp', 'ArrowDown', ' '],
  scoreLabel: 'Plata',
  init(g) {
    g.plata = g.load('plata', 200); if (g.plata <= 0) g.plata = 200;
    g.score = g.plata; g.sel = 0; g.bet = Math.min(20, g.plata); g.fase = 'apostar'; g.msg = 'Elegí caracol y apuesta';
    g.pos = CAR.map(() => 0);
  },
  update(g, dt) {
    if (g.fase === 'apostar') {
      for (let i = 0; i < 5; i++) if (g.hit(String(i + 1))) { g.sel = i; g.sfx('click'); }
      if (g.mouse.click) { const i = Math.floor((g.mouse.y - TOP) / LANE); if (i >= 0 && i < 5) { g.sel = i; g.sfx('click'); } }
      if (g.hit('ArrowUp', 'w')) g.bet = Math.min(g.plata, g.bet + 10);
      if (g.hit('ArrowDown', 's')) g.bet = Math.max(10, g.bet - 10);
      g.bet = Math.min(g.bet, g.plata);
      if (g.hit(' ', 'Enter')) { g.plata -= g.bet; g.score = g.plata; g.fase = 'carrera'; g.pos = CAR.map(() => 0); g.ganas = CAR.map(() => 1); g.msg = '¡Largaron!'; g.sfx('power'); }
      return;
    }
    if (g.fase === 'carrera') {
      CAR.forEach((c, i) => {
        if (Math.random() < dt * 1.5) g.ganas[i] = g.rnd(0.2, 1.8);
        g.pos[i] += (c.base + Math.random() * c.var) * g.ganas[i] * dt;
      });
      const gan = g.pos.findIndex(p => p >= META);
      if (gan >= 0) {
        g.fase = 'fin'; g.timer = 2.2;
        if (gan === g.sel) { const p = g.bet * CAR[gan].cuota; g.plata += p; g.msg = `¡Ganó ${CAR[gan].n}! Cobrás ${p}`; g.sfx('win'); }
        else { g.msg = `Ganó ${CAR[gan].n}. Perdiste ${g.bet}`; g.sfx('lose'); }
        g.score = g.plata; g.save('plata', g.plata);
      }
      return;
    }
    if ((g.timer -= dt) <= 0) {
      if (g.plata < 10) { g.save('plata', 200); return g.over('Te quedaste sin plata'); }
      g.fase = 'apostar'; g.bet = Math.min(g.bet, g.plata); g.msg = 'Elegí caracol y apuesta';
    }
    g.hud(`Apuesta ${g.bet} a ${CAR[g.sel].n}`);
  },
  draw(g, k) {
    g.clear();
    g.text(g.msg, W / 2, 26, 20, '#fff');
    CAR.forEach((c, i) => {
      const y = TOP + i * LANE;
      g.box(0, y, W, LANE - 4, i % 2 ? '#3a6e3e' : '#356638');
      if (g.sel === i) g.box(0, y, 6, LANE - 4, '#fff');
      g.text(`${i + 1}. ${c.n}  x${c.cuota}`, 14, y + 14, 13, '#e8ffe8', 'left');
      const x = 30 + g.pos[i] * (W - 110) / META, bob = g.fase === 'carrera' ? Math.sin(g.t * 8 + i) * 2 : 0;
      k.fillStyle = '#c9b89a'; k.beginPath(); k.ellipse(x + 10, y + 44, 26, 8, 0, 0, 6.28); k.fill();
      g.line(x + 30, y + 40, x + 36, y + 24, '#c9b89a', 3); g.line(x + 26, y + 40, x + 28, y + 24, '#c9b89a', 3);
      g.circle(x + 36, y + 23, 3, '#222'); g.circle(x + 28, y + 23, 3, '#222');
      g.circle(x + 2, y + 30 + bob, 17, c.c); k.strokeStyle = 'rgba(0,0,0,.3)'; k.lineWidth = 3; k.beginPath(); k.arc(x + 2, y + 30 + bob, 9, 0, 5); k.stroke();
    });
    g.box(30 + (W - 110) + 26, TOP, 6, LANE * 5, '#fff');
    g.text(`Plata ${g.plata}   ·   Apuesta ${g.bet}`, W / 2, H - 50, 18, '#fff');
    if (g.fase === 'apostar') g.text('Espacio para largar', W / 2, H - 24, 15, '#ffd43b');
  },
});
