// Tráfico (Phaser): ruta de 4 carriles (2 en contramano). El combustible baja; juntá bidones.
// La velocidad la controlás vos: ir rápido da más puntos pero hay menos tiempo para reaccionar.
const W = 420, H = 640, CARRIL = [90, 170, 250, 330];

Kit.game({
  medallas: [600, 1500, 3000],
  w: W, h: H, bg: '#3a7d44',
  controls: '← → cambiar de carril · ↑ acelerar · ↓ frenar · No te quedes sin combustible',
  pad: ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'],
  scoreLabel: 'Metros',
  phaser: {
    create(g) {
      const sc = this;
      const auto = (k, c) => g.tex(k, 40, 70, gr => { gr.fillStyle(c); gr.fillRoundedRect(2, 0, 36, 70, 10); gr.fillStyle(0x1a2a4a); gr.fillRoundedRect(6, 14, 28, 14, 4); gr.fillRoundedRect(6, 46, 28, 10, 4); gr.fillStyle(0x111111); gr.fillRect(0, 10, 4, 14); gr.fillRect(36, 10, 4, 14); gr.fillRect(0, 48, 4, 14); gr.fillRect(36, 48, 4, 14); });
      auto('tr-yo', 0xe8202a); auto('tr-a', 0x4dabf7); auto('tr-b', 0xffd43b); auto('tr-c', 0xf8f9fa); auto('tr-d', 0x9b5cff);
      g.tex('tr-ruta', W, 80, gr => { gr.fillStyle(0x3a7d44); gr.fillRect(0, 0, W, 80); gr.fillStyle(0x555a60); gr.fillRect(50, 0, 320, 80); gr.fillStyle(0xffffff); gr.fillRect(50, 0, 4, 80); gr.fillRect(366, 0, 4, 80); gr.fillStyle(0xffd43b); gr.fillRect(206, 0, 3, 80); gr.fillRect(211, 0, 3, 80); gr.fillStyle(0xffffff); gr.fillRect(128, 0, 3, 40); gr.fillRect(289, 0, 3, 40); gr.fillStyle(0x2f6b38); gr.fillCircle(20, 20, 10); gr.fillCircle(400, 60, 12); });
      g.tex('tr-bidon', 24, 30, gr => { gr.fillStyle(0xe03131); gr.fillRoundedRect(0, 4, 24, 26, 4); gr.fillStyle(0x222222); gr.fillRect(8, 0, 8, 6); gr.fillStyle(0xffffff); gr.fillRect(6, 12, 12, 3); });
      g.ruta = sc.add.tileSprite(W / 2, H / 2, W, H, 'tr-ruta');
      g.p = sc.physics.add.sprite(CARRIL[1], H - 100, 'tr-yo'); g.p.body.setSize(32, 62);
      g.carril = 1; g.v = 300; g.fuel = 100; g.dist = 0; g.spawn = 0.5; g.bidT = 4;
      g.autos = sc.physics.add.group(); g.bidones = sc.physics.add.group();
      sc.physics.add.overlap(g.p, g.autos, () => {
        if (g.choco) return; g.choco = true; g.sfx('boom'); sc.cameras.main.shake(300, 0.02);
        const fx = sc.add.circle(g.p.x, g.p.y - 20, 10, 0xff9a3c); sc.tweens.add({ targets: fx, radius: 60, alpha: 0, duration: 500 });
        sc.time.delayedCall(500, () => g.over(`Chocaste a los ${g.score} metros`));
      });
      sc.physics.add.overlap(g.p, g.bidones, (p, b) => { b.destroy(); g.fuel = Math.min(100, g.fuel + 35); g.sfx('power'); g.add(0); });
      g.choco = false;
    },
    update(g, dt) {
      if (g.choco) return;
      if (g.hit('ArrowLeft', 'a') && g.carril > 0) { g.carril--; g.sfx('click'); }
      if (g.hit('ArrowRight', 'd') && g.carril < 3) { g.carril++; g.sfx('click'); }
      if (g.mouse.click) { g.carril = g.mouse.x < g.p.x - 20 ? Math.max(0, g.carril - 1) : g.mouse.x > g.p.x + 20 ? Math.min(3, g.carril + 1) : g.carril; }
      if (g.down('ArrowUp', 'w')) g.v = Math.min(650, g.v + 260 * dt);
      else if (g.down('ArrowDown', 's')) g.v = Math.max(150, g.v - 400 * dt);
      g.p.x = Phaser.Math.Linear(g.p.x, CARRIL[g.carril], Math.min(1, dt * 12));
      g.p.setAngle((CARRIL[g.carril] - g.p.x) * 0.15);
      g.ruta.tilePositionY -= g.v * dt;
      g.dist += g.v * dt / 10; g.score = Math.floor(g.dist);
      g.fuel -= dt * (2.5 + g.v / 250);
      if (g.fuel <= 0) { g.sfx('lose'); return g.over(`Sin combustible a los ${g.score} metros`); }
      const dif = Math.min(1, g.dist / 8000);
      if ((g.spawn -= dt * (g.v / 300)) <= 0) {
        g.spawn = Phaser.Math.FloatBetween(0.6, 1.3) * (1 - dif * 0.5);
        const c = Phaser.Math.Between(0, 3), contra = c < 2;
        if (!g.autos.getChildren().some(a => a.carril === c && a.y < 100)) {
          const a = g.autos.create(CARRIL[c], -60, Phaser.Utils.Array.GetRandom(['tr-a', 'tr-b', 'tr-c', 'tr-d']));
          a.carril = c; a.vel = contra ? -Phaser.Math.Between(150, 250) : Phaser.Math.Between(120, 220); a.setFlipY(contra); a.body.setSize(32, 62);
        }
      }
      if ((g.bidT -= dt) <= 0) { g.bidT = Phaser.Math.FloatBetween(4, 7); g.bidones.create(CARRIL[Phaser.Math.Between(0, 3)], -30, 'tr-bidon'); }
      g.autos.children.iterate(a => { if (!a) return; a.y += (g.v - a.vel) * dt; if (a.y > H + 80 || a.y < -200) a.destroy(); });
      g.bidones.children.iterate(b => { if (!b) return; b.y += g.v * dt; if (b.y > H + 40) b.destroy(); });
      g.hud(`${Math.round(g.v / 3)} km/h · Combustible ${Math.ceil(g.fuel)}%`);
    },
  },
});
