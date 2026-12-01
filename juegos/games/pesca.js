// Pesca (Phaser): lanzamiento con potencia, peces a distintas profundidades que se acercan al anzuelo,
// picada con tiempo de reacción y un minijuego de tensión: mantené la zona verde sobre el pez para sacarlo.
const W = 720, H = 520, AGUA = 150;
const PECES = [
  { n: 'Mojarra', c: 0xa5d8ff, v: 70, pts: 10, prof: [AGUA + 40, AGUA + 160], fuerza: 0.6, w: 30 },
  { n: 'Dorado', c: 0xffd43b, v: 100, pts: 30, prof: [AGUA + 100, AGUA + 260], fuerza: 1.0, w: 44 },
  { n: 'Tararira', c: 0x5c940d, v: 90, pts: 45, prof: [AGUA + 150, AGUA + 300], fuerza: 1.3, w: 50 },
  { n: 'Surubí', c: 0x868e96, v: 60, pts: 80, prof: [AGUA + 250, H - 30], fuerza: 1.7, w: 70 },
];

Kit.game({
  w: W, h: H, bg: '#87ceeb',
  controls: 'Mantené apretado (clic o Espacio) para cargar el lanzamiento. Cuando aparezca "¡!" apretá rápido. Para traerlo, mantené apretado para subir la barra verde.',
  pad: [' '],
  phaser: {
    create(g) {
      const sc = this;
      for (const [i, f] of PECES.entries()) g.tex('pe-' + i, f.w, f.w * 0.5, gr => { gr.fillStyle(f.c); gr.fillEllipse(f.w * 0.45, f.w * 0.25, f.w * 0.8, f.w * 0.42); gr.fillTriangle(f.w * 0.8, f.w * 0.25, f.w, 0, f.w, f.w * 0.5); gr.fillStyle(0x000000); gr.fillCircle(f.w * 0.18, f.w * 0.2, 2); });
      const gr = sc.add.graphics();
      gr.fillGradientStyle(0x4dabf7, 0x4dabf7, 0x0b3d6b, 0x0b3d6b).fillRect(0, AGUA, W, H - AGUA);
      gr.fillStyle(0x6b8e23).fillRect(0, AGUA - 20, 150, 30); gr.fillStyle(0x8b5a2b).fillRect(60, AGUA - 70, 90, 50);
      g.persona = sc.add.graphics(); g.linea = sc.add.graphics(); g.ui = sc.add.graphics();
      g.peces = [];
      for (let i = 0; i < 9; i++) nuevoPez(g);
      g.fase = 'listo'; g.carga = 0; g.anz = null; g.tiempo = 120; g.capturas = 0;
      g.msg = sc.add.text(W / 2, 30, '', { fontFamily: 'system-ui', fontSize: '20px', fontStyle: 'bold', color: '#0b2545' }).setOrigin(0.5);
      g.exc = sc.add.text(0, 0, '¡!', { fontFamily: 'system-ui', fontSize: '34px', fontStyle: 'bold', color: '#e03131' }).setOrigin(0.5).setVisible(false);
    },
    update(g, dt) {
      const sc = this, apretado = g.down(' ') || g.mouse.down, toque = g.hit(' ') || g.mouse.click;
      if ((g.tiempo -= dt) <= 0 && g.fase !== 'tirando') return g.win(`Sacaste ${g.capturas} peces por ${g.score} puntos`);
      const punta = { x: 175, y: AGUA - 110 };
      g.persona.clear().fillStyle(0x1864ab).fillRoundedRect(100, AGUA - 110, 26, 40, 6).fillStyle(0xffd8a8).fillCircle(113, AGUA - 122, 11).lineStyle(3, 0x6b4420).lineBetween(120, AGUA - 95, punta.x, punta.y);
      for (const f of g.peces) {
        if (f.enganchado) continue;
        if (g.anz && g.fase === 'esperando' && !g.anz.pez && Phaser.Math.Distance.Between(f.img.x, f.img.y, g.anz.x, g.anz.y) < 140 && Math.random() < dt * 0.8) f.interes = true;
        if (f.interes && g.anz && !g.anz.pez) {
          const a = Math.atan2(g.anz.y - f.img.y, g.anz.x - f.img.x); f.img.x += Math.cos(a) * f.t.v * 0.6 * dt; f.img.y += Math.sin(a) * f.t.v * 0.6 * dt; f.img.setFlipX(Math.cos(a) > 0);
          if (Phaser.Math.Distance.Between(f.img.x, f.img.y, g.anz.x, g.anz.y) < 12) { g.anz.pez = f; g.fase = 'pica'; g.picaT = 0.7; g.exc.setPosition(g.anz.x, g.anz.y - 40).setVisible(true); g.sfx('power'); }
        } else {
          f.img.x += f.dir * f.t.v * dt; f.img.setFlipX(f.dir > 0);
          if (f.img.x < -40 || f.img.x > W + 40) { f.dir *= -1; f.img.y = Phaser.Math.Between(...f.t.prof); }
        }
      }
      g.linea.clear(); g.ui.clear();
      if (g.fase === 'listo') {
        g.msg.setText(`Tiempo ${Math.ceil(g.tiempo)} s · Mantené apretado para lanzar`);
        if (apretado) { g.carga = Math.min(1, g.carga + dt * 0.8); g.ui.fillStyle(0x000000, 0.4).fillRect(100, AGUA - 160, 120, 10).fillStyle(0xe8590c).fillRect(100, AGUA - 160, 120 * g.carga, 10); }
        else if (g.carga > 0) { g.anz = { x: punta.x, y: punta.y, tx: 200 + g.carga * (W - 240), ty: AGUA + 40 + g.carga * (H - AGUA - 80), pez: null }; g.carga = 0; g.fase = 'volando'; g.sfx('jump'); }
      } else if (g.fase === 'volando') {
        g.anz.x = Phaser.Math.Linear(g.anz.x, g.anz.tx, 0.08); g.anz.y = Phaser.Math.Linear(g.anz.y, g.anz.ty, 0.06);
        if (Math.abs(g.anz.y - g.anz.ty) < 4) { g.fase = 'esperando'; g.espera = 0; g.sfx('click'); }
      } else if (g.fase === 'esperando') {
        g.msg.setText('Esperá que pique... (tocá para recoger)'); g.espera += dt;
        if (toque && g.espera > 0.3) { reset(g); }
      } else if (g.fase === 'pica') {
        g.picaT -= dt;
        if (toque) { g.fase = 'tirando'; g.exc.setVisible(false); g.anz.pez.enganchado = true; g.zona = 0.3; g.zv = 0; g.pezPos = 0.5; g.pezV = 0; g.progreso = 0.3; g.sfx('hit'); }
        else if (g.picaT <= 0) { g.exc.setVisible(false); g.msg.setText('Se escapó...'); g.anz.pez.interes = false; g.anz.pez = null; g.fase = 'esperando'; g.sfx('bad'); }
      } else if (g.fase === 'tirando') {
        const f = g.anz.pez, fuerza = f.t.fuerza;
        // el pez se mueve de forma errática dentro de la barra; la zona sube si apretás y cae si no
        if (Math.random() < dt * 2 * fuerza) g.pezV = Phaser.Math.FloatBetween(-0.8, 0.8) * fuerza;
        g.pezPos = Phaser.Math.Clamp(g.pezPos + g.pezV * dt, 0.05, 0.95);
        g.zv += (apretado ? 2.2 : -2.0) * dt; g.zv *= 0.96; g.zona = Phaser.Math.Clamp(g.zona + g.zv * dt, 0, 0.75); if (g.zona <= 0 || g.zona >= 0.75) g.zv *= -0.3;
        const dentro = g.pezPos >= g.zona && g.pezPos <= g.zona + 0.25;
        g.progreso += (dentro ? 0.28 : -0.2 * fuerza) * dt;
        const bx = W - 70, by = 170, bh = 300;
        g.ui.fillStyle(0x0b2545, 0.85).fillRoundedRect(bx - 6, by - 6, 40, bh + 12, 8);
        g.ui.fillStyle(0x51cf66, 0.85).fillRect(bx, by + bh * (1 - g.zona - 0.25), 28, bh * 0.25);
        g.ui.fillStyle(f.t.c).fillCircle(bx + 14, by + bh * (1 - g.pezPos), 8);
        g.ui.fillStyle(0x000000, 0.5).fillRect(bx + 40, by, 10, bh).fillStyle(0xffd43b).fillRect(bx + 40, by + bh * (1 - g.progreso), 10, bh * g.progreso);
        g.msg.setText(`¡Un ${f.t.n}! Mantené la zona verde sobre el pez`);
        f.img.x = Phaser.Math.Linear(f.img.x, g.anz.x, 0.2); f.img.y = Phaser.Math.Linear(f.img.y, g.anz.y, 0.2);
        g.anz.x = Phaser.Math.Linear(g.anz.x, punta.x + 40, dentro ? 0.004 : 0); g.anz.y = Phaser.Math.Linear(g.anz.y, AGUA, dentro ? 0.004 : 0);
        if (g.progreso >= 1) { g.add(f.t.pts); g.capturas++; g.sfx('win'); flotar(g, f.img.x, f.img.y, `${f.t.n} +${f.t.pts}`); f.img.destroy(); g.peces.splice(g.peces.indexOf(f), 1); nuevoPez(g); reset(g); }
        else if (g.progreso <= 0) { g.msg.setText('Se cortó la línea'); g.sfx('lose'); f.enganchado = false; f.interes = false; reset(g); }
      }
      if (g.anz) { g.linea.lineStyle(1, 0x222222).lineBetween(punta.x, punta.y, g.anz.x, g.anz.y).fillStyle(0xe03131).fillCircle(g.anz.x, Math.max(AGUA - 4, g.anz.y - 12), 4); }
      g.hud(`Capturas ${g.capturas}`);
    },
  },
});

function nuevoPez(g) {
  const i = Math.random() < 0.4 ? 0 : Math.random() < 0.5 ? 1 : Math.random() < 0.6 ? 2 : 3, t = PECES[i];
  const img = g.scene.add.image(Phaser.Math.Between(180, W - 20), Phaser.Math.Between(...t.prof), 'pe-' + i);
  g.peces.push({ img, t, dir: Math.random() < 0.5 ? -1 : 1, interes: false, enganchado: false });
}
function reset(g) { g.anz = null; g.fase = 'listo'; g.exc.setVisible(false); g.peces.forEach(f => (f.interes = false)); }
function flotar(g, x, y, t) { const o = g.scene.add.text(x, y, t, { fontFamily: 'system-ui', fontSize: '18px', fontStyle: 'bold', color: '#fff', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5); g.scene.tweens.add({ targets: o, y: y - 50, alpha: 0, duration: 1200, onComplete: () => o.destroy() }); }
