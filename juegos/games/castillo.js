// Defensa del Castillo (Phaser, arcade): flechas con gravedad que rotan según su velocidad, potencia por carga,
// tres tipos de enemigos y mejoras entre oleadas (flecha triple, reparar muralla, más daño).
const W = 820, H = 460, SUELO = H - 50, MURO_X = 120, ARQ = { x: 92, y: SUELO - 150 };
const TIPOS = [
  { k: 'ca-sol', hp: 1, v: 45, dmg: 4, pts: 10 }, { k: 'ca-cab', hp: 3, v: 75, dmg: 6, pts: 30 }, { k: 'ca-gig', hp: 8, v: 22, dmg: 15, pts: 80 },
];

Kit.game({
  medallas: [300, 900, 2000],
  w: W, h: H, bg: '#9fd3ff', gravity: 500,
  controls: 'Apuntá con el mouse, mantené apretado para cargar y soltá para disparar',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('ca-flecha', 34, 6, gr => { gr.fillStyle(0x6b4420); gr.fillRect(0, 2, 28, 2); gr.fillStyle(0xadb5bd); gr.fillTriangle(26, 0, 34, 3, 26, 6); gr.fillStyle(0xffffff); gr.fillTriangle(0, 0, 6, 3, 0, 6); });
      g.tex('ca-sol', 24, 40, gr => { gr.fillStyle(0xc92a2a); gr.fillRoundedRect(2, 12, 20, 20, 4); gr.fillStyle(0xffd8a8); gr.fillCircle(12, 7, 7); gr.fillStyle(0x495057); gr.fillRect(4, 32, 6, 8); gr.fillRect(14, 32, 6, 8); gr.fillStyle(0xadb5bd); gr.fillRect(0, 10, 3, 24); });
      g.tex('ca-cab', 44, 44, gr => { gr.fillStyle(0x6b4420); gr.fillRoundedRect(0, 18, 40, 16, 6); gr.fillRect(32, 8, 10, 14); gr.fillRect(4, 34, 5, 10); gr.fillRect(30, 34, 5, 10); gr.fillStyle(0x868e96); gr.fillRoundedRect(14, 0, 14, 20, 4); });
      g.tex('ca-gig', 50, 70, gr => { gr.fillStyle(0x5c940d); gr.fillRoundedRect(4, 16, 42, 40, 10); gr.fillCircle(25, 12, 12); gr.fillStyle(0x3b5e08); gr.fillRect(8, 56, 12, 14); gr.fillRect(30, 56, 12, 14); gr.fillStyle(0x6b4420); gr.fillRect(42, 10, 8, 40); gr.fillStyle(0xffffff); gr.fillCircle(21, 10, 3); gr.fillCircle(29, 10, 3); });
      const fondo = sc.add.graphics();
      fondo.fillStyle(0x74b816).fillRect(0, SUELO, W, 50); fondo.fillStyle(0x8ce99a, 0.5);
      for (let i = 0; i < 8; i++) fondo.fillEllipse(200 + i * 110, SUELO - 10, 160, 60);
      fondo.fillStyle(0x868e96).fillRect(30, SUELO - 140, MURO_X - 30, 140);
      for (let x = 30; x < MURO_X; x += 22) fondo.fillRect(x, SUELO - 160, 14, 20);
      fondo.lineStyle(2, 0x6c757d); for (let y = SUELO - 120; y < SUELO; y += 20) fondo.lineBetween(30, y, MURO_X, y);
      g.arco = sc.add.graphics(); g.guia = sc.add.graphics();
      g.piso = sc.add.rectangle(W / 2, SUELO + 25, W, 50).setVisible(false); sc.physics.add.existing(g.piso, true);
      g.flechas = sc.physics.add.group(); g.enem = sc.physics.add.group({ allowGravity: false });
      sc.physics.add.collider(g.flechas, g.piso, f => { f.body.enable = false; f.setAlpha(0.6); sc.time.delayedCall(1500, () => f.destroy()); });
      sc.physics.add.overlap(g.flechas, g.enem, (f, e) => {
        if (!f.body.enable) return;
        f.destroy(); e.hp -= g.dano; e.setTintFill(0xffffff); sc.time.delayedCall(60, () => e.active && e.clearTint()); g.sfx('hit');
        if (e.hp <= 0) { g.add(e.pts); g.kills++; sc.tweens.add({ targets: e, alpha: 0, angle: -90, duration: 300, onComplete: () => e.destroy() }); e.body.enable = false; }
      });
      g.muro = 100; g.ola = 0; g.quedan = 0; g.spawn = 0; g.pausa = 1; g.carga = 0; g.triple = false; g.dano = 1; g.kills = 0; g.mejora = null;
      g.menuMejoras = sc.add.container(W / 2, H / 2).setDepth(20).setVisible(false);
    },
    update(g, dt) {
      const sc = this;
      if (g.mejora) return;
      // apuntar y cargar
      const ang = Math.atan2(g.mouse.y - ARQ.y, g.mouse.x - ARQ.x);
      if (g.esperarSoltar) { if (!g.mouse.down) g.esperarSoltar = false; } // el clic que eligió la mejora no dispara
      else if (g.mouse.down) g.carga = Math.min(1, g.carga + dt * 1.3);
      g.arco.clear().lineStyle(4, 0x6b4420).beginPath().arc(ARQ.x, ARQ.y, 22, ang - 1.2, ang + 1.2).strokePath();
      g.arco.fillStyle(0x1864ab).fillCircle(ARQ.x - 16, ARQ.y + 4, 12);
      g.guia.clear();
      if (g.carga > 0) {
        g.guia.fillStyle(0x000000, 0.4).fillRect(ARQ.x - 30, ARQ.y + 30, 60, 8).fillStyle(0xffd43b).fillRect(ARQ.x - 30, ARQ.y + 30, 60 * g.carga, 8);
        if (!g.mouse.down) {
          const v = 300 + g.carga * 650;
          for (const da of g.triple ? [-0.07, 0, 0.07] : [0]) { const f = g.flechas.create(ARQ.x, ARQ.y, 'ca-flecha'); f.setVelocity(Math.cos(ang + da) * v, Math.sin(ang + da) * v); f.body.setSize(10, 6); }
          g.carga = 0; g.sfx('shoot');
        }
      }
      g.flechas.children.iterate(f => { if (!f) return; if (f.body.enable) f.rotation = Math.atan2(f.body.velocity.y, f.body.velocity.x); if (f.x > W + 50 || f.y > H + 50) f.destroy(); });
      // oleadas
      if (g.quedan <= 0 && g.enem.countActive() === 0) {
        if ((g.pausa -= dt) <= 0) {
          if (g.ola > 0 && g.ola % 2 === 0 && !g.ofrecida) return ofrecer(g, sc);
          g.ofrecida = false; g.ola++; g.quedan = 5 + g.ola * 3; g.pausa = 2; g.sfx('power');
        }
      } else if (g.quedan > 0 && (g.spawn -= dt) <= 0) {
        g.spawn = Math.max(0.5, 2 - g.ola * 0.12); g.quedan--;
        const t = TIPOS[g.ola >= 4 && Math.random() < 0.15 ? 2 : g.ola >= 2 && Math.random() < 0.35 ? 1 : 0];
        const e = g.enem.create(W + 30, 0, t.k); e.y = SUELO - e.height / 2; Object.assign(e, { hp: t.hp, pts: t.pts, dmg: t.dmg, vel: t.v * (1 + g.ola * 0.05), golpe: 0 });
      }
      g.enem.children.iterate(e => {
        if (!e || !e.body.enable) return;
        if (e.x > MURO_X + e.width / 2) e.x -= e.vel * dt;
        else if ((e.golpe -= dt) <= 0) { e.golpe = 1; g.muro -= e.dmg; g.sfx('bad'); sc.cameras.main.shake(100, 0.004); }
      });
      if (g.muro <= 0) return g.over(`La muralla cayó en la oleada ${g.ola}. Derrotaste ${g.kills} enemigos.`);
      g.hud(`Oleada ${g.ola} · Muralla ${Math.max(0, g.muro)}%`);
    },
  },
});

