// Mazmorra (Phaser, arcade): 3 pisos de 3x3 salas conectadas por un árbol aleatorio de puertas.
// La cámara pasa de sala en sala. Hay que encontrar la llave para abrir la escalera.
const T = 32, RW = 20, RH = 15, W = RW * T, H = RH * T, N = 3;

function generar(g) {
  // árbol generador entre salas + 1 puerta extra
  const puertas = new Set(), vis = new Set(['0,0']), pila = [[0, 0]];
  while (pila.length) {
    const [x, y] = pila[pila.length - 1];
    const op = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < N && y + dy < N && !vis.has(`${x + dx},${y + dy}`));
    if (!op.length) { pila.pop(); continue; }
    const [dx, dy] = Phaser.Utils.Array.GetRandom(op);
    puertas.add([x, y, x + dx, y + dy].join()); puertas.add([x + dx, y + dy, x, y].join());
    vis.add(`${x + dx},${y + dy}`); pila.push([x + dx, y + dy]);
  }
  const hay = (a, b, c, d) => puertas.has([a, b, c, d].join());
  const sc = g.scene, muros = sc.physics.add.staticGroup();
  for (let ry = 0; ry < N; ry++) for (let rx = 0; rx < N; rx++) {
    const ox = rx * W, oy = ry * H;
    for (let x = 0; x < RW; x++) for (let y = 0; y < RH; y++) {
      const borde = x === 0 || y === 0 || x === RW - 1 || y === RH - 1;
      const enPuerta = (y === 0 && x >= 8 && x <= 11 && hay(rx, ry, rx, ry - 1)) || (y === RH - 1 && x >= 8 && x <= 11 && hay(rx, ry, rx, ry + 1)) ||
        (x === 0 && y >= 6 && y <= 8 && hay(rx, ry, rx - 1, ry)) || (x === RW - 1 && y >= 6 && y <= 8 && hay(rx, ry, rx + 1, ry));
      if (borde && !enPuerta) muros.create(ox + x * T + T / 2, oy + y * T + T / 2, 'mz-muro');
      else sc.add.image(ox + x * T + T / 2, oy + y * T + T / 2, (x + y) % 2 ? 'mz-piso' : 'mz-piso2').setDepth(-1);
    }
    // columnas decorativas que también estorban
    if (rx + ry > 0) for (let k = 0; k < 2; k++) muros.create(ox + Phaser.Math.Between(4, RW - 5) * T + T / 2, oy + Phaser.Math.Between(3, RH - 4) * T + T / 2, 'mz-muro');
  }
  return muros;
}

