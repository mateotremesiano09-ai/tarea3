// Zombis (Phaser, vista cenital): mapa más grande que la pantalla con cajas como obstáculos,
// munición limitada con recarga, hordas por oleadas, y botiquines/munición que sueltan los zombis.
const W = 640, H = 480, MW = 1400, MH = 1000;

Kit.game({
  medallas: [20, 50, 100],
  w: W, h: H, bg: '#2e3b2a',
  controls: 'WASD moverse · Mouse apuntar · Clic disparar (mantener) · R recargar',
  scoreLabel: 'Muertes',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('zb-p', 30, 30, gr => { gr.fillStyle(0x3b5bdb); gr.fillCircle(15, 15, 13); gr.fillStyle(0xffd8a8); gr.fillCircle(15, 15, 8); gr.fillStyle(0x333333); gr.fillRect(15, 12, 16, 6); });
      g.tex('zb-z', 30, 30, gr => { gr.fillStyle(0x5c8a3a); gr.fillCircle(15, 15, 13); gr.fillStyle(0x8fbf6a); gr.fillCircle(15, 15, 8); gr.fillStyle(0x5c8a3a); gr.fillRect(18, 3, 12, 6); gr.fillRect(18, 21, 12, 6); gr.fillStyle(0xff3333); gr.fillCircle(18, 12, 2); gr.fillCircle(18, 18, 2); });
      g.tex('zb-zg', 44, 44, gr => { gr.fillStyle(0x4a6a2a); gr.fillCircle(22, 22, 20); gr.fillStyle(0x7a9f5a); gr.fillCircle(22, 22, 12); gr.fillStyle(0xff3333); gr.fillCircle(27, 17, 3); gr.fillCircle(27, 27, 3); });
      g.tex('zb-b', 8, 4, gr => { gr.fillStyle(0xffe066); gr.fillRect(0, 0, 8, 4); });
      g.tex('zb-caja', 48, 48, gr => { gr.fillStyle(0x8b5a2b); gr.fillRect(0, 0, 48, 48); gr.lineStyle(4, 0x6b4420); gr.strokeRect(2, 2, 44, 44); gr.lineBetween(2, 2, 46, 46); });
      g.tex('zb-med', 20, 20, gr => { gr.fillStyle(0xffffff); gr.fillRoundedRect(0, 0, 20, 20, 4); gr.fillStyle(0xe03131); gr.fillRect(8, 3, 4, 14); gr.fillRect(3, 8, 14, 4); });
      g.tex('zb-amm', 20, 16, gr => { gr.fillStyle(0x495057); gr.fillRoundedRect(0, 0, 20, 16, 3); gr.fillStyle(0xffd43b); gr.fillRect(3, 3, 3, 10); gr.fillRect(9, 3, 3, 10); gr.fillRect(15, 3, 3, 10); });
      g.tex('zb-piso', 64, 64, gr => { gr.fillStyle(0x34452f); gr.fillRect(0, 0, 64, 64); gr.fillStyle(0x2e3b2a); gr.fillRect(0, 0, 32, 32); gr.fillRect(32, 32, 32, 32); });
      sc.add.tileSprite(MW / 2, MH / 2, MW, MH, 'zb-piso');
      sc.physics.world.setBounds(0, 0, MW, MH); sc.cameras.main.setBounds(0, 0, MW, MH);
      g.cajas = sc.physics.add.staticGroup();
      for (let i = 0; i < 22; i++) { let x, y; do { x = Phaser.Math.Between(80, MW - 80); y = Phaser.Math.Between(80, MH - 80); } while (Math.hypot(x - MW / 2, y - MH / 2) < 140); g.cajas.create(x, y, 'zb-caja'); }
      g.p = sc.physics.add.sprite(MW / 2, MH / 2, 'zb-p').setCollideWorldBounds(true); g.p.body.setCircle(13, 2, 2);
      g.zs = sc.physics.add.group(); g.bs = sc.physics.add.group(); g.its = sc.physics.add.group();
      sc.physics.add.collider(g.p, g.cajas); sc.physics.add.collider(g.zs, g.cajas); sc.physics.add.collider(g.zs, g.zs);
      sc.physics.add.collider(g.bs, g.cajas, b => b.destroy());
      sc.physics.add.overlap(g.bs, g.zs, (b, z) => {
        b.destroy(); z.hp--; z.setTint(0xff8888); sc.time.delayedCall(60, () => z.active && z.clearTint());
        const ang = Math.atan2(z.y - g.p.y, z.x - g.p.x); z.x += Math.cos(ang) * 6; z.y += Math.sin(ang) * 6;
        if (z.hp > 0) return;
        g.add(1); g.sfx('hit'); const m = sc.add.circle(z.x, z.y, 14, 0x6a1010, 0.6); sc.tweens.add({ targets: m, alpha: 0, duration: 4000, onComplete: () => m.destroy() });
        if (Math.random() < 0.12) g.its.create(z.x, z.y, Math.random() < 0.5 ? 'zb-med' : 'zb-amm');
        z.destroy();
      });
      sc.physics.add.overlap(g.p, g.its, (p, it) => { if (it.texture.key === 'zb-med') g.vida = Math.min(100, g.vida + 30); else g.reserva += 30; it.destroy(); g.sfx('power'); });
      sc.physics.add.overlap(g.p, g.zs, (p, z) => { if (g.inv <= 0) { g.vida -= z.big ? 20 : 10; g.inv = 0.5; g.sfx('bad'); sc.cameras.main.shake(120, 0.008); } });
      sc.cameras.main.startFollow(g.p, true, 0.1, 0.1);
      g.vida = 100; g.cargador = 12; g.reserva = 60; g.recarga = 0; g.cool = 0; g.inv = 0; g.ola = 0; g.quedan = 0; g.spawnT = 0; g.pausa = 1.5;
      g.mira = sc.add.circle(0, 0, 8).setStrokeStyle(2, 0xff5555).setDepth(10);
      g.radar = sc.add.graphics().setScrollFactor(0).setDepth(11);
    },
    update(g, dt) {
      const sc = this, p = g.p, cam = sc.cameras.main;
      const mx = g.mouse.x + cam.scrollX, my = g.mouse.y + cam.scrollY;
      g.mira.setPosition(mx, my);
      const vx = (g.down('d', 'ArrowRight') ? 1 : 0) - (g.down('a', 'ArrowLeft') ? 1 : 0), vy = (g.down('s', 'ArrowDown') ? 1 : 0) - (g.down('w', 'ArrowUp') ? 1 : 0);
      const n = Math.hypot(vx, vy) || 1; p.setVelocity(vx / n * 200, vy / n * 200);
      p.rotation = Math.atan2(my - p.y, mx - p.x);
      g.inv -= dt; g.cool -= dt;
      if (g.recarga > 0 && (g.recarga -= dt) <= 0) { const q = Math.min(12 - g.cargador, g.reserva); g.cargador += q; g.reserva -= q; g.sfx('click'); }
      if ((g.hit('r') || g.cargador === 0) && g.recarga <= 0 && g.cargador < 12 && g.reserva > 0) g.recarga = 1.2;
      if (g.mouse.down && g.cool <= 0 && g.recarga <= 0 && g.cargador > 0) {
        g.cool = 0.13; g.cargador--; g.sfx('shoot');
        const a = p.rotation + Phaser.Math.FloatBetween(-0.05, 0.05);
        const b = g.bs.create(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, 'zb-b'); b.rotation = a;
        b.setVelocity(Math.cos(a) * 700, Math.sin(a) * 700); sc.time.delayedCall(900, () => b.active && b.destroy());
      }
      // oleadas
      if (g.quedan <= 0 && g.zs.countActive() === 0) {
        if ((g.pausa -= dt) <= 0) { g.ola++; g.quedan = 6 + g.ola * 4; g.pausa = 3; g.sfx('power'); }
      } else if (g.quedan > 0 && (g.spawnT -= dt) <= 0) {
        g.spawnT = Math.max(0.25, 1.1 - g.ola * 0.08); g.quedan--;
        const lado = Phaser.Math.Between(0, 3), x = lado === 0 ? 10 : lado === 1 ? MW - 10 : Phaser.Math.Between(0, MW), y = lado === 2 ? 10 : lado === 3 ? MH - 10 : Phaser.Math.Between(0, MH);
        const big = g.ola >= 3 && Math.random() < 0.15;
        const z = g.zs.create(x, y, big ? 'zb-zg' : 'zb-z'); z.big = big; z.hp = big ? 8 : 2 + Math.floor(g.ola / 4); z.sp = (big ? 50 : 70) + g.ola * 5 + Phaser.Math.Between(0, 25);
        z.body.setCircle(big ? 18 : 12, 2, 2);
      }
      g.zs.children.iterate(z => { if (!z) return; const a = Math.atan2(p.y - z.y, p.x - z.x); z.setVelocity(Math.cos(a) * z.sp, Math.sin(a) * z.sp); z.rotation = a; });
      // radar: flechitas en el borde para los zombis fuera de pantalla (los más cercanos primero, máx. 12)
      g.radar.clear();
      g.zs.getChildren().filter(z => z.x < cam.scrollX || z.x > cam.scrollX + W || z.y < cam.scrollY || z.y > cam.scrollY + H)
        .sort((a, b) => Phaser.Math.Distance.Between(p.x, p.y, a.x, a.y) - Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y)).slice(0, 12)
        .forEach(z => {
          const a = Math.atan2(z.y - p.y, z.x - p.x), sx = p.x - cam.scrollX, sy = p.y - cam.scrollY;
          const t = Math.min((Math.cos(a) > 0 ? W - 14 - sx : sx - 14) / Math.abs(Math.cos(a) || 1e-6), (Math.sin(a) > 0 ? H - 14 - sy : sy - 14) / Math.abs(Math.sin(a) || 1e-6));
          const x = sx + Math.cos(a) * t, y = sy + Math.sin(a) * t, c = Math.cos(a), si = Math.sin(a);
          g.radar.fillStyle(z.big ? 0xff922b : 0xff4d4d, 0.85).fillTriangle(x + c * 9, y + si * 9, x - si * 6, y + c * 6, x + si * 6, y - c * 6);
        });
      p.setAlpha(g.inv > 0 ? 0.6 : 1);
      if (g.vida <= 0) { g.sfx('lose'); return g.over(`Sobreviviste hasta la oleada ${g.ola}`); }
      g.hud(`Oleada ${g.ola} · Vida ${g.vida} · Balas ${g.cargador}/${g.reserva}${g.recarga > 0 ? ' (recargando)' : ''}`);
    },
  },
});
