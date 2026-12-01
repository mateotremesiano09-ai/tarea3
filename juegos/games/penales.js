// Penales (Phaser): apuntás con el mouse dentro del arco, fijás la potencia con una barra que oscila
// y el arquero se tira. Tiros fuertes son más difíciles de atajar pero se pueden ir afuera. 10 tiros.
const W = 640, H = 480, ARCO = { x: 170, y: 90, w: 300, h: 130 };

Kit.game({
  w: W, h: H, bg: '#3f9b3f',
  controls: 'Mové el mouse para apuntar, clic para fijar dirección y clic de nuevo para la potencia',
  scoreLabel: 'Goles',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('pn-pel', 28, 28, gr => { gr.fillStyle(0xffffff); gr.fillCircle(14, 14, 14); gr.fillStyle(0x222222); gr.fillCircle(14, 14, 5); gr.fillCircle(5, 9, 3); gr.fillCircle(23, 9, 3); gr.fillCircle(8, 23, 3); gr.fillCircle(20, 23, 3); });
      g.tex('pn-arq', 60, 90, gr => { gr.fillStyle(0xffd43b); gr.fillRoundedRect(10, 24, 40, 46, 10); gr.fillStyle(0xffd8a8); gr.fillCircle(30, 14, 13); gr.fillStyle(0x222222); gr.fillRect(14, 70, 12, 20); gr.fillRect(34, 70, 12, 20); gr.fillStyle(0x2f9e44); gr.fillRect(0, 26, 12, 12); gr.fillRect(48, 26, 12, 12); });
      const fondo = sc.add.graphics();
      for (let i = 0; i < 10; i++) fondo.fillStyle(i % 2 ? 0x3f9b3f : 0x46a846).fillRect(0, 220 + i * 26, W, 26);
      fondo.fillStyle(0x2b3a6e).fillRect(0, 0, W, 90);
      for (let i = 0; i < 60; i++) fondo.fillStyle(Phaser.Display.Color.HSVToRGB(Math.random(), 0.5, 0.9).color).fillCircle(Math.random() * W, 20 + Math.random() * 60, 4);
      fondo.fillStyle(0xffffff, 0.15).fillRect(ARCO.x, ARCO.y, ARCO.w, ARCO.h);
      fondo.lineStyle(1, 0xffffff, 0.35);
      for (let x = ARCO.x; x <= ARCO.x + ARCO.w; x += 15) fondo.lineBetween(x, ARCO.y, x, ARCO.y + ARCO.h);
      for (let y = ARCO.y; y <= ARCO.y + ARCO.h; y += 15) fondo.lineBetween(ARCO.x, y, ARCO.x + ARCO.w, y);
      fondo.lineStyle(8, 0xffffff).strokeRect(ARCO.x, ARCO.y, ARCO.w, ARCO.h + 4);
      fondo.lineStyle(3, 0xffffff, 0.8).strokeRect(90, 220, 460, 100).lineBetween(0, 220, W, 220);
      g.arq = sc.add.image(W / 2, ARCO.y + ARCO.h - 45, 'pn-arq');
      g.pel = sc.add.image(W / 2, 400, 'pn-pel').setScale(1.4);
      g.mira = sc.add.circle(0, 0, 12).setStrokeStyle(3, 0xff4d4d);
      g.barra = sc.add.graphics(); g.txt = sc.add.text(W / 2, 450, '', { fontFamily: 'system-ui', fontSize: '18px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5);
      g.tiros = 0; g.fase = 'apuntar'; g.pot = 0; g.potDir = 1; g.hist = [];
    },
    update(g, dt) {
      const sc = this;
      g.barra.clear();
      if (g.fase === 'apuntar') {
        g.ax = Phaser.Math.Clamp(g.mouse.x, ARCO.x - 40, ARCO.x + ARCO.w + 40); g.ay = Phaser.Math.Clamp(g.mouse.y, ARCO.y - 30, ARCO.y + ARCO.h);
        g.mira.setPosition(g.ax, g.ay).setVisible(true); g.txt.setText(`Tiro ${g.tiros + 1} de 10 · Apuntá y hacé clic`);
        if (g.mouse.click) { g.fase = 'potencia'; g.pot = 0; g.sfx('click'); }
      } else if (g.fase === 'potencia') {
        g.pot += g.potDir * dt * (1.4 + g.tiros * 0.08); if (g.pot >= 1) { g.pot = 1; g.potDir = -1; } if (g.pot <= 0) { g.pot = 0; g.potDir = 1; }
        g.barra.fillStyle(0x000000, 0.5).fillRect(W - 60, 250, 24, 180).fillStyle(g.pot > 0.85 ? 0xff4d4d : g.pot > 0.5 ? 0xffd43b : 0x51cf66).fillRect(W - 60, 430 - 180 * g.pot, 24, 180 * g.pot);
        g.txt.setText('Clic para fijar la potencia');
        if (g.mouse.click) patear(g, sc);
      }
    },
  },
});

