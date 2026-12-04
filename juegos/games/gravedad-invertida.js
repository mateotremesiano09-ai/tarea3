// Gravedad Invertida (Phaser, arcade): la gravedad del jugador se da vuelta con un toque (solo apoyado).
// Obstáculos en piso y techo que se mueven hacia la izquierda; la velocidad sube con la distancia.
const W = 760, H = 400, TOP = 40, BOT = H - 40, G = 2200;

Kit.game({
  medallas: [200, 500, 1000],
  w: W, h: H, bg: '#14102a',
  controls: 'Espacio, ↑ o clic para invertir la gravedad. Esquivá los pinchos y juntá cristales.',
  pad: [' '],
  scoreLabel: 'Metros',
  phaser: {
    create(g) {
      const sc = this;
      sc.physics.resume(); // por si la partida anterior terminó con la física pausada
      g.tex('gi-p', 26, 26, gr => { gr.fillStyle(0x3bc9db); gr.fillRoundedRect(0, 0, 26, 26, 6); gr.fillStyle(0x0b3d4a); gr.fillRect(15, 7, 5, 5); gr.fillStyle(0xffffff, 0.4); gr.fillRect(3, 3, 20, 4); });
      g.tex('gi-pincho', 32, 20, gr => { gr.fillStyle(0xff4d6d); gr.fillTriangle(0, 20, 8, 0, 16, 20); gr.fillTriangle(16, 20, 24, 0, 32, 20); });
      g.tex('gi-bloque', 40, 40, gr => { gr.fillStyle(0x5f3dc4); gr.fillRect(0, 0, 40, 40); gr.lineStyle(3, 0x9775fa); gr.strokeRect(2, 2, 36, 36); });
      g.tex('gi-cristal', 18, 24, gr => { gr.fillStyle(0xffd43b); gr.fillTriangle(9, 0, 18, 12, 9, 24); gr.fillTriangle(9, 0, 0, 12, 9, 24); });
      const fondo = sc.add.graphics();
      fondo.fillStyle(0x2b2060).fillRect(0, 0, W, TOP).fillRect(0, BOT, W, H - BOT);
      g.estrellas = Array.from({ length: 40 }, () => sc.add.circle(Phaser.Math.Between(0, W), Phaser.Math.Between(TOP, BOT), Phaser.Math.Between(1, 2), 0xffffff, 0.5));
      const piso = sc.add.rectangle(W / 2, BOT + 20, W * 2, 40).setVisible(false), techo = sc.add.rectangle(W / 2, TOP - 20, W * 2, 40).setVisible(false);
      sc.physics.add.existing(piso, true); sc.physics.add.existing(techo, true);
      g.p = sc.physics.add.sprite(160, BOT - 14, 'gi-p'); g.p.body.setGravityY(G); g.p.body.setSize(22, 22);
      g.obs = sc.physics.add.group({ allowGravity: false, immovable: true }); g.cris = sc.physics.add.group({ allowGravity: false });
      sc.physics.add.collider(g.p, [piso, techo]);
      sc.physics.add.collider(g.p, g.obs, (p, o) => { if (o.mata || p.body.touching.right) morir(g); });
      sc.physics.add.overlap(g.p, g.cris, (p, c) => { c.destroy(); g.cristales++; g.sfx('coin'); });
      g.arriba = false; g.v = 300; g.dist = 0; g.prox = 0.5; g.cristales = 0; g.muerto = false;
    },
    update(g, dt) {
      if (g.muerto) return;
      const p = g.p, apoyado = g.arriba ? p.body.blocked.up || p.body.touching.up : p.body.blocked.down || p.body.touching.down;
      if ((g.hit(' ', 'ArrowUp', 'w') || g.mouse.click) && apoyado) { g.arriba = !g.arriba; p.body.setGravityY(g.arriba ? -G - this.physics.world.gravity.y : G); p.setFlipY(g.arriba); g.sfx('jump'); }
      p.angle += (g.arriba ? -1 : 1) * (apoyado ? 0 : 400) * dt; if (apoyado) p.angle = 0;
      p.x = Phaser.Math.Linear(p.x, 160, 0.05);
      g.v = 300 + Math.min(400, g.dist / 8);
      g.dist += g.v * dt / 10; g.score = Math.floor(g.dist) + g.cristales * 10;
      for (const e of g.estrellas) { e.x -= g.v * dt * 0.2 * (e.radius); if (e.x < 0) e.x = W; }
      if ((g.prox -= dt * g.v / 300) <= 0) {
        g.prox = Phaser.Math.FloatBetween(0.55, 1.1);
        const tipo = Phaser.Math.Between(0, 3), x = W + 40;
        if (tipo <= 1) { // pinchos en piso o techo
          const techo = tipo === 1, n = Phaser.Math.Between(1, 3);
          for (let i = 0; i < n; i++) { const o = g.obs.create(x + i * 32, techo ? TOP + 10 : BOT - 10, 'gi-pincho').setFlipY(techo); o.mata = true; o.body.setSize(24, 12); }
          g.cris.create(x + n * 16, techo ? BOT - 60 : TOP + 60, 'gi-cristal');
        } else if (tipo === 2) { // columna desde un lado, hay que ir por el otro
          const techo = Math.random() < 0.5, alto = Phaser.Math.Between(2, 4);
          for (let i = 0; i < alto; i++) g.obs.create(x, techo ? TOP + 20 + i * 40 : BOT - 20 - i * 40, 'gi-bloque');
        } else { // bloque flotante en el medio con pinchos
          const o = g.obs.create(x, (TOP + BOT) / 2, 'gi-bloque'); o.setScale(1.5);
          g.cris.create(x + 80, Math.random() < 0.5 ? TOP + 30 : BOT - 30, 'gi-cristal');
        }
      }
      g.obs.children.iterate(o => { if (!o) return; o.setVelocityX(-g.v); if (o.x < -60) o.destroy(); });
      g.cris.children.iterate(c => { if (!c) return; c.setVelocityX(-g.v); c.angle += 120 * dt; if (c.x < -30) c.destroy(); });
      if (p.x < -20 || p.y < 0 || p.y > H) morir(g);
      g.hud(`Cristales ${g.cristales} · Velocidad ${Math.round(g.v)}`);
    },
  },
});

function morir(g) {
  if (g.muerto) return; g.muerto = true; g.sfx('boom'); g.scene.cameras.main.shake(250, 0.02);
  g.p.setTint(0xff4d6d); g.scene.physics.pause();
  g.scene.time.delayedCall(10, () => g.over(`${Math.floor(g.dist)} metros y ${g.cristales} cristales`));
}
