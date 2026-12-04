// Corredor (Phaser, arcade): runner infinito con doble salto. Segmentos de piso con huecos, cajas, pájaros
// y monedas en arco. La velocidad sube con la distancia; los huecos nunca superan lo que permite un doble salto.
const W = 800, H = 420, PISO = H - 60;

Kit.game({
  medallas: [300, 800, 1500],
  w: W, h: H, bg: '#ffd8a8', gravity: 1800,
  controls: 'Espacio, ↑ o clic para saltar (doble salto en el aire) · ↓ para caer rápido',
  pad: [' ', 'ArrowDown'],
  scoreLabel: 'Metros',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('co-p', 30, 40, gr => { gr.fillStyle(0x7048e8); gr.fillRoundedRect(4, 10, 22, 22, 6); gr.fillStyle(0xffd8a8); gr.fillCircle(15, 8, 8); gr.fillStyle(0x222222); gr.fillRect(6, 32, 6, 8); gr.fillRect(18, 32, 6, 8); gr.fillStyle(0xe8590c); gr.fillRect(6, 0, 18, 4); });
      g.tex('co-piso', 64, 60, gr => { gr.fillStyle(0x8b5a2b); gr.fillRect(0, 0, 64, 60); gr.fillStyle(0x51cf66); gr.fillRect(0, 0, 64, 12); gr.fillStyle(0x40c057); gr.fillRect(0, 8, 64, 4); });
      g.tex('co-caja', 40, 40, gr => { gr.fillStyle(0xc98a4b); gr.fillRect(0, 0, 40, 40); gr.lineStyle(3, 0x8b5a2b); gr.strokeRect(2, 2, 36, 36); gr.lineBetween(2, 2, 38, 38); gr.lineBetween(38, 2, 2, 38); });
      g.tex('co-pajaro', 36, 24, gr => { gr.fillStyle(0x343a40); gr.fillEllipse(18, 14, 26, 14); gr.fillTriangle(8, 10, 18, 0, 22, 12); gr.fillStyle(0xfab005); gr.fillTriangle(30, 12, 36, 14, 30, 17); gr.fillStyle(0xffffff); gr.fillCircle(25, 11, 3); });
      g.tex('co-moneda', 18, 18, gr => { gr.fillStyle(0xfab005); gr.fillCircle(9, 9, 9); gr.fillStyle(0xffe066); gr.fillCircle(9, 9, 5); });
      g.cerros = [0, 1, 2].map(i => sc.add.ellipse(i * 400 + 200, PISO + 20, 520, 260, 0xf4a261, 0.5));
      g.pisos = sc.physics.add.group({ allowGravity: false, immovable: true });
      g.obs = sc.physics.add.group({ allowGravity: false, immovable: true });
      g.mon = sc.physics.add.group({ allowGravity: false });
      g.finX = 0; while (g.finX < W + 200) tramo(g, true);
      g.p = sc.physics.add.sprite(160, PISO - 40, 'co-p'); g.p.body.setSize(22, 38);
      sc.physics.add.collider(g.p, g.pisos);
      sc.physics.add.collider(g.p, g.obs, (p, o) => { if (o.texture.key === 'co-pajaro' || !p.body.touching.down) morir(g); });
      sc.physics.add.overlap(g.p, g.mon, (p, m) => { m.destroy(); g.monedas++; g.sfx('coin'); });
      g.v = 320; g.dist = 0; g.saltos = 0; g.monedas = 0; g.muerto = false; g.coyote = 0;
      sc.physics.resume();
    },
    update(g, dt) {
      if (g.muerto) return;
      const p = g.p, piso = p.body.blocked.down || p.body.touching.down;
      if (piso) { g.saltos = 0; g.coyote = 0.08; } else g.coyote -= dt;
      if (g.hit(' ', 'ArrowUp', 'w') || g.mouse.click) {
        if (g.coyote > 0 || g.saltos < 2) { const doble = g.coyote <= 0 && g.saltos >= 1; p.setVelocityY(doble ? -620 : -700); g.saltos = (g.coyote > 0 ? 1 : g.saltos + 1); g.coyote = 0; g.sfx('jump'); }
      }
      if (g.down('ArrowDown', 's') && !piso) p.setVelocityY(Math.max(p.body.velocity.y, 700));
      p.angle = piso ? 0 : p.angle + 500 * dt * (g.saltos > 1 ? 1 : 0);
      p.x = Phaser.Math.Linear(p.x, 160, 0.03);
      g.v = Math.min(700, 320 + g.dist / 15); g.dist += g.v * dt / 10;
      g.score = Math.floor(g.dist) + g.monedas * 5;
      for (const c of g.cerros) { c.x -= g.v * 0.15 * dt; if (c.x < -260) c.x += 1200; }
      g.finX -= g.v * dt;
      for (const grp of [g.pisos, g.obs, g.mon]) grp.children.iterate(o => { if (!o) return; o.setVelocityX(-g.v * (o.texture.key === 'co-pajaro' ? 1.35 : 1)); if (o.x < -80) o.destroy(); });
      while (g.finX < W + 200) tramo(g);
      if (p.y > H + 40 || p.x < -20) morir(g);
      g.hud(`Monedas ${g.monedas} · Velocidad ${Math.round(g.v)}`);
    },
  },
});

function tramo(g, inicio) {
  const sc = g.scene, n = inicio ? 6 : Phaser.Math.Between(4, 10);
  // hueco previo: con doble salto se cruzan ~3 bloques a velocidad máxima
  if (!inicio) g.finX += Phaser.Math.Between(1, Math.min(3, 1 + Math.floor(g.dist / 400))) * 64;
  const x0 = g.finX;
  for (let i = 0; i < n; i++) g.pisos.create(x0 + i * 64 + 32, PISO + 30, 'co-piso');
  g.finX += n * 64;
  if (inicio) return;
  const r = Math.random();
  if (r < 0.4 && n >= 5) { const c = g.obs.create(x0 + Phaser.Math.Between(2, n - 2) * 64, PISO - 20, 'co-caja'); if (Math.random() < 0.3 && g.dist > 300) g.obs.create(c.x, PISO - 60, 'co-caja'); }
  else if (r < 0.65 && g.dist > 150) g.obs.create(x0 + n * 32, PISO - Phaser.Math.Between(70, 110), 'co-pajaro');
  const mx = x0 + Phaser.Math.Between(0, Math.max(0, n - 4)) * 64;
  for (let i = 0; i < 5; i++) g.mon.create(mx + i * 34, PISO - 50 - Math.sin(i / 4 * Math.PI) * 70, 'co-moneda');
}
function morir(g) {
  if (g.muerto) return; g.muerto = true; g.sfx('boom'); g.scene.cameras.main.shake(250, 0.02); g.scene.physics.pause(); g.p.setTint(0xff6b6b);
  g.scene.time.delayedCall(10, () => g.over(`${Math.floor(g.dist)} metros y ${g.monedas} monedas`));
}
