// Vuelo de Aros 3D (three.js sobre el kit pixel): la nave avanza sola; la movés arriba/abajo/izquierda/derecha
// para pasar por los aros (dan tiempo y puntos) y esquivar asteroides. Un reloj marca la urgencia.
// Rejugable: los aros seguidos sin fallar suben el multiplicador, la velocidad aumenta y el campo de asteroides
// se arma al azar; los aros dorados dan más tiempo.
const W = 640, H = 400, LIM_X = 6, LIM_Y = 3.6, LEJOS = -140;

function crearAro(g, z) {
  const T = g.T, dorado = Math.random() < 0.15;
  const a = new T.Mesh(g.geo('TorusGeometry', 1.4, 0.18, 6, 16), dorado ? g.mat.aroOro : g.mat.aro);
  a.position.set(g.rnd(-LIM_X + 1.5, LIM_X - 1.5), g.rnd(-LIM_Y + 1.2, LIM_Y - 1.2), z); a.dorado = dorado;
  g.escena3.add(a); g.aros.push(a);
}
function crearRoca(g, z) {
  const r = new g.T.Mesh(g.geoRoca, g.mat.roca), esc = g.rnd(0.6, 1.8);
  r.scale.setScalar(esc); r.radio = esc * 0.9;
  r.position.set(g.rnd(-LIM_X - 1, LIM_X + 1), g.rnd(-LIM_Y - 0.5, LIM_Y + 0.5), z); r.giro = [g.rnd(-1, 1), g.rnd(-1, 1)];
  g.escena3.add(r); g.rocas.push(r);
}

