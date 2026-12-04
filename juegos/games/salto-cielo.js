// Salto al Cielo (Phaser): plataformas de una sola vía (solo chocan desde arriba). Tipos: normal, móvil,
// frágil (se rompe sin impulsarte) y resorte (súper salto). La cámara solo sube.
const W = 400, H = 640;

Kit.game({
  medallas: [100, 300, 600],
  w: W, h: H, bg: '#cfe8ff', gravity: 900,
  controls: '← → o mové el mouse. Si salís por un costado, aparecés del otro lado.',
  pad: ['ArrowLeft', 'ArrowRight'],
  scoreLabel: 'Altura',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('sc-p', 34, 36, gr => { gr.fillStyle(0x51cf66); gr.fillRoundedRect(0, 4, 34, 32, 12); gr.fillStyle(0xffffff); gr.fillCircle(11, 15, 6); gr.fillCircle(23, 15, 6); gr.fillStyle(0x000000); gr.fillCircle(12, 16, 3); gr.fillCircle(24, 16, 3); gr.fillStyle(0x2b8a3e); gr.fillRect(6, 0, 22, 6); });
      for (const [k, c] of [['n', 0x8d6e63], ['m', 0x4dabf7], ['f', 0xd9b38c], ['r', 0x8d6e63]]) g.tex('sc-' + k, 64, 14, gr => { gr.fillStyle(c); gr.fillRoundedRect(0, 0, 64, 14, 7); if (k === 'f') { gr.fillStyle(0x7a5a3a); gr.fillRect(20, 0, 3, 14); gr.fillRect(42, 0, 3, 14); } gr.fillStyle(0xffffff, 0.3); gr.fillRect(6, 2, 52, 3); });
      g.tex('sc-res', 22, 14, gr => { gr.fillStyle(0xadb5bd); gr.fillRect(0, 10, 22, 4); gr.lineStyle(3, 0x868e96); gr.strokeRect(5, 0, 12, 10); });
      sc.physics.world.setBounds(-1000, -1e7, W + 2000, 2e7);
      g.plats = sc.physics.add.group({ allowGravity: false, immovable: true });
      g.altoMax = H; g.techo = H - 20;
      while (g.techo > -H) nuevaPlat(g, true);
      g.p = sc.physics.add.sprite(W / 2, H - 80, 'sc-p').setVelocityY(-600);
      g.p.body.setSize(26, 30).setOffset(4, 6);
      sc.physics.add.collider(g.p, g.plats, (p, pl) => {
        if (!p.body.touching.down) return;
        if (pl.tipo === 'f') { g.sfx('bad'); pl.body.enable = false; sc.tweens.add({ targets: pl, y: pl.y + 200, alpha: 0, angle: 30, duration: 500, onComplete: () => pl.destroy() }); return; }
        const res = pl.tipo === 'r'; p.setVelocityY(res ? -1150 : -640); g.sfx(res ? 'power' : 'jump');
        if (res) sc.tweens.add({ targets: pl.res, scaleY: 1.8, yoyo: true, duration: 120 });
      }, (p, pl) => p.body.velocity.y > 0 && p.body.bottom <= pl.body.top + 12);
      sc.cameras.main.setScroll(0, 0);
      g.camY = 0; g.inicio = g.p.y;
    },
    update(g, dt) {
      const sc = this, p = g.p;
      let vx = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0);
      if (!vx && g.mouse.x) { const mx = g.mouse.x; vx = Phaser.Math.Clamp((mx - p.x) / 60, -1, 1); }
      p.setVelocityX(vx * 340); if (vx) p.setFlipX(vx < 0);
      if (p.x < -17) p.x = W + 17; if (p.x > W + 17) p.x = -17;
      // la cámara sigue hacia arriba, nunca baja
      g.camY = Math.min(g.camY, p.y - H * 0.45); sc.cameras.main.scrollY = g.camY;
      g.score = Math.max(g.score, Math.floor((g.inicio - p.y) / 10));
      while (g.techo > g.camY - 100) nuevaPlat(g);
      g.plats.children.iterate(pl => {
        if (!pl) return;
        if (pl.tipo === 'm') { if (pl.x < 40) pl.dir = 1; if (pl.x > W - 40) pl.dir = -1; pl.setVelocityX(pl.dir * 90); }
        if (pl.res) pl.res.x = pl.x;
        if (pl.y > g.camY + H + 50) { if (pl.res) pl.res.destroy(); pl.destroy(); }
      });
      if (p.y > g.camY + H + 40) { g.sfx('lose'); g.over(`Subiste ${g.score} metros`); }
      g.hud('');
    },
  },
});

function nuevaPlat(g, inicial) {
  const alt = (g.inicioAlt ?? 0) + (H - g.techo), dif = Math.min(1, alt / 6000);
  const r = Math.random();
  const tipo = inicial && g.techo > H - 200 ? 'n' : r < 0.08 + dif * 0.1 ? 'r' : r < 0.2 + dif * 0.2 ? 'f' : r < 0.32 + dif * 0.25 ? 'm' : 'n';
  const x = tipo === 'n' && inicial && g.techo > H - 100 ? W / 2 : Phaser.Math.Between(40, W - 40);
  const pl = g.plats.create(x, g.techo, 'sc-' + tipo); pl.tipo = tipo; pl.dir = Math.random() < 0.5 ? -1 : 1;
  if (tipo === 'r') { pl.res = g.scene.add.image(x, g.techo - 13, 'sc-res').setOrigin(0.5, 1); pl.res.y = g.techo - 7; }
  // la distancia vertical máxima siempre es saltable (salto normal ≈ 225 px)
  g.techo -= Phaser.Math.Between(55, 70 + dif * 80) + (tipo === 'f' ? 0 : 0);
}
