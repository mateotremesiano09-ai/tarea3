// Esquí 3D (three.js sobre el kit pixel): bajás la montaña pasando entre los banderines de cada puerta.
// Pasar una puerta suma tiempo y puntos; saltearla resta tiempo; chocar un pino te frena y resta tiempo.
// Rejugable: las puertas cambian de lugar y de ancho, agacharte acelera pero dobla peor,
// y la racha de puertas seguidas multiplica los puntos.
const W = 640, H = 420, LEJOS = -150, ANCHO = 14;

function puerta(g, z) {
  const T = g.T, x = g.clamp((g.ultX || 0) + g.rnd(-6, 6), -ANCHO + 3, ANCHO - 3), ancho = g.rnd(Math.max(2.4, 4.2 - g.puertas * 0.05), 4.6);
  g.ultX = x; const color = g.puertas % 2 ? 0x2b5bd7 : 0xe03131, p = { x, z, ancho, banderas: [] };
  for (const lado of [-1, 1]) {
    const palo = new T.Mesh(g.geo('CylinderGeometry', 0.05, 0.05, 1.6, 4), new T.MeshLambertMaterial({ color: 0x222222 }));
    palo.position.set(x + lado * ancho / 2, 0.8, z); g.escena3.add(palo);
    const tela = new T.Mesh(g.geo('PlaneGeometry', 0.7, 0.5), new T.MeshLambertMaterial({ map: g.texturaPixel('bandera'), color, side: T.DoubleSide }));
    tela.position.set(x + lado * ancho / 2 + lado * 0.35, 1.35, z); g.escena3.add(tela);
    p.banderas.push(palo, tela);
  }
  g.lista.push(p);
}
function pino(g, z) {
  const T = g.T, x = g.rnd(-ANCHO - 6, ANCHO + 6);
  if (g.lista.some(p => p.banderas && Math.abs(p.z - z) < 4 && Math.abs(p.x - x) < p.ancho / 2 + 1.5)) return; // no tapar puertas
  const grupo = new T.Group(), esc = g.rnd(0.8, 1.5);
  const copa = new T.Mesh(g.geo('ConeGeometry', 1, 2.6, 6), g.matPino); copa.position.y = 2; grupo.add(copa);
  const copa2 = new T.Mesh(g.geo('ConeGeometry', 0.75, 1.8, 6), g.matPino); copa2.position.y = 3; grupo.add(copa2);
  const tronco = new T.Mesh(g.geo('CylinderGeometry', 0.18, 0.22, 0.8, 5), new T.MeshLambertMaterial({ color: 0x6b4420 })); tronco.position.y = 0.4; grupo.add(tronco);
  grupo.scale.setScalar(esc); grupo.position.set(x, 0, z); g.escena3.add(grupo); g.lista.push({ x, z, pino: grupo, r: 0.7 * esc });
}

