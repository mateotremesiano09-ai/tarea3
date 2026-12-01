// Vóley (Phaser para dibujar; física propia): jugadores semicirculares, rebote pelota–jugador por la normal del choque,
// red sólida y punto cuando la pelota toca el piso. La CPU anticipa dónde va a caer la pelota.
const W = 760, H = 440, PISO = H - 40, RED_X = W / 2, RED_H = 120, PR = 42, BR = 14, GRAV = 900;

function saque(g, lado) {
  g.b = { x: lado < 0 ? 160 : W - 160, y: 120, vx: 0, vy: 0 };
  g.yo = { x: 160, y: PISO, vx: 0, vy: 0 }; g.cpu = { x: W - 160, y: PISO, vx: 0, vy: 0 };
  g.espera = 0.8;
}
function caida(g) { // predicción simple del x donde la pelota baja a la altura del jugador
  let { x, y, vx, vy } = g.b;
  for (let i = 0; i < 240; i++) { vy += GRAV / 60; x += vx / 60; y += vy / 60; if (x < BR || x > W - BR) vx *= -1; if (y > PISO - PR && vy > 0) break; }
  return x;
}

Kit.game({
  w: W, h: H, bg: '#ffe8a3',
  controls: '← → / A D moverse · ↑ / W saltar. Que la pelota no toque el piso de tu lado. Primero a 7.',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowRight'],
  phaser: {
    create(g) {
      const sc = this;
      g.gr = sc.add.graphics(); g.a = 0; g.c = 0;
      g.txt = sc.add.text(W / 2, 40, '', { fontFamily: 'system-ui', fontSize: '34px', fontStyle: 'bold', color: '#5a3a1a' }).setOrigin(0.5);
      saque(g, -1);
    },
    update(g, dt) {
      const sc = this;
      const mueve = (j, izq, der, salta, min, max) => {
        j.vx = (der ? 1 : 0) * 330 - (izq ? 1 : 0) * 330;
        if (salta && j.y >= PISO) j.vy = -520;
        j.vy += GRAV * dt; j.x += j.vx * dt; j.y = Math.min(PISO, j.y + j.vy * dt); if (j.y >= PISO) j.vy = 0;
        j.x = Phaser.Math.Clamp(j.x, min, max);
      };
      mueve(g.yo, g.down('ArrowLeft', 'a'), g.down('ArrowRight', 'd'), g.down('ArrowUp', 'w', ' '), PR, RED_X - PR - 4);
      // CPU: se ubica un poco detrás del punto de caída para pegarle hacia la red
      const b = g.b, objetivo = b.x > RED_X - 40 ? caida(g) + 14 : W - 170;
      const dif = objetivo - g.cpu.x, salta = b.x > RED_X && Math.abs(b.x - g.cpu.x) < 60 && b.y < PISO - 100 && b.y > PISO - 230 && b.vy > -50;
      mueve(g.cpu, dif < -8, dif > 8, salta, RED_X + PR + 4, W - PR);
      if (g.espera > 0) { g.espera -= dt; dibujar(g); return; }
      const pasos = 4;
      for (let s = 0; s < pasos; s++) {
        const h = dt / pasos;
        b.vy += GRAV * h; b.x += b.vx * h; b.y += b.vy * h;
        if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx); } if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx); }
        if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy); }
        // red (rectángulo delgado)
        if (b.y > PISO - RED_H - BR && Math.abs(b.x - RED_X) < 4 + BR) {
          if (b.y < PISO - RED_H) { b.vy = -Math.abs(b.vy) * 0.8; b.y = PISO - RED_H - BR; }
          else { b.vx = (b.x < RED_X ? -1 : 1) * Math.abs(b.vx) * 0.8; b.x = RED_X + (b.x < RED_X ? -4 - BR : 4 + BR); }
        }
        for (const j of [g.yo, g.cpu]) {
          const dx = b.x - j.x, dy = b.y - j.y, d = Math.hypot(dx, dy);
          if (d < PR + BR && dy < 10) {
            const nx = dx / d, ny = dy / d; b.x = j.x + nx * (PR + BR); b.y = j.y + ny * (PR + BR);
            const rvx = b.vx - j.vx, rvy = b.vy - j.vy, vn = rvx * nx + rvy * ny;
            if (vn < 0) { b.vx -= 1.85 * vn * nx; b.vy -= 1.85 * vn * ny; b.vx += j.vx * 0.3; b.vy = Math.min(b.vy, -380); g.tone(300, 0.05, 'square', 0.03); }
            const sp = Math.hypot(b.vx, b.vy); if (sp > 900) { b.vx *= 900 / sp; b.vy *= 900 / sp; }
          }
        }
        if (b.y > PISO - BR) {
          const puntoYo = b.x > RED_X;
          if (puntoYo) { g.a++; g.score = g.a; g.sfx('coin'); } else { g.c++; g.sfx('bad'); }
          sc.cameras.main.shake(120, 0.006);
          if (g.a >= 7) return g.win(`${g.a} a ${g.c}`);
          if (g.c >= 7) return g.over(`${g.a} a ${g.c}`);
          saque(g, puntoYo ? 1 : -1); break;
        }
      }
      dibujar(g);
      g.hud(`Vos ${g.a} - ${g.c} CPU`);
    },
  },
});

function dibujar(g) {
  const gr = g.gr.clear();
  gr.fillStyle(0x87ceeb).fillRect(0, 0, W, PISO - 60);
  gr.fillStyle(0xf4d58d).fillRect(0, PISO - 60, W, H);
  gr.fillStyle(0xffffff, 0.8).fillCircle(120, 70, 40);
  gr.fillStyle(0x555555).fillRect(RED_X - 4, PISO - RED_H, 8, RED_H);
  gr.lineStyle(1, 0xffffff, 0.6); for (let y = PISO - RED_H; y < PISO - RED_H + 50; y += 10) gr.lineBetween(RED_X - 4, y, RED_X + 4, y);
  for (const [j, c] of [[g.yo, 0x4d7cff], [g.cpu, 0xff5d7a]]) {
    gr.fillStyle(0x000000, 0.15).fillEllipse(j.x, PISO + 4, PR * 1.8, 10);
    gr.fillStyle(0x333333).fillRect(j.x - 18, j.y - 8, 8, 8).fillRect(j.x + 10, j.y - 8, 8, 8); // piernas
    gr.fillStyle(c).fillRoundedRect(j.x - PR + 4, j.y - PR - 6, (PR - 4) * 2, PR - 2, 18);
    gr.fillStyle(0xffffff, 0.25).fillRoundedRect(j.x - PR + 10, j.y - PR, 30, 8, 4);
    const ex = j.x + Phaser.Math.Clamp((g.b.x - j.x) / 30, -8, 8);
    gr.fillStyle(0xffffff).fillCircle(ex + (j === g.yo ? 10 : -10), j.y - 24, 8).fillStyle(0x000000).fillCircle(ex + (j === g.yo ? 12 : -12) + Phaser.Math.Clamp((g.b.x - j.x) / 60, -3, 3), j.y - 24 + Phaser.Math.Clamp((g.b.y - j.y) / 60, -3, 3), 4);
  }
  gr.fillStyle(0x000000, 0.15).fillEllipse(g.b.x, PISO + 4, 20, 6);
  gr.fillStyle(0xffffff).fillCircle(g.b.x, g.b.y, BR); gr.lineStyle(2, 0x4d7cff).strokeCircle(g.b.x, g.b.y, BR);
  g.txt.setText(`${g.a}   ${g.c}`);
}
