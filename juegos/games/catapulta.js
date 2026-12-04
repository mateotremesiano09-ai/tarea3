// Catapulta (Phaser + Matter.js): tirachinas con trayectoria de ayuda; estructuras de tablones con enemigos.
// Un enemigo cae si recibe un golpe fuerte (velocidad relativa del choque) o si sale de la pantalla.
const W = 900, H = 500, ORIGEN = { x: 140, y: 340 }, SUELO = H - 30;

function nivel(g) {
  const sc = g.scene, n = g.nivel;
  g.enemigos = []; g.piezas = [];
  const madera = (x, y, w, h) => { const k = `ct-m${w}x${h}`;
    if (sc.textures.exists('ct-madera') && !sc.textures.exists(k)) { // tabla pixel: veta dibujada repetida a 2x
      const src = sc.textures.get('ct-madera').getSourceImage(), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
      for (let yy = 0; yy < h; yy += 16) for (let xx = 0; xx < w; xx += 16) cx.drawImage(src, xx, yy, 16, 16);
      cx.strokeStyle = '#0e0b1a'; cx.lineWidth = 2; cx.strokeRect(1, 1, w - 2, h - 2); sc.textures.addCanvas(k, cv);
    }
    g.tex(k, w, h, gr => { gr.fillStyle(0xb07a3c); gr.fillRect(0, 0, w, h); gr.lineStyle(2, 0x7a4f22); gr.strokeRect(1, 1, w - 2, h - 2); }); const p = sc.matter.add.image(x, y, k, null, { density: 0.0015, friction: 0.8 }); g.piezas.push(p); return p; };
  const enemigo = (x, y) => { const e = sc.matter.add.image(x, y, 'ct-e', null, { shape: { type: 'circle', radius: 16 }, density: 0.001, friction: 0.6 }); e.esEnemigo = true; g.enemigos.push(e); };
  const torres = [[640], [580, 760], [560, 680, 800]][Math.min(n - 1, 2)];
  for (const tx of torres) {
    const pisos = 1 + Math.min(n, 3);
    for (let p = 0; p < pisos; p++) {
      const y = SUELO - p * 86; // 70 de pilar + 16 de tablón: cada piso apoya justo sobre el anterior
      madera(tx - 40, y - 35, 16, 70); madera(tx + 40, y - 35, 16, 70); madera(tx, y - 78, 120, 16);
      enemigo(tx, y - 20);
    }
  }
  g.piedras = 3 + n; g.piedra = null; g.listo = true;
}

