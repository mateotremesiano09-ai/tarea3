// Básquet (Phaser, arcade): la pelota rebota contra los "fierros" del aro (cuerpos circulares estáticos).
// Cuenta el doble si entra limpia (sin tocar el aro). 5 fallos y se termina. El aro se mueve a partir de 5 puntos.
const W = 480, H = 680, GRAV = 1100;

Kit.game({
  w: W, h: H, bg: '#1d2340', gravity: GRAV,
  controls: 'Arrastrá desde la pelota hacia atrás y soltá para tirar. Entrar limpio vale doble.',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('bq-pel', 40, 40, gr => { gr.fillStyle(0xf76707); gr.fillCircle(20, 20, 20); gr.lineStyle(2, 0x5a2a00); gr.strokeCircle(20, 20, 19); gr.lineBetween(20, 1, 20, 39); gr.lineBetween(1, 20, 39, 20); gr.beginPath(); gr.arc(4, 20, 14, -1, 1); gr.strokePath(); gr.beginPath(); gr.arc(36, 20, 14, 2.14, 4.14); gr.strokePath(); });
      g.tex('bq-fierro', 12, 12, gr => { gr.fillStyle(0xff4d4d); gr.fillCircle(6, 6, 6); });
      g.tex('bq-tablero', 120, 80, gr => { gr.fillStyle(0xffffff, 0.92); gr.fillRect(0, 0, 120, 80); gr.lineStyle(3, 0xe03131); gr.strokeRect(36, 34, 48, 34); gr.strokeRect(2, 2, 116, 76); });
      g.tex('bq-red', 80, 50, gr => { gr.lineStyle(2, 0xffffff, 0.8); for (let i = 0; i <= 6; i++) gr.lineBetween(i * 13, 0, 20 + i * 6.6, 50); for (let j = 1; j < 4; j++) gr.lineBetween(j * 5, j * 12, 80 - j * 5, j * 12); });
      const fondo = sc.add.graphics(); // gimnasio: pared con degradado y franjas, piso de tablas
      fondo.fillGradientStyle(0x22305e, 0x22305e, 0x3b2f5c, 0x3b2f5c).fillRect(0, 0, W, H - 40);
      for (let y = 60; y < H - 60; y += 90) fondo.fillStyle(0xffffff, 0.04).fillRect(0, y, W, 30);
      fondo.fillStyle(0xc98a4b).fillRect(0, H - 40, W, 40);
      for (let x = 0; x < W; x += 60) fondo.fillStyle(0xa86f38).fillRect(x, H - 40, 2, 40);
      fondo.fillStyle(0xffffff, 0.6).fillRect(0, H - 40, W, 3);
      sc.physics.world.setBounds(0, 0, W, H - 40); // el piso de madera es el borde inferior
      g.aro = { x: W / 2, y: 220, ancho: 76 };
      g.tablero = sc.add.image(0, 0, 'bq-tablero'); g.red = sc.add.image(0, 0, 'bq-red').setOrigin(0.5, 0);
      g.fierros = sc.physics.add.staticGroup();
      g.f1 = g.fierros.create(0, 0, 'bq-fierro'); g.f2 = g.fierros.create(0, 0, 'bq-fierro');
      g.fierros.children.iterate(f => f.body.setCircle(6));
      g.pel = sc.physics.add.image(W / 2, H - 120, 'bq-pel'); g.pel.body.setCircle(20).setBounce(0.55).setCollideWorldBounds(true).setAllowGravity(false);
      g.pel.body.onWorldBounds = true;
      sc.physics.add.collider(g.pel, g.fierros, () => { g.toco = true; g.sfx('click'); });
      g.guia = sc.add.graphics(); g.fallos = 0; g.listo = true; g.dir = 1;
      colocarAro(g);
    },
    update(g, dt) {
      const sc = this, p = g.pel;
      if (g.score >= 5) { g.aro.x += g.dir * (40 + g.score * 4) * dt; if (g.aro.x < 110 || g.aro.x > W - 110) g.dir *= -1; colocarAro(g); }
      g.guia.clear();
      if (g.listo) {
        if (g.mouse.click && Phaser.Math.Distance.Between(g.mouse.x, g.mouse.y, p.x, p.y) < 60) g.tirando = true;
        if (g.tirando) {
          const dx = p.x - g.mouse.x, dy = p.y - g.mouse.y, d = Math.min(160, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
          const vx = Math.cos(a) * d * 6.2, vy = Math.sin(a) * d * 6.2;
          let x = p.x, y = p.y, sx = vx, sy = vy;
          for (let i = 0; i < 26; i++) { const h = 0.025; sy += GRAV * h; x += sx * h; y += sy * h; g.guia.fillStyle(0xffffff, 0.6 - i * 0.02).fillCircle(x, y, 3); }
          if (!g.mouse.down) {
            g.tirando = false; if (d < 15) return;
            g.listo = false; g.toco = false; g.paso = false; g.sfx('jump');
            p.body.setAllowGravity(true); p.setVelocity(vx, vy); p.setAngularVelocity(vx * 0.5);
          }
        }
      } else {
        // canasta: la pelota baja cruzando la línea del aro entre los dos fierros
        if (!g.paso && p.body.velocity.y > 0 && Math.abs(p.y - g.aro.y) < 12 && Math.abs(p.x - g.aro.x) < g.aro.ancho / 2 - 12) {
          g.paso = true; const pts = g.toco ? 1 : 2; g.add(pts); g.sfx(pts === 2 ? 'win' : 'coin');
          const t = sc.add.text(g.aro.x, g.aro.y - 40, pts === 2 ? '¡Limpia! +2' : '+1', { fontFamily: 'system-ui', fontSize: '24px', fontStyle: 'bold', color: '#ffd43b' }).setOrigin(0.5);
          sc.tweens.add({ targets: t, y: t.y - 50, alpha: 0, duration: 900, onComplete: () => t.destroy() });
          sc.tweens.add({ targets: g.red, scaleY: 1.25, yoyo: true, duration: 120 });
        }
        const quieta = p.body.blocked.down && Math.abs(p.body.velocity.y) < 30;
        if (quieta || p.y > H + 40) {
          if (!g.paso) { g.fallos++; g.sfx('bad'); if (g.fallos >= 5) return g.over(`${g.score} puntos`); }
          g.listo = true; p.body.setAllowGravity(false); p.setVelocity(0, 0); p.setAngularVelocity(0); p.setRotation(0);
          p.setPosition(Phaser.Math.Between(90, W - 90), H - 120);
        }
      }
      g.hud(`Fallos ${g.fallos}/5`);
    },
  },
});

function colocarAro(g) {
  const { x, y, ancho } = g.aro;
  g.tablero.setPosition(x, y - 50); g.red.setPosition(x, y);
  g.f1.setPosition(x - ancho / 2, y).refreshBody(); g.f2.setPosition(x + ancho / 2, y).refreshBody();
  g.f1.body.setCircle(6); g.f2.body.setCircle(6);
}
