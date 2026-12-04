// Túnel Veloz 3D (three.js sobre el kit pixel): runner por tres carriles dentro de un túnel neón.
// Las filas de obstáculos siempre dejan al menos un carril libre; las barreras bajas se saltan, los bloques no.
// Rejugable: la velocidad sube sin parar, las monedas seguidas arman combo y aparece un imán cada tanto.
const W = 640, H = 400, CARRIL = 2.2, LEJOS = -90;

function fila(g, z) {
  // tipo por carril: 0 nada, 1 barrera (se salta), 2 bloque (hay que esquivar)
  const t = [0, 1, 2].map(() => (Math.random() < 0.55 ? (Math.random() < 0.5 ? 1 : 2) : 0));
  if (t.every(v => v === 2)) t[g.ri(0, 2)] = 0;
  t.forEach((v, c) => {
    const x = (c - 1) * CARRIL;
    if (v) {
      const alto = v === 1 ? 0.8 : 2.4, m = new g.T.Mesh(g.geo('BoxGeometry', 1.8, alto, 0.8), g.mat[v === 1 ? 'barrera' : 'bloque']);
      m.position.set(x, alto / 2, z); m.tipo = v; g.escena3.add(m); g.obs.push(m);
    } else if (Math.random() < 0.6) {
      for (let k = 0; k < 3; k++) { const mo = new g.T.Mesh(g.geoMoneda, g.mat.moneda); mo.position.set(x, 0.9, z - k * 2.2); g.escena3.add(mo); g.monedas.push(mo); }
    }
  });
  if (Math.random() < 0.06) { const im = new g.T.Mesh(g.geo('OctahedronGeometry', 0.5), g.mat.iman); im.position.set((g.ri(0, 2) - 1) * CARRIL, 1, z - 4); im.iman = true; g.escena3.add(im); g.monedas.push(im); }
}