Kit.game({
  medallas: [800, 2500, 5000],
  w: W, h: H, bg: '#a5d8ff',
  physics: { default: 'matter', matter: { gravity: { y: 1 }, debug: false } },
  controls: 'Arrastrá desde la piedra hacia atrás y soltá. Derribá a todos los enemigos verdes.',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('ct-piedra', 26, 26, gr => { gr.fillStyle(0x6c757d); gr.fillCircle(13, 13, 13); gr.fillStyle(0x495057); gr.fillCircle(9, 16, 4); gr.fillCircle(17, 8, 3); });
      g.tex('ct-e', 32, 32, gr => { gr.fillStyle(0x51cf66); gr.fillCircle(16, 16, 16); gr.fillStyle(0xffffff); gr.fillCircle(11, 13, 5); gr.fillCircle(21, 13, 5); gr.fillStyle(0x000000); gr.fillCircle(11, 14, 2); gr.fillCircle(21, 14, 2); gr.fillStyle(0x2b8a3e); gr.fillRect(10, 22, 12, 3); });
      g.tex('ct-suelo', W, 30, gr => { gr.fillStyle(0x6b8e23); gr.fillRect(0, 0, W, 30); gr.fillStyle(0x4f6b1a); gr.fillRect(0, 0, W, 6); });
      sc.matter.world.setBounds(-400, -2000, W + 800, H + 2000, 50, false, false, false, false);
      sc.matter.add.image(W / 2, SUELO + 15, 'ct-suelo', null, { isStatic: true, friction: 1 });
      if (sc.textures.exists('ct-pasto')) sc.add.tileSprite(0, SUELO, W, 30, 'ct-pasto').setOrigin(0).setTileScale(4);
      sc.add.rectangle(ORIGEN.x, ORIGEN.y + 60, 16, 120, 0x7a4f22);
      g.elastico = sc.add.graphics().setDepth(5); g.guia = sc.add.graphics();
      g.nivel = g.siguiente ? g.nivel : 1; g.siguiente = false; g.pasando = false; g.perdiendo = false;
      nivel(g);
      sc.matter.world.on('collisionstart', ev => {
        for (const pr of ev.pairs) {
          const a = pr.bodyA, b = pr.bodyB, rel = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
          for (const [x, y] of [[a, b], [b, a]]) if (x.gameObject && x.gameObject.esEnemigo && rel > 3.2) matar(g, x.gameObject);
          if (rel > 4) g.tone(120 + rel * 10, 0.05, 'square', 0.02);
        }
      });
    },
    update(g, dt) {
      const sc = this;
      if (g.listo && !g.piedra && g.piedras > 0) { g.piedra = sc.matter.add.image(ORIGEN.x, ORIGEN.y, 'ct-piedra', null, { shape: { type: 'circle', radius: 13 }, density: 0.012, restitution: 0.2, friction: 0.5 }); g.piedra.setStatic(true); g.cargada = true; }
      g.elastico.clear(); g.guia.clear();
      if (g.cargada && g.piedra) {
        if (g.mouse.click && Math.hypot(g.mouse.x - ORIGEN.x, g.mouse.y - ORIGEN.y) < 60) g.tirando = true;
        if (g.tirando) {
          const dx = g.mouse.x - ORIGEN.x, dy = g.mouse.y - ORIGEN.y, d = Math.min(110, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
          const px = ORIGEN.x + Math.cos(a) * d, py = ORIGEN.y + Math.sin(a) * d;
          g.piedra.setPosition(px, py);
          g.elastico.lineStyle(5, 0x5a3a1a).lineBetween(ORIGEN.x - 10, ORIGEN.y, px, py).lineBetween(ORIGEN.x + 10, ORIGEN.y, px, py);
          const vx = -Math.cos(a) * d * 0.22, vy = -Math.sin(a) * d * 0.22;
          // trayectoria aproximada (Matter: unidades por paso, gravedad ≈ 0.001 * escala)
          let x = px, y = py, sx = vx, sy = vy;
          for (let i = 0; i < 40; i++) { sx *= 0.99; sy *= 0.99; sy += 0.27; x += sx * 1.0; y += sy * 1.0; if (i % 3 === 0) g.guia.fillStyle(0xffffff, 0.7 - i / 60).fillCircle(x, y, 3); }
          if (!g.mouse.down) {
            g.tirando = false; g.cargada = false; g.piedras--; g.sfx('jump');
            g.piedra.setStatic(false); g.piedra.setVelocity(vx, vy);
            const p = g.piedra; sc.time.delayedCall(5000, () => { if (p.active) p.destroy(); if (g.piedra === p) g.piedra = null; });
          }
        } else g.elastico.lineStyle(5, 0x5a3a1a).lineBetween(ORIGEN.x - 10, ORIGEN.y, ORIGEN.x + 10, ORIGEN.y);
      }
      for (const e of [...g.enemigos]) if (e.y > H + 50 || e.x < -100 || e.x > W + 100) matar(g, e);
      if (!g.enemigos.length && !g.pasando) {
        g.pasando = true; g.add(300 + g.piedras * 150); g.sfx('win');
        sc.time.delayedCall(1200, () => { g.pasando = false; if (g.nivel >= 3) return g.win(`Derribaste las 3 fortalezas: ${g.score} puntos`); g.nivel++; g.siguiente = true; sc.scene.restart(); });
      } else if (g.enemigos.length && g.piedras === 0 && !g.piedra && !g.perdiendo) {
        g.perdiendo = true; sc.time.delayedCall(800, () => { g.perdiendo = false; if (g.enemigos.length && g.playing) g.over(`Te quedaste sin piedras en el nivel ${g.nivel}`); });
      }
      g.hud(`Nivel ${g.nivel}/3 · Piedras ${g.piedras} · Enemigos ${g.enemigos.length}`);
    },
  },
});

function matar(g, e) {
  if (!e.active) return;
  g.enemigos.splice(g.enemigos.indexOf(e), 1); g.add(100); g.sfx('hit');
  const c = g.scene.add.circle(e.x, e.y, 10, 0x51cf66); g.scene.tweens.add({ targets: c, radius: 40, alpha: 0, duration: 400, onComplete: () => c.destroy() });
  e.destroy();
}
