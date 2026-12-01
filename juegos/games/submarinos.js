// Submarinos (Phaser): cargas de profundidad que se hunden y explotan al tocar un submarino o al llegar al fondo.
// Los submarinos más profundos valen más; algunos sueltan minas que suben. Máximo 3 cargas en el agua.
const W = 720, H = 520, MAR = 110;

Kit.game({
  w: W, h: H, bg: '#0b3d6b',
  controls: '← → mover el barco · Espacio o clic soltar carga · Esquivá las minas que suben',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  phaser: {
    create(g) {
      const sc = this;
      g.tex('sb-barco', 90, 36, gr => { gr.fillStyle(0x868e96); gr.fillTriangle(0, 14, 90, 14, 80, 36); gr.fillRect(0, 14, 80, 22); gr.fillStyle(0xdee2e6); gr.fillRect(30, 0, 30, 16); gr.fillStyle(0x343a40); gr.fillRect(36, 4, 6, 6); gr.fillRect(48, 4, 6, 6); });
      g.tex('sb-sub', 70, 26, gr => { gr.fillStyle(0x495057); gr.fillEllipse(35, 16, 70, 20); gr.fillRect(26, 0, 16, 10); gr.fillStyle(0xffd43b); gr.fillCircle(20, 16, 3); gr.fillCircle(35, 16, 3); gr.fillCircle(50, 16, 3); });
      g.tex('sb-sub2', 80, 30, gr => { gr.fillStyle(0x7a2e2e); gr.fillEllipse(40, 18, 80, 24); gr.fillRect(30, 0, 18, 12); gr.fillStyle(0xff8787); gr.fillCircle(22, 18, 3); gr.fillCircle(40, 18, 3); gr.fillCircle(58, 18, 3); });
      g.tex('sb-carga', 16, 20, gr => { gr.fillStyle(0x212529); gr.fillRoundedRect(0, 0, 16, 20, 5); gr.fillStyle(0xadb5bd); gr.fillRect(0, 6, 16, 3); });
      g.tex('sb-mina', 20, 20, gr => { gr.fillStyle(0xc92a2a); gr.fillCircle(10, 10, 7); gr.fillStyle(0x7a1f1f); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; gr.fillCircle(10 + Math.cos(a) * 8, 10 + Math.sin(a) * 8, 2.5); } });
      const fondo = sc.add.graphics();
      fondo.fillGradientStyle(0x7ec8ff, 0x7ec8ff, 0xbfe6ff, 0xbfe6ff).fillRect(0, 0, W, MAR);
      fondo.fillGradientStyle(0x1971c2, 0x1971c2, 0x06213d, 0x06213d).fillRect(0, MAR, W, H - MAR);
      fondo.fillStyle(0x5c4a2a).fillRect(0, H - 18, W, 18);
      g.olas = sc.add.graphics();
      g.barco = sc.add.image(W / 2, MAR - 14, 'sb-barco');
      g.cargas = sc.physics.add.group(); g.subs = sc.physics.add.group(); g.minas = sc.physics.add.group();
      sc.physics.add.overlap(g.cargas, g.subs, (c, s) => { explotar(g, c.x, c.y); c.destroy(); g.add(s.pts); flotar(g, s.x, s.y, '+' + s.pts); g.sfx('boom'); s.destroy(); });
      sc.physics.add.overlap(g.cargas, g.minas, (c, m) => { explotar(g, m.x, m.y); c.destroy(); m.destroy(); g.add(5); });
      g.vidas = 3; g.spawn = 1; g.inv = 0; g.ola = 1; g.hundidos = 0;
    },
    update(g, dt) {
      const sc = this;
      if (g.down('ArrowLeft', 'a')) g.barco.x -= 220 * dt;
      if (g.down('ArrowRight', 'd')) g.barco.x += 220 * dt;
      g.barco.x = Phaser.Math.Clamp(g.barco.x, 50, W - 50);
      g.barco.y = MAR - 14 + Math.sin(g.t * 2) * 2; g.barco.rotation = Math.sin(g.t * 1.6) * 0.03;
      if ((g.hit(' ') || g.mouse.click) && g.cargas.countActive() < 3) { const c = g.cargas.create(g.barco.x, MAR + 6, 'sb-carga'); c.setVelocityY(90); g.sfx('click'); }
      g.cargas.children.iterate(c => { if (c && c.y > H - 24) { explotar(g, c.x, c.y); c.destroy(); } });
      if ((g.spawn -= dt) <= 0) {
        g.spawn = Math.max(0.6, 2.2 - g.t / 60);
        const prof = Phaser.Math.Between(MAR + 60, H - 50), izq = Math.random() < 0.5, malo = Math.random() < 0.15 + g.t / 400;
        const s = g.subs.create(izq ? -40 : W + 40, prof, malo ? 'sb-sub2' : 'sb-sub');
        s.setVelocityX((izq ? 1 : -1) * Phaser.Math.Between(50, 90 + g.t)); s.setFlipX(!izq);
        s.pts = Math.round((prof - MAR) / 10) * (malo ? 2 : 1); s.malo = malo; s.tiro = Phaser.Math.FloatBetween(1, 3);
      }
      g.subs.children.iterate(s => {
        if (!s) return;
        if (s.x < -60 || s.x > W + 60) return s.destroy();
        if (s.malo && (s.tiro -= dt) <= 0) { s.tiro = Phaser.Math.FloatBetween(2.5, 4); const m = g.minas.create(s.x, s.y - 14, 'sb-mina'); m.setVelocityY(-Phaser.Math.Between(50, 80)); }
      });
      g.inv -= dt; g.barco.setAlpha(g.inv > 0 && Math.floor(g.inv * 10) % 2 ? 0.4 : 1);
      g.minas.children.iterate(m => {
        if (!m) return;
        m.x += Math.sin(g.t * 3 + m.y) * 0.4;
        if (m.y < MAR) {
          if (Math.abs(m.x - g.barco.x) < 45 && g.inv <= 0) {
            g.vidas--; g.inv = 1.5; explotar(g, m.x, m.y); sc.cameras.main.shake(250, 0.015); g.sfx('hit');
            if (g.vidas <= 0) g.over(`Hundiste submarinos por ${g.score} puntos`);
          }
          m.destroy();
        }
      });
      g.olas.clear().fillStyle(0x4dabf7, 0.6);
      for (let x = 0; x < W; x += 30) g.olas.fillCircle(x + (g.t * 40) % 30, MAR + 2 + Math.sin(x / 40 + g.t * 3) * 2, 12);
      g.hud(`Vidas ${g.vidas} · Cargas ${3 - g.cargas.countActive()}/3`);
    },
  },
});

function explotar(g, x, y) {
  const c = g.scene.add.circle(x, y, 8, 0xffffff, 0.8);
  g.scene.tweens.add({ targets: c, radius: 40, alpha: 0, duration: 400, onComplete: () => c.destroy() });
  for (let i = 0; i < 6; i++) { const b = g.scene.add.circle(x + Phaser.Math.Between(-10, 10), y, Phaser.Math.Between(2, 5), 0xbfe6ff, 0.7); g.scene.tweens.add({ targets: b, y: MAR, alpha: 0, duration: 1500 + Math.random() * 800, onComplete: () => b.destroy() }); }
}
function flotar(g, x, y, t) { const o = g.scene.add.text(x, y, t, { fontFamily: 'system-ui', fontSize: '18px', fontStyle: 'bold', color: '#ffd43b' }).setOrigin(0.5); g.scene.tweens.add({ targets: o, y: y - 40, alpha: 0, duration: 900, onComplete: () => o.destroy() }); }