Kit.game({
  medallas: [400, 1000, 1800],
  w: W, h: H, bg: '#111',
  controls: 'Flechas / WASD moverse · Espacio atacar con la espada · Buscá la llave y la escalera',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', ' '],
  phaser: {
    create(g) {
      const sc = this;
      g.tex('mz-muro', T, T, gr => { gr.fillStyle(0x4a4560); gr.fillRect(0, 0, T, T); gr.fillStyle(0x5c5675); gr.fillRect(1, 1, 14, 14); gr.fillRect(17, 17, 14, 14); gr.fillStyle(0x3a3550); gr.fillRect(17, 1, 14, 14); gr.fillRect(1, 17, 14, 14); });
      g.tex('mz-piso', T, T, gr => { gr.fillStyle(0x2a2533); gr.fillRect(0, 0, T, T); });
      g.tex('mz-piso2', T, T, gr => { gr.fillStyle(0x2e2938); gr.fillRect(0, 0, T, T); });
      g.tex('mz-heroe', 26, 26, gr => { gr.fillStyle(0x4dabf7); gr.fillRoundedRect(0, 4, 26, 22, 6); gr.fillStyle(0xffd8a8); gr.fillCircle(13, 9, 8); gr.fillStyle(0x222222); gr.fillRect(9, 7, 3, 3); gr.fillRect(15, 7, 3, 3); });
      g.tex('mz-esq', 26, 28, gr => { gr.fillStyle(0xe9ecef); gr.fillCircle(13, 9, 9); gr.fillRect(8, 16, 10, 12); gr.fillStyle(0x000000); gr.fillCircle(9, 9, 3); gr.fillCircle(17, 9, 3); gr.fillStyle(0xadb5bd); gr.fillRect(4, 18, 18, 3); });
      g.tex('mz-llave', 24, 14, gr => { gr.fillStyle(0xffd43b); gr.fillCircle(6, 7, 6); gr.fillRect(10, 5, 14, 4); gr.fillRect(18, 9, 3, 5); gr.fillStyle(0x2a2533); gr.fillCircle(6, 7, 2); });
      g.tex('mz-esc', 32, 32, gr => { gr.fillStyle(0x111111); gr.fillRect(0, 0, 32, 32); gr.fillStyle(0x6b5a3a); for (let i = 0; i < 4; i++) gr.fillRect(4 + i * 3, 4 + i * 7, 24 - i * 6, 5); });
      g.tex('mz-poc', 16, 20, gr => { gr.fillStyle(0xff4d6d); gr.fillCircle(8, 13, 7); gr.fillStyle(0xdddddd); gr.fillRect(5, 0, 6, 6); });
      g.tex('mz-tajo', 40, 40, gr => { gr.lineStyle(5, 0xffffff, 0.9); gr.beginPath(); gr.arc(20, 20, 16, -1.2, 1.2); gr.strokePath(); });
      if (!g.siguiente) { g.piso = 1; g.vida = 6; } g.siguiente = false; g.bajando = false;
      sc.physics.world.setBounds(0, 0, W * N, H * N);
      const muros = generar(g);
      const salas = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (x + y) salas.push([x, y]);
      Phaser.Utils.Array.Shuffle(salas);
      const centro = ([x, y]) => [x * W + W / 2 + Phaser.Math.Between(-150, 150), y * H + H / 2 + Phaser.Math.Between(-80, 80)];
      const [lx, ly] = centro(salas[0]), salaEsc = salas.reduce((a, b) => (b[0] + b[1] > a[0] + a[1] && b !== salas[0] ? b : a), salas[1]);
      g.llave = sc.physics.add.staticImage(lx, ly, 'mz-llave');
      g.esc = sc.physics.add.staticImage(salaEsc[0] * W + W / 2, salaEsc[1] * H + H / 2, 'mz-esc');
      g.tieneLlave = false;
      g.p = sc.physics.add.sprite(W / 2, H / 2, 'mz-heroe'); g.p.body.setSize(20, 20); g.dir = [1, 0];
      g.enem = sc.physics.add.group(); g.pocs = sc.physics.add.staticGroup();
      for (const s of salas) {
        for (let k = 0; k < 1 + g.piso + (Math.random() < 0.5 ? 1 : 0); k++) { const [x, y] = centro(s); const e = g.enem.create(x, y, 'mz-esq'); e.hp = 1 + g.piso; e.sala = s.join(); e.stun = 0; }
        if (Math.random() < 0.35) { const [x, y] = centro(s); g.pocs.create(x, y, 'mz-poc'); }
      }
      sc.physics.add.collider(g.p, muros); sc.physics.add.collider(g.enem, muros); sc.physics.add.collider(g.enem, g.enem);
      sc.physics.add.overlap(g.p, g.llave, () => { g.tieneLlave = true; g.llave.destroy(); g.sfx('power'); g.add(100); });
      sc.physics.add.overlap(g.p, g.pocs, (p, o) => { if (g.vida < 6) { g.vida = Math.min(6, g.vida + 2); o.destroy(); g.sfx('coin'); } });
      sc.physics.add.overlap(g.p, g.esc, () => {
        if (!g.tieneLlave || g.bajando) return;
        g.bajando = true; g.add(300); g.sfx('win');
        if (g.piso >= 3) return g.win(`Escapaste de los 3 pisos con ${g.vida} corazones`);
        g.piso++; g.siguiente = true; sc.time.delayedCall(300, () => sc.scene.restart());
      });
      sc.physics.add.overlap(g.p, g.enem, (p, e) => {
        if (g.inv > 0 || e.stun > 0) return;
        g.vida--; g.inv = 1; g.sfx('hit'); sc.cameras.main.shake(150, 0.01);
        const a = Math.atan2(p.y - e.y, p.x - e.x); p.setVelocity(Math.cos(a) * 400, Math.sin(a) * 400); g.empuje = 0.15;
        if (g.vida <= 0) g.over(`Caíste en el piso ${g.piso}`);
      });
      g.tajo = sc.add.image(0, 0, 'mz-tajo').setVisible(false).setDepth(5);
      g.inv = 0; g.atk = 0; g.empuje = 0; g.sala = '0,0';
      g.salaLlave = salas[0].join(); g.salaEsc = salaEsc.join(); g.visitadas = new Set(['0,0']);
      g.mapa = sc.add.graphics().setScrollFactor(0).setDepth(20);
      sc.cameras.main.setScroll(0, 0);
    },
    update(g, dt) {
      const sc = this, p = g.p;
      g.inv -= dt; g.atk -= dt; g.empuje -= dt;
      const vx = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0), vy = (g.down('ArrowDown', 's') ? 1 : 0) - (g.down('ArrowUp', 'w') ? 1 : 0);
      if (vx || vy) g.dir = [vx, vy];
      if (g.empuje <= 0) p.setVelocity(vx * 170, vy * 170);
      p.setAlpha(g.inv > 0 ? 0.5 : 1);
      // cámara por salas
      const sx = Math.floor(p.x / W), sy = Math.floor(p.y / H), sala = sx + ',' + sy;
      if (sala !== g.sala) { g.sala = sala; g.visitadas.add(sala); sc.tweens.add({ targets: sc.cameras.main, scrollX: sx * W, scrollY: sy * H, duration: 250 }); }
      // ataque
      if (g.hit(' ') && g.atk <= -0.15) {
        g.atk = 0.15; g.sfx('shoot');
        const hx = p.x + g.dir[0] * 26, hy = p.y + g.dir[1] * 26;
        g.tajo.setPosition(hx, hy).setRotation(Math.atan2(g.dir[1], g.dir[0])).setVisible(true);
        g.enem.children.iterate(e => {
          if (!e || Phaser.Math.Distance.Between(hx, hy, e.x, e.y) > 30) return;
          e.hp--; e.stun = 0.35; const a = Math.atan2(e.y - p.y, e.x - p.x); e.setVelocity(Math.cos(a) * 320, Math.sin(a) * 320); e.setTint(0xff6666);
          if (e.hp <= 0) { g.add(50); g.sfx('hit'); const c = sc.add.circle(e.x, e.y, 6, 0xffffff); sc.tweens.add({ targets: c, radius: 24, alpha: 0, duration: 300, onComplete: () => c.destroy() }); e.destroy(); }
        });
      }
      if (g.atk <= 0) g.tajo.setVisible(false);
      g.enem.children.iterate(e => {
        if (!e) return;
        if (e.stun > 0) { e.stun -= dt; if (e.stun <= 0) e.clearTint(); return; }
        if (e.sala === g.sala) { const a = Math.atan2(p.y - e.y, p.x - e.x), sp = 55 + g.piso * 15; e.setVelocity(Math.cos(a) * sp, Math.sin(a) * sp); }
        else e.setVelocity(0, 0);
      });
      // minimapa 3x3: visitadas, actual, y llave/escalera una vez descubiertas
      const m = g.mapa.clear(), MS = 14;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const k = x + ',' + y, vista = g.visitadas.has(k);
        m.fillStyle(k === g.sala ? 0xffffff : vista ? 0x6c6880 : 0x24212e, 0.9).fillRect(W - 12 - (N - x) * (MS + 3), 10 + y * (MS + 3), MS, MS);
        if (vista && k === g.salaLlave && !g.tieneLlave) m.fillStyle(0xffd43b).fillCircle(W - 12 - (N - x) * (MS + 3) + MS / 2, 10 + y * (MS + 3) + MS / 2, 4);
        if (vista && k === g.salaEsc) m.fillStyle(0x51cf66).fillCircle(W - 12 - (N - x) * (MS + 3) + MS / 2, 10 + y * (MS + 3) + MS / 2, 4);
      }
      g.hud(`Piso ${g.piso}/3 · Vida ${'♥'.repeat(Math.max(0, g.vida))} · ${g.tieneLlave ? 'Tenés la llave' : 'Buscá la llave'}`);
    },
  },
});