function patear(g, sc) {
  g.fase = 'vuelo'; g.sfx('jump'); g.mira.setVisible(false);
  // desvío: más potencia = más imprecisión
  const err = 8 + g.pot * g.pot * 55;
  const tx = g.ax + Phaser.Math.FloatBetween(-err, err), ty = g.ay + Phaser.Math.FloatBetween(-err, err * 0.6);
  // el arquero "lee" tus tiros anteriores y adivina un lado
  const izq = g.hist.filter(x => x < W / 2).length, der = g.hist.length - izq;
  const adivina = Math.random() < 0.3 + g.tiros * 0.03 ? tx : Math.random() < 0.5 + (izq - der) * 0.08 ? ARCO.x + 70 : ARCO.x + ARCO.w - 70;
  const ax = Phaser.Math.Clamp(adivina + Phaser.Math.FloatBetween(-30, 30), ARCO.x + 30, ARCO.x + ARCO.w - 30);
  const dur = 650 - g.pot * 330, reaccion = 160 + (1 - g.pot) * 0;
  g.hist.push(tx);
  sc.time.delayedCall(reaccion, () => sc.tweens.add({ targets: g.arq, x: ax, y: ARCO.y + ARCO.h - 45 - (ty < ARCO.y + 60 ? 30 : 0), angle: (ax - W / 2) * 0.25, duration: dur - reaccion + 60 }));
  sc.tweens.add({
    targets: g.pel, x: tx, y: ty, scale: 0.7, duration: dur, ease: 'Quad.easeOut',
    onComplete: () => {
      const adentro = tx > ARCO.x + 6 && tx < ARCO.x + ARCO.w - 6 && ty > ARCO.y + 6;
      const alcance = 50 + (1 - g.pot) * 35, ataja = Math.abs(g.arq.x - tx) < alcance && Math.abs((g.arq.y - 10) - ty) < 70;
      let msg;
      if (!adentro) { msg = 'Afuera'; g.sfx('bad'); }
      else if (ataja) { msg = '¡Atajó!'; g.sfx('hit'); }
      else { msg = '¡GOOOL!'; g.add(1); g.sfx('win'); sc.cameras.main.flash(200, 255, 255, 255); }
      g.txt.setText(msg); g.tiros++;
      sc.time.delayedCall(1200, () => {
        if (g.tiros >= 10) return g.score >= 7 ? g.win(`${g.score} goles de 10`) : g.over(`${g.score} goles de 10 (necesitabas 7)`);
        g.pel.setPosition(W / 2, 400).setScale(1.4); g.arq.setPosition(W / 2, ARCO.y + ARCO.h - 45).setAngle(0); g.fase = 'apuntar';
        g.hud(`Tiros ${g.tiros}/10`);
      });
    },
  });
}