Kit.game({
  w: W, h: H, px: 2, bg: '#140a2e', niebla: 40, fov: 65, res3: 0.5, medallas: [800, 2000, 4000],
  controls: '← → / A D cambiar de carril · ↑ / Espacio saltar las barreras amarillas · esquivá los bloques rojos',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowRight'],
  scoreLabel: 'Puntos',
  tres: {
    crear(g, T) {
      g.mat = {
        barrera: new T.MeshLambertMaterial({ map: g.texturaPixel('barrera', 2, 1) }),
        bloque: new T.MeshLambertMaterial({ map: g.texturaPixel('bloque') }),
        moneda: new T.MeshLambertMaterial({ map: g.texturaPixel('moneda'), emissive: 0x553300 }),
        iman: new T.MeshLambertMaterial({ color: 0xff4d8a, emissive: 0x660022 }),
      };
      g.geoMoneda = new T.CylinderGeometry(0.4, 0.4, 0.12, 12); g.geoMoneda.rotateX(Math.PI / 2);
      g.escena3.add(new T.AmbientLight(0x8877cc, 0.8));
      const sol = new T.DirectionalLight(0xffffff, 0.8); sol.position.set(2, 6, 4); g.escena3.add(sol);
      // piso y paredes con textura que se desplaza (da sensación de velocidad)
      g.texPiso = g.texturaPixel('piso', 3, 60); g.texPared = g.texturaPixel('pared', 40, 2);
      const piso = new T.Mesh(new T.PlaneGeometry(CARRIL * 3 + 1, 200), new T.MeshLambertMaterial({ map: g.texPiso }));
      piso.rotation.x = -Math.PI / 2; piso.position.z = -80; g.escena3.add(piso);
      for (const lado of [-1, 1]) {
        const p = new T.Mesh(new T.PlaneGeometry(200, 6), new T.MeshLambertMaterial({ map: g.texPared, side: T.DoubleSide }));
        p.rotation.y = lado * Math.PI / 2; p.position.set(-lado * (CARRIL * 1.5 + 0.5), 3, -80); g.escena3.add(p);
      }
      // nave del jugador: cajitas de colores planos
      g.yo = new T.Group();
      const caja = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c, flatShading: true })); m.position.set(x, y, z); g.yo.add(m); };
      caja(1.1, 0.4, 1.4, 0x4dd4ff, 0, 0.35, 0); caja(0.5, 0.35, 0.6, 0xffffff, 0, 0.7, -0.1); caja(1.8, 0.12, 0.5, 0x2b5bd7, 0, 0.3, 0.3);
      caja(0.3, 0.2, 0.2, 0xffb020, -0.3, 0.35, 0.75); caja(0.3, 0.2, 0.2, 0xffb020, 0.3, 0.35, 0.75);
      g.escena3.add(g.yo);
      g.cam3.position.set(0, 3.4, 6.5); g.cam3.lookAt(0, 1, -8);
      g.obs = []; g.monedas = []; g.carril = 1; g.vy = 0; g.y = 0; g.vel = 16; g.dist = 0; g.prox = -20; g.combo = 0; g.iman = 0; g.monTot = 0;
      while (g.prox > LEJOS) { fila(g, g.prox); g.prox -= g.rnd(9, 14); }
    },
    actualizar(g, dt) {
      if (g.hit('ArrowLeft', 'a') && g.carril > 0) { g.carril--; g.sfx('click'); }
      if (g.hit('ArrowRight', 'd') && g.carril < 2) { g.carril++; g.sfx('click'); }
      if (g.mouse.click && g.mouse.y > H * 0.25) { if (g.mouse.x < W / 3 && g.carril > 0) g.carril--; else if (g.mouse.x > W * 2 / 3 && g.carril < 2) g.carril++; else if (g.y === 0) { g.vy = 9; g.sfx('jump'); } }
      if (g.hit('ArrowUp', 'w', ' ') && g.y === 0) { g.vy = 9; g.sfx('jump'); }
      if (g.down('ArrowDown', 's')) g.vy -= 40 * dt;
      g.vy -= 26 * dt; g.y = Math.max(0, g.y + g.vy * dt); if (g.y === 0) g.vy = 0;
      const xObj = (g.carril - 1) * CARRIL;
      g.yo.position.x += (xObj - g.yo.position.x) * Math.min(1, dt * 14); g.yo.position.y = g.y;
      g.yo.rotation.z = (g.yo.position.x - xObj) * 0.25; g.yo.rotation.x = -g.vy * 0.03;
      g.vel = Math.min(42, g.vel + dt * 0.45); const dz = g.vel * dt;
      g.dist += dz; g.iman = Math.max(0, g.iman - dt);
      g.texPiso.offset.y += dz / 200 * 60; g.texPared.offset.x -= dz / 200 * 40;
      g.cam3.position.x = g.yo.position.x * 0.4; g.cam3.fov = 65 + (g.vel - 16) * 0.5; g.cam3.updateProjectionMatrix();
      // mover el mundo hacia el jugador
      g.prox += dz; while (g.prox > LEJOS) { fila(g, g.prox); g.prox -= Math.max(6, g.rnd(9, 14) - g.vel * 0.08); }
      const fuera = o => { if (o.position.z > 8) { g.escena3.remove(o); return false; } return true; };
      for (const o of g.obs) {
        o.position.z += dz;
        if (Math.abs(o.position.z) < 0.8 && Math.abs(o.position.x - g.yo.position.x) < 1.2 && (o.tipo === 2 || g.y < 0.8)) {
          g.shake(14); g.sfx('boom'); g.burst(W / 2, H * 0.7, 'O', 40, 260); return g.over(`Recorriste ${Math.floor(g.dist)} m y juntaste ${g.monTot} monedas`);
        }
      }
      for (const m of g.monedas) {
        m.position.z += dz; m.rotation.y += dt * 4;
        if (g.iman > 0 && m.position.z > -12 && !m.iman) { m.position.x += (g.yo.position.x - m.position.x) * dt * 6; m.position.y += (g.y + 0.9 - m.position.y) * dt * 6; }
        if (!m.tomada && Math.abs(m.position.z) < 0.9 && Math.abs(m.position.x - g.yo.position.x) < 1 && Math.abs(m.position.y - (g.y + 0.6)) < 1.2) {
          m.tomada = true; m.position.z = 99;
          if (m.iman) { g.iman = 8; g.sfx('power'); g.float('¡Imán!', W / 2, H * 0.4, 'M'); }
          else { g.combo++; g.monTot++; g.add(10 * Math.min(5, 1 + Math.floor(g.combo / 5))); g.tone(880 + (g.combo % 8) * 80, 0.06, 'square', 0.04); }
        }
        if (m.position.z > 2 && !m.tomada && !m.iman && Math.abs(m.position.x - g.yo.position.x) < 1) g.combo = 0;
      }
      g.obs = g.obs.filter(fuera); g.monedas = g.monedas.filter(fuera);
      g._puntosDist = (g._puntosDist || 0) + dz; if (g._puntosDist > 5) { g._puntosDist -= 5; g.add(1); }
      g.hud(`${Math.floor(g.vel * 3.6)} km/h`);
    },
  },
  draw(g) {
    g.txt(`${Math.floor(g.dist || 0)} m`, 12, 16, { al: 'l', s: 2 });
    g.txt(`Monedas ${g.monTot || 0}`, W - 12, 16, { al: 'r', s: 2, c: 'Y' });
    if (g.combo >= 5) g.txt(`Combo ×${Math.min(5, 1 + Math.floor(g.combo / 5))}`, W / 2, 16, { s: 2, c: 'O' });
    if (g.iman > 0) g.txt(`Imán ${Math.ceil(g.iman)} s`, W / 2, 40, { s: 2, c: 'M' });
  },
});