Kit.game({
  w: W, h: H, px: 2, bg: '#06041a', niebla: 70, fov: 70, res3: 0.5, medallas: [600, 1500, 3000],
  controls: 'Flechas / WASD o el mouse para mover la nave · pasá por los aros (dan tiempo) · esquivá los asteroides',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  tres: {
    crear(g, T) {
      g.mat = {
        aro: new T.MeshLambertMaterial({ map: g.texturaPixel('aro', 8, 1), emissive: 0x332200 }),
        aroOro: new T.MeshLambertMaterial({ color: 0xffd23d, emissive: 0x886600 }),
        roca: new T.MeshLambertMaterial({ map: g.texturaPixel('roca'), flatShading: true }),
      };
      g.geoRoca = new T.DodecahedronGeometry(1, 0);
      g.escena3.add(new T.AmbientLight(0x8888cc, 0.6));
      const sol = new T.DirectionalLight(0xffeedd, 1); sol.position.set(-3, 4, 5); g.escena3.add(sol);
      // estrellas como puntos que pasan
      const pts = new Float32Array(600 * 3); for (let i = 0; i < 600; i++) { pts[i * 3] = g.rnd(-40, 40); pts[i * 3 + 1] = g.rnd(-25, 25); pts[i * 3 + 2] = g.rnd(-150, 5); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pts, 3));
      g.estrellas = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.25 })); g.escena3.add(g.estrellas);
      const plan = new T.Sprite(new T.SpriteMaterial({ map: g.texturaPixel('planeta'), fog: false })); plan.scale.set(40, 40, 1); plan.position.set(30, 14, -200); g.escena3.add(plan);
      // nave
      g.nave = new T.Group();
      const caja = (w, h, d, c, x, y, z, rz = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c, flatShading: true })); m.position.set(x, y, z); m.rotation.z = rz; g.nave.add(m); };
      caja(0.6, 0.35, 1.6, 0xdde4ff, 0, 0, 0); caja(0.35, 0.25, 0.5, 0x4dd4ff, 0, 0.2, -0.2);
      caja(1.4, 0.08, 0.6, 0x5b6bb0, -0.8, 0, 0.3, 0.15); caja(1.4, 0.08, 0.6, 0x5b6bb0, 0.8, 0, 0.3, -0.15);
      caja(0.25, 0.25, 0.2, 0xff8a3d, -0.2, -0.05, 0.85); caja(0.25, 0.25, 0.2, 0xff8a3d, 0.2, -0.05, 0.85);
      g.escena3.add(g.nave);
      g.aros = []; g.rocas = []; g.vel = 22; g.tiempo = 25; g.mult = 1; g.racha = 0; g.vx = 0; g.vy = 0; g.prox = -30; g.proxRoca = -45; g.dist = 0;
      while (g.prox > LEJOS) { crearAro(g, g.prox); g.prox -= g.rnd(18, 26); }
      while (g.proxRoca > LEJOS) { crearRoca(g, g.proxRoca); g.proxRoca -= g.rnd(6, 10); }
    },
    actualizar(g, dt) {
      // control: teclado o mouse (la nave va hacia donde apunta el puntero)
      let ax = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0), ay = (g.down('ArrowUp', 'w') ? 1 : 0) - (g.down('ArrowDown', 's') ? 1 : 0);
      if (g.mouse.down) { ax = g.clamp((g.mouse.x / W - 0.5) * 2 * LIM_X - g.nave.position.x, -1, 1); ay = g.clamp(-(g.mouse.y / H - 0.5) * 2 * LIM_Y - g.nave.position.y, -1, 1); }
      g.vx += (ax * 9 - g.vx) * Math.min(1, dt * 6); g.vy += (ay * 7 - g.vy) * Math.min(1, dt * 6);
      const n = g.nave.position;
      n.x = g.clamp(n.x + g.vx * dt, -LIM_X, LIM_X); n.y = g.clamp(n.y + g.vy * dt, -LIM_Y, LIM_Y);
      g.nave.rotation.z = -g.vx * 0.06; g.nave.rotation.x = g.vy * 0.05;
      g.cam3.position.set(n.x * 0.6, n.y * 0.6 + 1.2, 6); g.cam3.lookAt(n.x * 0.8, n.y * 0.8, -10);
      g.vel = Math.min(48, g.vel + dt * 0.5); const dz = g.vel * dt; g.dist += dz;
      g.tiempo -= dt; if (g.tiempo <= 0) return g.over(`Se te acabó el tiempo. Volaste ${Math.floor(g.dist)} m`);
      // mover el mundo
      const pos = g.estrellas.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) { let z = pos.getZ(i) + dz * 1.5; if (z > 6) z -= 155; pos.setZ(i, z); }
      pos.needsUpdate = true;
      g.prox += dz; while (g.prox > LEJOS) { crearAro(g, g.prox); g.prox -= g.rnd(18, 26); }
      g.proxRoca += dz; while (g.proxRoca > LEJOS) { crearRoca(g, g.proxRoca); g.proxRoca -= Math.max(2, g.rnd(6, 10) - g.vel * 0.12); }
      for (const a of g.aros) {
        a.position.z += dz; a.rotation.z += dt;
        if (!a.paso && a.position.z > -0.3) {
          a.paso = true;
          if (Math.hypot(a.position.x - n.x, a.position.y - n.y) < 1.3) {
            g.racha++; g.mult = Math.min(5, 1 + Math.floor(g.racha / 3));
            const t = a.dorado ? 6 : 2.5; g.tiempo = Math.min(40, g.tiempo + t); g.add(25 * g.mult);
            g.sfx(a.dorado ? 'power' : 'coin'); g.float(`+${t} s ×${g.mult}`, W / 2, H / 2 - 50, a.dorado ? 'Y' : 'L'); a.visible = false;
          } else { g.racha = 0; g.mult = 1; g.sfx('bad'); }
        }
      }
      for (const r of g.rocas) {
        r.position.z += dz; r.rotation.x += r.giro[0] * dt; r.rotation.y += r.giro[1] * dt;
        if (!r.choco && Math.abs(r.position.z) < r.radio + 0.5 && Math.hypot(r.position.x - n.x, r.position.y - n.y) < r.radio + 0.45) {
          r.choco = true; g.tiempo -= 5; g.racha = 0; g.mult = 1; g.shake(12); g.sfx('boom'); g.burst(W / 2, H / 2, 'O', 30, 220); g.float('-5 s', W / 2, H / 2 + 30, 'R'); r.visible = false;
        }
      }
      const vivo = o => { if (o.position.z > 8) { g.escena3.remove(o); return false; } return true; };
      g.aros = g.aros.filter(vivo); g.rocas = g.rocas.filter(vivo);
      g.metros = (g.metros || 0) + dz; if (g.metros > 10) { g.metros -= 10; g.add(1); }
      g.hud(`Tiempo ${Math.ceil(g.tiempo)} s`);
    },
  },
  draw(g) {
    const t = Math.max(0, g.tiempo || 0);
    g.rect(W / 2 - 150, 12, 300, 14, '0'); g.rect(W / 2 - 148, 14, 296 * Math.min(1, t / 40), 10, t < 8 ? 'R' : t < 15 ? 'Y' : 'L');
    g.txt(`${Math.ceil(t)} s`, W / 2, 40, { s: 2, c: t < 8 ? 'R' : '5' });
    if (g.mult > 1) g.txt(`×${g.mult}`, W - 16, 20, { al: 'r', s: 3, c: 'Y' });
    g.txt(`${Math.floor(g.dist || 0)} m`, 14, 20, { al: 'l', s: 2 });
  },
});
