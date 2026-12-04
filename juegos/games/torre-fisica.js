// Torre Física (Phaser + Matter.js): una grúa lleva bloques de distintos tamaños; los soltás y la física hace el resto.
// La altura cuenta solo con bloques quietos. Si se te caen 3, perdés.
const W = 480, H = 640, BASE_Y = H - 40;

Kit.game({
  medallas: [15, 30, 45],
  w: W, h: H, bg: '#1b2140',
  physics: { default: 'matter', matter: { gravity: { y: 1 }, debug: false } },
  controls: 'Clic o Espacio para soltar el bloque de la grúa. Construí lo más alto posible.',
  pad: [' '],
  scoreLabel: 'Altura',
  phaser: {
    create(g) {
      const sc = this;
      g.tex('tf-base', 220, 30, gr => { gr.fillStyle(0x495057); gr.fillRect(0, 0, 220, 30); gr.fillStyle(0x868e96); gr.fillRect(0, 0, 220, 6); });
      sc.matter.add.image(W / 2, BASE_Y + 15, 'tf-base', null, { isStatic: true, friction: 1 });
      g.bloques = []; g.vidas = 3; g.alturaMax = 0; g.camY = 0; g.dir = 1; g.gx = W / 2; g.espera = 0;
      g.cuerda = sc.add.graphics();
      nuevoBloque(g);
      for (let i = 0; i < 20; i++) sc.add.circle(Phaser.Math.Between(0, W), Phaser.Math.Between(-3000, H), Phaser.Math.Between(1, 2), 0xffffff, 0.5);
    },
    update(g, dt) {
      const sc = this, cam = sc.cameras.main;
      g.gx += g.dir * (120 + g.bloques.length * 4) * dt;
      if (g.gx < 60) g.dir = 1; if (g.gx > W - 60) g.dir = -1;
      const topY = cam.scrollY + 60;
      g.cuerda.clear().lineStyle(3, 0xadb5bd).lineBetween(g.gx, cam.scrollY, g.gx, topY - 14).fillStyle(0xffd23d).fillRect(g.gx - 30, cam.scrollY, 60, 8);
      if (g.actual) { g.actual.setPosition(g.gx, topY + g.actual.height / 2); g.actual.setVelocity(0, 0); g.actual.setAngularVelocity(0); g.actual.setRotation(0); }
      if ((g.mouse.click || g.hit(' ')) && g.actual && g.espera <= 0) {
        g.actual.setStatic(false); g.actual.setIgnoreGravity(false); g.bloques.push(g.actual); g.actual = null; g.espera = 0.9; g.sfx('click');
      }
      if (g.espera > 0 && (g.espera -= dt) <= 0) nuevoBloque(g);
      // altura: bloques casi quietos
      let alto = 0;
      for (const b of [...g.bloques]) {
        if (b.y > BASE_Y + 200) { b.destroy(); g.bloques.splice(g.bloques.indexOf(b), 1); g.vidas--; g.sfx('bad'); cam.shake(200, 0.01); if (g.vidas <= 0) return g.over(`Altura máxima: ${g.alturaMax}`); continue; }
        // solo cuenta si lleva medio segundo quieto (al soltarlo de la grúa también tiene velocidad 0 en el aire)
        b.quieto = Math.hypot(b.body.velocity.x, b.body.velocity.y) < 0.15 ? (b.quieto || 0) + dt : 0;
        if (b.quieto > 0.5) alto = Math.max(alto, Math.round((BASE_Y - (b.y - b.height / 2)) / 10));
      }
      if (alto > g.alturaMax) { g.alturaMax = alto; g.score = alto; }
      // la cámara sube con la torre
      const objetivo = Math.min(0, BASE_Y - alto * 10 - H * 0.6); // sigue la torre actual (si se derrumba, la cámara baja)
      cam.scrollY = Phaser.Math.Linear(cam.scrollY, objetivo, 0.05);
      g.hud(`Vidas ${g.vidas} · Bloques ${g.bloques.length}`);
    },
  },
});

function nuevoBloque(g) {
  const sc = g.scene, w = Phaser.Math.Between(50, 120), h = Phaser.Math.Between(24, 44), key = `tf-b${w}x${h}`;
  const col = Phaser.Display.Color.HSVToRGB(Math.random(), 0.55, 0.95).color;
  if (sc.textures.exists('tf-bloque') && !sc.textures.exists(key)) {
    // bloque pixel: ladrillo de arte repetido a 3x, teñido con el color al azar
    const src = sc.textures.get('tf-bloque').getSourceImage(), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y += 24) for (let x = 0; x < w; x += 24) cx.drawImage(src, x, y, 24, 24);
    cx.globalCompositeOperation = 'multiply'; cx.fillStyle = '#' + col.toString(16).padStart(6, '0'); cx.fillRect(0, 0, w, h);
    cx.globalCompositeOperation = 'source-over'; cx.strokeStyle = '#0e0b1a'; cx.lineWidth = 2; cx.strokeRect(1, 1, w - 2, h - 2);
    sc.textures.addCanvas(key, cv);
  }
  g.tex(key, w, h, gr => { gr.fillStyle(col); gr.fillRect(0, 0, w, h); gr.fillStyle(0xffffff, 0.25); gr.fillRect(0, 0, w, 5); gr.lineStyle(2, 0x000000, 0.25); gr.strokeRect(1, 1, w - 2, h - 2); });
  g.actual = sc.matter.add.image(g.gx, sc.cameras.main.scrollY + 80, key, null, { friction: 0.9, frictionStatic: 1, restitution: 0.02, density: 0.003 });
  g.actual.setStatic(true);
}
