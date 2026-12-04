// Nave Vertical (Phaser): oleadas con patrones (zigzag, picada, tiradores), mejoras de disparo y escudo,
// y un jefe cada 45 segundos con barra de vida y patrones de balas.
const W = 480, H = 640;

Kit.game({
  medallas: [500, 1500, 3000],
  w: W, h: H, bg: '#05060f', fondoEsc: 3, fondoVel: [0, -25],
  controls: 'Flechas / WASD moverse · Espacio disparar (mantener) · Juntá P (mejor disparo) y S (escudo)',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', ' '],
  phaser: {
    create(g) {
      const sc = this;
      g.tex('nv-nave', 34, 34, gr => { gr.fillStyle(0x7fd4ff); gr.fillTriangle(17, 0, 0, 30, 34, 30); gr.fillStyle(0x2b5bd7); gr.fillTriangle(17, 10, 8, 30, 26, 30); gr.fillStyle(0xff9a3c); gr.fillRect(12, 30, 10, 4); });
      g.tex('nv-bala', 6, 14, gr => { gr.fillStyle(0xfff36e); gr.fillRoundedRect(0, 0, 6, 14, 3); });
      g.tex('nv-ebala', 10, 10, gr => { gr.fillStyle(0xff4d6d); gr.fillCircle(5, 5, 5); gr.fillStyle(0xffffff); gr.fillCircle(5, 5, 2); });
      g.tex('nv-e1', 30, 26, gr => { gr.fillStyle(0xff6b6b); gr.fillTriangle(0, 0, 30, 0, 15, 26); gr.fillStyle(0x111111); gr.fillCircle(15, 8, 4); });
      g.tex('nv-e2', 32, 28, gr => { gr.fillStyle(0xb46bff); gr.fillRoundedRect(0, 0, 32, 20, 8); gr.fillRect(4, 18, 6, 10); gr.fillRect(22, 18, 6, 10); });
      g.tex('nv-e3', 28, 28, gr => { gr.fillStyle(0x4ad991); gr.fillCircle(14, 14, 14); gr.fillStyle(0x0b3d20); gr.fillCircle(14, 14, 6); });
      g.tex('nv-jefe', 160, 90, gr => { gr.fillStyle(0x5a2a7a); gr.fillRoundedRect(0, 10, 160, 60, 20); gr.fillStyle(0x9b5cff); gr.fillRoundedRect(30, 0, 100, 40, 16); gr.fillStyle(0xff4d6d); gr.fillCircle(80, 50, 14); gr.fillStyle(0x3a1a50); gr.fillRect(10, 60, 20, 30); gr.fillRect(130, 60, 20, 30); });
      g.tex('nv-P', 22, 22, gr => { gr.fillStyle(0xffd23d); gr.fillRoundedRect(0, 0, 22, 22, 6); gr.fillStyle(0x553300); gr.fillRect(7, 5, 3, 12); gr.fillRect(7, 5, 8, 3); gr.fillRect(13, 5, 3, 7); gr.fillRect(7, 10, 8, 3); });
      g.tex('nv-S', 22, 22, gr => { gr.fillStyle(0x3dd0ff); gr.fillRoundedRect(0, 0, 22, 22, 6); gr.fillStyle(0x003344); gr.fillRect(6, 5, 10, 3); gr.fillRect(6, 5, 3, 7); gr.fillRect(6, 10, 10, 3); gr.fillRect(13, 10, 3, 7); gr.fillRect(6, 14, 10, 3); });
      g.tex('nv-est', 64, 64, gr => { for (let i = 0; i < 18; i++) { gr.fillStyle(0xffffff, Math.random() * 0.8 + 0.2); gr.fillRect(Math.random() * 64, Math.random() * 64, 1.5, 1.5); } });
      g.fondo = [sc.add.tileSprite(W / 2, H / 2, W, H, 'nv-est'), sc.add.tileSprite(W / 2, H / 2, W, H, 'nv-est').setScale(1.6).setAlpha(0.6)];
      g.p = sc.physics.add.sprite(W / 2, H - 70, 'nv-nave').setCollideWorldBounds(true);
      g.p.body.setSize(14, 18);
      g.balas = sc.physics.add.group(); g.ebalas = sc.physics.add.group(); g.enem = sc.physics.add.group(); g.items = sc.physics.add.group();
      g.vidas = 3; g.nivelDisparo = 1; g.escudo = 0; g.cool = 0; g.inv = 0; g.spawn = 1; g.jefe = null; g.proxJefe = 45;
      g.escudoG = sc.add.circle(0, 0, 26).setStrokeStyle(3, 0x3dd0ff).setVisible(false);
      g.barra = sc.add.rectangle(W / 2, 14, W - 40, 8, 0xff4d6d).setVisible(false);
      sc.physics.add.overlap(g.balas, g.enem, (b, e) => {
        b.destroy(); e.hp--; e.setTintFill(0xffffff); sc.time.delayedCall(50, () => e.active && e.clearTint());
        if (e.hp > 0) return;
        g.add(e.pts); g.sfx('boom'); explosion(sc, e.x, e.y);
        if (Math.random() < 0.08) g.items.create(e.x, e.y, Math.random() < 0.6 ? 'nv-P' : 'nv-S').setVelocityY(110).tipo = 'x';
        if (e === g.jefe) { g.jefe = null; g.barra.setVisible(false); g.add(1000); g.sfx('win'); g.proxJefe = g.t + 45; for (let i = 0; i < 6; i++) explosion(sc, e.x + Phaser.Math.Between(-60, 60), e.y + Phaser.Math.Between(-30, 30)); }
        e.destroy();
      });
      const daño = (obj) => {
        if (obj) obj.destroy();
        if (g.inv > 0) return;
        if (g.escudo > 0) { g.escudo--; g.sfx('hit'); g.inv = 0.6; return; }
        g.vidas--; g.nivelDisparo = Math.max(1, g.nivelDisparo - 1); g.sfx('boom'); explosion(sc, g.p.x, g.p.y); sc.cameras.main.shake(250, 0.015); g.inv = 2;
        if (g.vidas <= 0) g.over(`Llegaste a ${g.score} puntos`);
      };
      sc.physics.add.overlap(g.p, g.ebalas, (p, b) => daño(b));
      sc.physics.add.overlap(g.p, g.enem, (p, e) => daño(e === g.jefe ? null : e));
      sc.physics.add.overlap(g.p, g.items, (p, it) => { if (it.texture.key === 'nv-P') g.nivelDisparo = Math.min(4, g.nivelDisparo + 1); else g.escudo = Math.min(3, g.escudo + 1); it.destroy(); g.sfx('power'); g.add(25); });
      g.sc = sc;
    },
    update(g, dt) {
      const sc = this, p = g.p;
      g.fondo[0].tilePositionY -= 60 * dt; g.fondo[1].tilePositionY -= 140 * dt;
      const vx = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0), vy = (g.down('ArrowDown', 's') ? 1 : 0) - (g.down('ArrowUp', 'w') ? 1 : 0);
      p.setVelocity(vx * 300, vy * 300);
      if (g.mouse.down) { p.x = Phaser.Math.Linear(p.x, g.mouse.x, 0.2); p.y = Phaser.Math.Linear(p.y, g.mouse.y - 40, 0.2); }
      if ((g.cool -= dt) <= 0 && (g.down(' ') || g.mouse.down)) {
        g.cool = 0.14; g.sfx('shoot');
        const ang = [[0], [-6, 6], [-10, 0, 10], [-15, -5, 5, 15]][g.nivelDisparo - 1];
        for (const a of ang) { const b = g.balas.create(p.x + a * 0.6, p.y - 18, 'nv-bala'); sc.physics.velocityFromAngle(-90 + a, 620, b.body.velocity); b.setAngle(a); }
      }
      g.inv -= dt; p.setAlpha(g.inv > 0 ? (Math.floor(g.inv * 12) % 2 ? 0.3 : 1) : 1);
      g.escudoG.setVisible(g.escudo > 0).setPosition(p.x, p.y);
      // enemigos
      const nivel = 1 + g.t / 30;
      if (!g.jefe && g.t >= g.proxJefe) {
        g.jefe = g.enem.create(W / 2, -60, 'nv-jefe'); g.jefe.hp = g.jefe.max = 120 + Math.floor(nivel) * 40; g.jefe.pts = 0; g.jefe.tipo = 'jefe'; g.jefe.ft = 0;
        g.barra.setVisible(true); g.sfx('power');
      }
      if (!g.jefe && (g.spawn -= dt) <= 0) {
        g.spawn = Math.max(0.35, 1.2 - nivel * 0.12);
        const tipo = Phaser.Math.Between(0, Math.min(2, Math.floor(nivel)));
        const e = g.enem.create(Phaser.Math.Between(30, W - 30), -20, ['nv-e1', 'nv-e2', 'nv-e3'][tipo]);
        Object.assign(e, { tipo, hp: [1, 3, 2][tipo], pts: [10, 30, 20][tipo], t0: g.t, x0: e.x, ft: Phaser.Math.FloatBetween(0.5, 1.5) });
      }
      g.enem.children.iterate(e => {
        if (!e) return;
        const vida = g.t - e.t0;
        if (e.tipo === 0) e.setVelocity(Math.sin(vida * 4) * 160, 150 + nivel * 10);
        if (e.tipo === 1) { e.setVelocity(0, vida < 1.2 ? 120 : 30); if ((e.ft -= dt) <= 0) { e.ft = 1.6; disparar(g, e, 0); } }
        if (e.tipo === 2) e.setVelocity((p.x - e.x) * 0.9, 220 + nivel * 15);
        if (e.tipo === 'jefe') {
          e.setVelocity(Math.sin(g.t) * 120, e.y < 120 ? 60 : 0);
          if ((e.ft -= dt) <= 0) {
            e.ft = 0.9; const fase = Math.floor(g.t / 4) % 3;
            if (fase === 0) for (let a = -60; a <= 60; a += 20) disparar(g, e, a);
            if (fase === 1) disparar(g, e, Phaser.Math.RadToDeg(Math.atan2(p.y - e.y, p.x - e.x)) - 90, true);
            if (fase === 2) for (let a = 0; a < 360; a += 30) disparar(g, e, a + g.t * 40);
          }
          g.barra.width = (W - 40) * e.hp / e.max;
        }
        if (e.y > H + 40 && e.tipo !== 'jefe') e.destroy();
      });
      for (const gr of [g.balas, g.ebalas, g.items]) gr.children.iterate(o => { if (o && (o.y < -30 || o.y > H + 30 || o.x < -30 || o.x > W + 30)) o.destroy(); });
      g.hud(`Vidas ${g.vidas} · Disparo nivel ${g.nivelDisparo} · Escudo ${g.escudo}`);
    },
  },
});

function disparar(g, e, ang, rapido) {
  const b = g.ebalas.create(e.x, e.y + 20, 'nv-ebala');
  g.sc.physics.velocityFromAngle(90 + ang, rapido ? 300 : 200, b.body.velocity);
}
function explosion(sc, x, y) {
  const c = sc.add.circle(x, y, 6, 0xffb347);
  sc.tweens.add({ targets: c, radius: 34, alpha: 0, duration: 380, onComplete: () => c.destroy() });
}