Kit.game({
  w: W, h: H, px: 2, bg: '#bfe3ff', niebla: 70, fov: 60, res3: 0.5, medallas: [500, 1300, 2500],
  controls: '← → doblar · ↓ agacharse (más rápido, dobla peor) · pasá entre los banderines · esquivá los pinos',
  pad: ['ArrowLeft', 'ArrowDown', 'ArrowRight'],
  tres: {
    crear(g, T) {
      g.escena3.add(new T.HemisphereLight(0xffffff, 0x8899bb, 0.9));
      const sol = new T.DirectionalLight(0xffffff, 0.6); sol.position.set(4, 10, 3); g.escena3.add(sol);
      g.texNieve = g.texturaPixel('nieve', 20, 40);
      const piso = new T.Mesh(new T.PlaneGeometry(120, 240), new T.MeshLambertMaterial({ map: g.texNieve }));
      piso.rotation.x = -Math.PI / 2; piso.position.z = -100; g.escena3.add(piso);
      g.matPino = new T.MeshLambertMaterial({ map: g.texturaPixel('pino'), flatShading: true });
      // esquiador: cuerpo de cajitas + esquís
      g.yo = new T.Group();
      const caja = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c, flatShading: true })); m.position.set(x, y, z); g.yo.add(m); return m; };
      caja(0.12, 0.05, 1.6, 0xffd23d, -0.18, 0.03, 0); caja(0.12, 0.05, 1.6, 0xffd23d, 0.18, 0.03, 0);
      g.piernas = caja(0.45, 0.55, 0.3, 0x1c1440, 0, 0.35, 0); g.torso = caja(0.55, 0.55, 0.35, 0xe03131, 0, 0.85, 0);
      g.cabeza = caja(0.32, 0.32, 0.32, 0xffd8a8, 0, 1.3, 0); caja(0.34, 0.12, 0.34, 0x4dd4ff, 0, 1.47, 0);
      g.escena3.add(g.yo);
      g.lista = []; g.vel = 10; g.x = 0; g.vx = 0; g.tiempo = 30; g.racha = 0; g.puertas = 0; g.dist = 0; g.prox = -20; g.proxPino = -10; g.golpe = 0;
      while (g.prox > LEJOS) { puerta(g, g.prox); g.puertas++; g.prox -= g.rnd(14, 20); }
      g.puertas = 0;
      while (g.proxPino > LEJOS) { pino(g, g.proxPino); g.proxPino -= g.rnd(2, 4); }
    },
    actualizar(g, dt) {
      const agachado = g.down('ArrowDown', 's'), giro = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0);
      let gi = giro; if (g.mouse.down) gi = g.clamp((g.mouse.x / W - 0.5) * 3, -1, 1);
      g.vx += (gi * (agachado ? 7 : 12) - g.vx) * Math.min(1, dt * 4);
      g.x = g.clamp(g.x + g.vx * dt, -ANCHO - 5, ANCHO + 5);
      const objetivo = agachado ? 30 : 20 - Math.abs(gi) * 4;
      g.golpe = Math.max(0, g.golpe - dt);
      g.vel += (objetivo - g.vel) * dt * (g.golpe > 0 ? 3 : 0.6);
      const dz = g.vel * dt; g.dist += dz; g.texNieve.offset.y += dz / 240 * 40;
      g.yo.position.x = g.x; g.yo.rotation.y = -g.vx * 0.06; g.yo.rotation.z = -g.vx * 0.03;
      g.torso.position.y = agachado ? 0.65 : 0.85; g.cabeza.position.y = agachado ? 1.05 : 1.3;
      g.cam3.position.set(g.x * 0.7, 3.2, 6); g.cam3.lookAt(g.x * 0.85, 0.5, -8);
      g.prox += dz; while (g.prox > LEJOS) { puerta(g, g.prox); g.prox -= g.rnd(14, 20); }
      g.proxPino += dz; while (g.proxPino > LEJOS) { pino(g, g.proxPino); g.proxPino -= g.rnd(1.6, 3.5); }
      for (const o of g.lista) {
        o.z += dz;
        if (o.banderas) {
          o.banderas.forEach(b => (b.position.z = o.z));
          if (!o.paso && o.z > 0) {
            o.paso = true; g.puertas++;
            if (Math.abs(g.x - o.x) < o.ancho / 2) { g.racha++; const m = Math.min(5, 1 + Math.floor(g.racha / 4)); g.add(20 * m); g.tiempo = Math.min(45, g.tiempo + 2.5); g.sfx('coin'); g.float(`+2.5 s ×${m}`, W / 2, 110, 'L'); }
            else { g.racha = 0; g.tiempo -= 3; g.sfx('bad'); g.float('¡Puerta perdida! -3 s', W / 2, 110, 'R'); }
          }
        } else {
          o.pino.position.z = o.z;
          if (!o.choco && Math.abs(o.z) < 0.6 && Math.abs(o.x - g.x) < o.r + 0.3) { o.choco = true; g.golpe = 0.8; g.vel = 3; g.tiempo -= 4; g.racha = 0; g.shake(12); g.sfx('hit'); g.burst(W / 2, H * 0.7, '5', 30, 240); g.float('-4 s', W / 2, H / 2, 'R'); }
        }
      }
      g.lista = g.lista.filter(o => { if (o.z > 10) { (o.banderas || [o.pino]).forEach(b => g.escena3.remove(b)); return false; } return true; });
      g.metros = (g.metros || 0) + dz; if (g.metros > 10) { g.metros -= 10; g.add(1); }
      if ((g.tiempo -= dt) <= 0) return g.over(`Bajaste ${Math.floor(g.dist)} m y pasaste ${g.puertas} puertas`);
      g.hud(`${Math.floor(g.vel * 3.6)} km/h`);
    },
  },
  draw(g) {
    const t = Math.max(0, g.tiempo || 0);
    g.rect(W / 2 - 150, 12, 300, 14, '0'); g.rect(W / 2 - 148, 14, 296 * Math.min(1, t / 45), 10, t < 8 ? 'R' : 'C');
    g.txt(`${Math.ceil(t)} s`, W / 2, 40, { s: 2, c: '1', sombra: false });
    g.txt(`${Math.floor(g.dist || 0)} m`, 14, 20, { al: 'l', s: 2, c: '1', sombra: false });
    if (g.racha >= 4) g.txt(`Racha ${g.racha}`, W - 14, 20, { al: 'r', s: 2, c: 'R', sombra: false });
  },
});
