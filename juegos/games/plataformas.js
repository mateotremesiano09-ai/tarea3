// Plataformas (Phaser, física arcade): niveles generados con reglas que garantizan saltos posibles
// (huecos de hasta 3 bloques, desniveles de ±1). Tiempo de coyote y salto anticipado para que se sienta bien.
const T = 32, ROWS = 15;

function generar(nivel, semilla) {
  let seed = (nivel * 9301 + 49297 + semilla) % 233280; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const ancho = 70 + nivel * 25, suelo = [], cosas = [];
  let x = 0, h = 3;
  while (x < ancho) {
    const largo = x === 0 ? 10 : ri(4, 11);
    for (let i = 0; i < largo && x < ancho; i++, x++) suelo[x] = h;
    if (x > 8 && x < ancho - 12) {
      if (largo >= 7) cosas.push({ t: 'enemigo', x: x - ri(2, 4), y: h });
      if (nivel > 1 && largo >= 6 && rnd() < 0.5) cosas.push({ t: 'pincho', x: x - largo + ri(2, 3), y: h });
      if (rnd() < 0.5) { const px = x - largo + 1, py = h + 3, pl = Math.min(largo - 1, ri(3, 5)); for (let i = 0; i < pl; i++) { cosas.push({ t: 'plat', x: px + i, y: py }); cosas.push({ t: 'moneda', x: px + i, y: py + 1 }); } }
      else for (let i = 1; i < Math.min(largo, 5); i++) cosas.push({ t: 'moneda', x: x - i, y: h + 1 });
      const hueco = ri(nivel === 1 ? 1 : 2, Math.min(3, 1 + nivel));
      for (let i = 0; i < hueco; i++, x++) suelo[x] = 0;
      h = Math.max(2, Math.min(6, h + ri(-1, 1)));
    }
  }
  return { ancho, suelo: suelo.slice(0, ancho), cosas };
}

