// Plinko (Phaser + Matter.js): 15 bolas, elegís desde dónde soltarlas. Los casilleros de abajo son sensores.
const W = 480, H = 680, PREMIOS = [50, 10, 5, 2, 1, 2, 5, 10, 50], SLOT_Y = H - 50;

Kit.game({
  w: W, h: H, bg: '#14102a',
  physics: { default: 'matter', matter: { gravity: { y: 1 }, debug: false } },
  controls: 'Mové el mouse (o ← →) para apuntar y hacé clic o Espacio para soltar. Tenés 15 bolas.',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  phaser: {
    create(g) {
      const sc = this;
      g.tex('pk-bola', 20, 20, gr => { gr.fillStyle(0xff4d8a); gr.fillCircle(10, 10, 10); gr.fillStyle(0xffffff, 0.5); gr.fillCircle(7, 7, 3); });
      g.tex('pk-clavo', 12, 12, gr => { gr.fillStyle(0xc5cbe8); gr.fillCircle(6, 6, 6); });
      sc.matter.world.setBounds(0, 0, W, H, 40, true, true, false, true);
      for (let r = 0; r < 11; r++) {
        const n = r % 2 ? 9 : 10, off = r % 2 ? W / 10 : W / 20;
        for (let i = 0; i < n; i++) sc.matter.add.image(off + i * W / 10, 120 + r * 40, 'pk-clavo', null, { isStatic: true, shape: { type: 'circle', radius: 6 }, restitution: 0.5 });
      }
      const sw = W / PREMIOS.length;
      for (let i = 0; i <= PREMIOS.length; i++) sc.matter.add.rectangle(i * sw, SLOT_Y + 15, 6, 70, { isStatic: true });
      g.slots = PREMIOS.map((v, i) => {
        const col = v >= 50 ? 0xffd23d : v >= 10 ? 0xff8a3d : v >= 5 ? 0x4ad991 : 0x4d7cff;
        sc.add.rectangle(i * sw + sw / 2, SLOT_Y + 30, sw - 8, 40, col, 0.35);
        sc.add.text(i * sw + sw / 2, SLOT_Y + 30, 'x' + v, { fontFamily: 'system-ui', fontSize: '16px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5);
        const s = sc.matter.add.rectangle(i * sw + sw / 2, SLOT_Y + 40, sw - 10, 20, { isStatic: true, isSensor: true }); s.premio = v; return s;
      });
      sc.matter.world.on('collisionstart', ev => {
        for (const pr of ev.pairs) {
          const [s, b] = pr.bodyA.premio ? [pr.bodyA, pr.bodyB] : pr.bodyB.premio ? [pr.bodyB, pr.bodyA] : [];
          if (!s || !b.gameObject || b.gameObject.contada) continue;
          b.gameObject.contada = true; g.add(s.premio); g.sfx(s.premio >= 10 ? 'win' : 'coin');
          const t = sc.add.text(b.position.x, SLOT_Y - 20, '+' + s.premio, { fontFamily: 'system-ui', fontSize: '22px', fontStyle: 'bold', color: '#ffd23d' }).setOrigin(0.5);
          sc.tweens.add({ targets: t, y: t.y - 60, alpha: 0, duration: 900, onComplete: () => t.destroy() });
          sc.time.delayedCall(600, () => b.gameObject && b.gameObject.destroy());
        }
        if (Math.random() < 0.3) g.tone(800 + Math.random() * 600, 0.03, 'sine', 0.02);
      });
      g.quedan = 15; g.enJuego = 0; g.x = W / 2; g.cool = 0;
      g.guia = sc.add.image(g.x, 40, 'pk-bola').setAlpha(0.6);
    },
    update(g, dt) {
      if (g.down('ArrowLeft', 'a')) g.x -= 260 * dt;
      if (g.down('ArrowRight', 'd')) g.x += 260 * dt;
      if (g.mouse.x && !g.down('ArrowLeft', 'a', 'ArrowRight', 'd')) g.x = g.mouse.x;
      g.x = Phaser.Math.Clamp(g.x, 20, W - 20); g.guia.x = g.x; g.guia.setVisible(g.quedan > 0);
      g.cool -= dt;
      if ((g.mouse.click || g.hit(' ')) && g.quedan > 0 && g.cool <= 0) {
        g.cool = 0.25; g.quedan--; g.sfx('click');
        const b = this.matter.add.image(g.x + Phaser.Math.FloatBetween(-2, 2), 40, 'pk-bola', null, { shape: { type: 'circle', radius: 10 }, restitution: 0.45, friction: 0.002, frictionAir: 0.004, density: 0.002 });
        b.nace = g.t;
      }
      // fin: sin bolas y todas contadas o perdidas
      const vivas = this.children.list.filter(o => o.texture && o.texture.key === 'pk-bola' && o !== g.guia && !o.contada);
      vivas.forEach(o => { if (g.t - o.nace > 15) o.destroy(); });
      if (g.quedan === 0 && vivas.length === 0 && !g.fin) { g.fin = true; this.time.delayedCall(700, () => g.win(`Juntaste ${g.score} puntos con 15 bolas`)); }
      g.hud(`Bolas: ${g.quedan}`);
    },
  },
});