function ofrecer(g, sc) {
  g.mejora = true; g.ofrecida = true;
  const ops = [['Flecha triple', () => (g.triple = true), g.triple], ['Reparar muralla (+40)', () => (g.muro = Math.min(100, g.muro + 40)), false], ['Más daño (+1)', () => g.dano++, false]].filter(o => !o[2]);
  g.menuMejoras.removeAll(true);
  g.menuMejoras.add(sc.add.rectangle(0, 0, 420, 220, 0x141a2e, 0.95).setStrokeStyle(2, 0x5b8cff));
  g.menuMejoras.add(g.texto(0, -80, 'Elegí una mejora', { s: 3 }).setOrigin(0.5));
  ops.forEach(([n, f], i) => {
    const b = sc.add.rectangle(0, -30 + i * 44, 320, 36, 0x2b3a6e).setStrokeStyle(2, 0x0e0b1a).setInteractive({ useHandCursor: true });
    b.on('pointerover', () => b.setFillStyle(0x3e5aa0)); b.on('pointerout', () => b.setFillStyle(0x2b3a6e));
    b.on('pointerdown', () => { f(); g.sfx('power'); g.menuMejoras.setVisible(false); g.mejora = null; g.pausa = 0.5; g.carga = 0; g.esperarSoltar = true; });
    g.menuMejoras.add(b); g.menuMejoras.add(g.texto(0, -30 + i * 44, n, { s: 2 }));
  });
  g.menuMejoras.setVisible(true);
}