Kit.game({
  w: 640, h: 480, bg: '#6ec6ff', gravity: 1000, medallas: [300, 900, 2000],
  controls: '← → o A D moverse · Espacio / ↑ / W saltar · Pisá a los enemigos desde arriba',
  pad: ['ArrowLeft', 'ArrowRight', ' '],
  phaser: {
    create(g) {
      const sc = this;
      g.tex('tierra', T, T, gr => { gr.fillStyle(0x8b5a2b); gr.fillRect(0, 0, T, T); gr.fillStyle(0x6e4420); gr.fillRect(4, 10, 6, 6); gr.fillRect(20, 20, 6, 6); });
      g.tex('pasto', T, T, gr => { gr.fillStyle(0x8b5a2b); gr.fillRect(0, 0, T, T); gr.fillStyle(0x4caf50); gr.fillRect(0, 0, T, 10); gr.fillStyle(0x66d36a); gr.fillRect(0, 0, T, 4); });
      g.tex('plat', T, 12, gr => { gr.fillStyle(0xc98a4b); gr.fillRoundedRect(0, 0, T, 12, 4); gr.fillStyle(0xe0a868); gr.fillRect(2, 2, T - 4, 3); });
      g.tex('heroe', 24, 30, gr => { gr.fillStyle(0x3b5bdb); gr.fillRoundedRect(0, 8, 24, 22, 6); gr.fillStyle(0xffd8a8); gr.fillRoundedRect(3, 0, 18, 14, 5); gr.fillStyle(0x111111); gr.fillRect(14, 5, 3, 3); gr.fillStyle(0xe03131); gr.fillRect(2, 0, 20, 4); });
      g.tex('enemigo', 28, 24, gr => { gr.fillStyle(0x9c36b5); gr.fillRoundedRect(0, 4, 28, 20, 10); gr.fillStyle(0xffffff); gr.fillCircle(9, 11, 4); gr.fillCircle(19, 11, 4); gr.fillStyle(0x000000); gr.fillCircle(9, 12, 2); gr.fillCircle(19, 12, 2); });
      g.tex('pl-moneda', 16, 16, gr => { gr.fillStyle(0xffd43b); gr.fillCircle(8, 8, 8); gr.fillStyle(0xfab005); gr.fillCircle(8, 8, 5); });
      g.tex('pincho', T, 16, gr => { gr.fillStyle(0xadb5bd); for (let i = 0; i < 4; i++) gr.fillTriangle(i * 8, 16, i * 8 + 4, 0, i * 8 + 8, 16); });
      g.tex('bandera', 40, 120, gr => { gr.fillStyle(0xdddddd); gr.fillRect(0, 0, 5, 120); gr.fillStyle(0xff4d4d); gr.fillTriangle(5, 4, 40, 18, 5, 32); });
      g.tex('nube', 90, 40, gr => { gr.fillStyle(0xffffff, 0.9); gr.fillCircle(25, 25, 18); gr.fillCircle(48, 18, 18); gr.fillCircle(68, 26, 15); gr.fillRect(25, 25, 45, 15); });

      // partida nueva (botón Jugar) vs. pasar de nivel (g.siguiente)
      if (!g.siguiente) { g.nivel = 1; g.vidas = 3; g.semilla = Math.floor(Math.random() * 1e5); }
      g.siguiente = false; g.pasando = false;
      const L = generar(g.nivel, g.semilla), H = ROWS * T, W = L.ancho * T;
      sc.physics.world.setBounds(0, 0, W, H + 200);
      sc.cameras.main.setBounds(0, 0, W, H);
      for (let i = 0; i < L.ancho / 6; i++) sc.add.image(i * 200 + Math.random() * 100, 40 + Math.random() * 120, 'nube').setScrollFactor(0.3);
      g.solido = new Set();
      const piso = sc.physics.add.staticGroup(), plats = sc.physics.add.staticGroup();
      L.suelo.forEach((h, x) => { for (let r = 0; r < h; r++) { piso.create(x * T + T / 2, H - r * T - T / 2, r === h - 1 ? 'pasto' : 'tierra'); g.solido.add(x + ',' + r); } });
      const monedas = sc.physics.add.group({ allowGravity: false }), enemigos = sc.physics.add.group(), pinchos = sc.physics.add.staticGroup();
      for (const c of L.cosas) {
        const px = c.x * T + T / 2, py = H - c.y * T - T / 2;
        if (c.t === 'plat') { plats.create(px, py + 10, 'plat'); g.solido.add(c.x + ',' + c.y); }
        if (c.t === 'moneda') monedas.create(px, py, 'pl-moneda');
        if (c.t === 'enemigo') { const e = enemigos.create(px, py, 'enemigo'); e.dir = -1; }
        if (c.t === 'pincho') pinchos.create(px, py + 8, 'pincho').refreshBody();
      }
      plats.children.iterate(p => { p.body.checkCollision.down = false; p.body.checkCollision.left = false; p.body.checkCollision.right = false; });
      const ultimo = L.suelo.length - 4, hf = L.suelo[ultimo] || 3;
      g.meta = sc.physics.add.staticImage(ultimo * T, H - hf * T - 60, 'bandera');
      g.p = sc.physics.add.sprite(3 * T, H - 6 * T, 'heroe').setCollideWorldBounds(false);
      g.p.body.setSize(20, 30);
      sc.physics.add.collider(g.p, piso); sc.physics.add.collider(g.p, plats);
      sc.physics.add.collider(enemigos, piso); sc.physics.add.collider(enemigos, plats);
      sc.physics.add.overlap(g.p, monedas, (p, m) => { m.destroy(); g.add(10); g.sfx('coin'); });
      sc.physics.add.overlap(g.p, pinchos, () => herir(g));
      sc.physics.add.overlap(g.p, enemigos, (p, e) => {
        if (p.body.velocity.y > 0 && p.body.bottom < e.body.center.y + 4) { e.destroy(); p.setVelocityY(-380); g.add(50); g.sfx('hit'); }
        else herir(g);
      });
      sc.physics.add.overlap(g.p, g.meta, () => {
        if (g.pasando) return; g.pasando = true; g.add(200 + g.vidas * 50); g.sfx('win');
        if (g.nivel >= 3) return g.win(`Completaste los 3 niveles con ${g.score} puntos`);
        g.nivel++; g.siguiente = true; sc.time.delayedCall(400, () => sc.scene.restart());
      });
      sc.cameras.main.startFollow(g.p, true, 0.12, 0.12);
      g.enemigos = enemigos; g.coyote = 0; g.buffer = 0; g.inv = 0; g.H = H;
      g.hud(`Nivel ${g.nivel}/3 · Vidas ${g.vidas}`);
    },
    update(g, dt) {
      const p = g.p; if (!p || !p.body) return;
      const izq = g.down('ArrowLeft', 'a'), der = g.down('ArrowRight', 'd');
      p.setVelocityX(izq ? -210 : der ? 210 : p.body.velocity.x * 0.8);
      if (izq) p.setFlipX(true); if (der) p.setFlipX(false);
      const enPiso = p.body.blocked.down || p.body.touching.down;
      g.coyote = enPiso ? 0.1 : g.coyote - dt;
      g.buffer = g.hit(' ', 'ArrowUp', 'w') ? 0.12 : g.buffer - dt;
      if (g.buffer > 0 && g.coyote > 0) { p.setVelocityY(-480); g.coyote = 0; g.buffer = 0; g.sfx('jump'); }
      if (!g.down(' ', 'ArrowUp', 'w') && p.body.velocity.y < -200) p.setVelocityY(p.body.velocity.y * 0.85); // salto variable
      if (g.inv > 0) { g.inv -= dt; p.setAlpha(Math.floor(g.inv * 10) % 2 ? 0.4 : 1); } else p.setAlpha(1);
      g.enemigos.children.iterate(e => {
        if (!e || !e.body) return;
        const cx = Math.floor((e.x + e.dir * 16) / T), fila = Math.round((g.H - e.body.bottom) / T) - 1;
        if (e.body.blocked.left) e.dir = 1; else if (e.body.blocked.right) e.dir = -1;
        else if (e.body.blocked.down && !g.solido.has(cx + ',' + fila)) e.dir *= -1; // no caerse del borde
        e.setVelocityX(e.dir * 70); e.setFlipX(e.dir > 0);
      });
      if (p.y > g.H + 60) { herir(g, true); }
    },
  },
});

function herir(g, cayo) {
  if (g.inv > 0 && !cayo) return;
  g.vidas--; g.sfx('hit');
  g.scene.cameras.main.shake(200, 0.01);
  if (g.vidas <= 0) return g.over(`Llegaste al nivel ${g.nivel}`);
  g.inv = 1.5;
  if (cayo) { g.p.setPosition(3 * T, g.H - 6 * T); g.p.setVelocity(0, 0); }
  else g.p.setVelocity(-g.p.body.velocity.x - 150 * (g.p.flipX ? -1 : 1), -300);
  g.hud(`Nivel ${g.nivel}/3 · Vidas ${g.vidas}`);
}
