// Esquiva Balas (Phaser): un emisor central con patrones que rotan (espiral, anillos, ráfagas apuntadas, lluvia).
// Hitbox chiquito (el punto del centro); pasar rozando una bala da puntos extra. Shift = modo lento y preciso.
const W = 520, H = 640;

Kit.game({
  medallas: [200, 500, 1000],
  w: W, h: H, bg: '#0a0618', fondoEsc: 3, fondoVel: [0, -12],
  controls: 'Flechas / WASD o mouse para moverte · Shift: modo lento · Solo el punto blanco del centro recibe daño',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  scoreLabel: 'Puntos',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('eb-b1', 14, 14, gr => { gr.fillStyle(0xff4d8a); gr.fillCircle(7, 7, 7); gr.fillStyle(0xffffff); gr.fillCircle(7, 7, 3); });
      g.tex('eb-b2', 10, 10, gr => { gr.fillStyle(0x4dd4ff); gr.fillCircle(5, 5, 5); gr.fillStyle(0xffffff); gr.fillCircle(5, 5, 2); });
      g.tex('eb-b3', 18, 18, gr => { gr.fillStyle(0xffd43b); gr.fillCircle(9, 9, 9); gr.fillStyle(0xffffff); gr.fillCircle(9, 9, 4); });
      g.tex('eb-yo', 24, 28, gr => { gr.fillStyle(0x9775fa); gr.fillTriangle(12, 0, 0, 28, 24, 28); });
      g.tex('eb-jefe', 80, 80, gr => { gr.fillStyle(0x5f3dc4); gr.fillCircle(40, 40, 36); gr.fillStyle(0xff4d8a); gr.fillCircle(40, 40, 16); gr.lineStyle(4, 0x9775fa); gr.strokeCircle(40, 40, 30); });
      g.jefe = sc.add.image(W / 2, 130, 'eb-jefe');
      g.p = sc.add.image(W / 2, H - 80, 'eb-yo'); g.nucleo = sc.add.circle(W / 2, H - 76, 3, 0xffffff);
      g.balas = []; g.fase = 0; g.faseT = 0; g.emit = 0; g.ang = 0; g.vidas = 3; g.inv = 0; g.roce = 0;
      g.pool = [];
      g.cartel = g.texto(W / 2, 30, '', { s: 2, c: '#cdb4ff' }).setOrigin(0.5);
    },
    update(g, dt) {
      const sc = this, p = g.p;
      const lento = g.down('Shift'), sp = lento ? 150 : 320;
      const vx = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0), vy = (g.down('ArrowDown', 's') ? 1 : 0) - (g.down('ArrowUp', 'w') ? 1 : 0);
      if (vx || vy) { const n = Math.hypot(vx, vy); p.x += vx / n * sp * dt; p.y += vy / n * sp * dt; }
      else if (g.mouse.down) { p.x = Phaser.Math.Linear(p.x, g.mouse.x, 0.25); p.y = Phaser.Math.Linear(p.y, g.mouse.y - 30, 0.25); }
      p.x = Phaser.Math.Clamp(p.x, 12, W - 12); p.y = Phaser.Math.Clamp(p.y, 200, H - 16);
      g.nucleo.setPosition(p.x, p.y + 4).setVisible(lento || true);
      g.jefe.x = W / 2 + Math.sin(g.t * 0.7) * 120; g.jefe.rotation += dt * 2;
      // patrones: cambian cada 8 s y aceleran con el tiempo
      g.faseT += dt; if (g.faseT > 8) { g.faseT = 0; g.fase = (g.fase + 1) % 5; }
      const dif = 1 + g.t / 60;
      g.emit -= dt;
      const disparar = (ang, v, k) => { let b = g.pool.pop(); if (!b) b = sc.add.image(0, 0, k); b.setTexture(k).setVisible(true).setPosition(g.jefe.x, g.jefe.y); b.vx = Math.cos(ang) * v; b.vy = Math.sin(ang) * v; b.r = k === 'eb-b3' ? 9 : k === 'eb-b1' ? 7 : 5; b.rozada = false; g.balas.push(b); };
      if (g.emit <= 0) {
        if (g.fase === 0) { g.emit = 0.07 / dif; g.ang += 0.32; disparar(g.ang, 170, 'eb-b2'); disparar(g.ang + Math.PI, 170, 'eb-b2'); }
        if (g.fase === 1) { g.emit = 1.1 / dif; const off = Math.random(); for (let i = 0; i < 18; i++) disparar(off + i / 18 * Math.PI * 2, 140, 'eb-b1'); }
        if (g.fase === 2) { g.emit = 0.6 / dif; const a = Math.atan2(p.y - g.jefe.y, p.x - g.jefe.x); for (let i = -2; i <= 2; i++) disparar(a + i * 0.12, 260, 'eb-b3'); }
        if (g.fase === 3) { g.emit = 0.05 / dif; disparar(Math.PI / 2 + Phaser.Math.FloatBetween(-1.1, 1.1), Phaser.Math.Between(120, 220), 'eb-b2'); }
        if (g.fase === 4) { g.emit = 0.14 / dif; g.ang -= 0.21; for (let k = 0; k < 4; k++) disparar(g.ang + k * Math.PI / 2, 150, 'eb-b1'); }
      }
      g.inv -= dt; p.setAlpha(g.inv > 0 && Math.floor(g.inv * 12) % 2 ? 0.3 : 1);
      const vivas = [];
      for (const b of g.balas) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) { b.setVisible(false); g.pool.push(b); continue; }
        const d = Math.hypot(b.x - p.x, b.y - (p.y + 4));
        if (d < b.r + 2 && g.inv <= 0) {
          g.vidas--; g.inv = 2; g.sfx('hit'); sc.cameras.main.shake(200, 0.012);
          for (const o of g.balas) { o.setVisible(false); g.pool.push(o); } g.balas = [];
          if (g.vidas <= 0) return g.over(`Sobreviviste ${Math.floor(g.t)} segundos`);
          return;
        }
        if (!b.rozada && d < b.r + 14) { b.rozada = true; g.roce++; g.tone(1200, 0.02, 'sine', 0.02); }
        vivas.push(b);
      }
      g.balas = vivas;
      g.score = Math.floor(g.t * 10) + g.roce * 5;
      g.cartel.setText(['Espiral', 'Anillos', 'Ráfagas', 'Lluvia', 'Molinete'][g.fase]);
      g.hud(`Vidas ${g.vidas} · Roces ${g.roce} · ${Math.floor(g.t)} s`);
    },
  },
});
