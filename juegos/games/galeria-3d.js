// Galería de Tiro 3D (three.js sobre el kit pixel): un puesto de feria con tres rieles a distintas profundidades.
// Apuntás con el mouse y disparás; el cargador tiene 6 balas y se recarga solo al vaciarse (o con R / clic derecho).
// Dianas: más lejos valen más. Relojes: +4 s. Bombas: -5 s y cortan la racha.
// Rejugable: los rieles se aceleran, aparecen dianas que saltan y la racha de aciertos multiplica.
const W = 640, H = 480, RIELES = [{ z: -4, y: 0.4, pts: 10 }, { z: -8, y: 1.9, pts: 20 }, { z: -12, y: 3.4, pts: 40 }];

function blanco(g) {
  const T = g.T, r = g.ri(0, 2), riel = RIELES[r], dir = g.ri(0, 1) ? 1 : -1, tirada = Math.random();
  const tipo = tirada < 0.12 ? 'bomba' : tirada < 0.2 ? 'reloj' : 'diana';
  const m = new T.Mesh(g.geo('CircleGeometry', 0.7, 16), g.mats[tipo]);
  const palo = new T.Mesh(g.geo('BoxGeometry', 0.08, 0.8, 0.08), g.matPalo); palo.position.y = -0.95; m.add(palo);
  const ancho = 6 + Math.abs(riel.z) * 0.55; // los rieles del fondo se ven más anchos
  m.position.set(-dir * ancho, riel.y, riel.z); g.escena3.add(m);
  g.blancos.push({ m, tipo, riel, dir, ancho, vel: g.rnd(1.6, 2.6) * (1 + g.t2 / 60), salta: g.t2 > 20 && Math.random() < 0.3, fase: Math.random() * 6, giro: 0 });
}

Kit.game({
  w: W, h: H, px: 2, bg: '#2a1440', niebla: 40, fov: 55, res3: 0.5, medallas: [600, 1400, 2600],
  controls: 'Mouse para apuntar · clic para disparar · R o clic derecho para recargar · ¡no le tires a las bombas!',
  scoreLabel: 'Puntos',
  tres: {
    crear(g, T) {
      g.escena3.add(new T.AmbientLight(0xffffff, 0.6));
      const foco = new T.PointLight(0xffe0a0, 1.2, 30); foco.position.set(0, 6, 2); g.escena3.add(foco);
      const tex = k => g.texturaPixel(k);
      g.mats = {
        diana: new T.MeshLambertMaterial({ map: tex('diana'), transparent: true, alphaTest: 0.5, side: T.DoubleSide }),
        bomba: new T.MeshLambertMaterial({ map: tex('bomba'), transparent: true, alphaTest: 0.5, side: T.DoubleSide }),
        reloj: new T.MeshLambertMaterial({ map: tex('reloj'), transparent: true, alphaTest: 0.5, side: T.DoubleSide }),
      };
      g.matPalo = new T.MeshLambertMaterial({ color: 0x3a2410 });
      // el puesto: fondo de madera, mostrador abajo y tablones delante de cada riel (tapan el palo)
      const madera = (w, h, x, y, z, rx = 1, ry = 1, color = 0xffffff) => { const m = new T.Mesh(new T.BoxGeometry(w, h, 0.3), new T.MeshLambertMaterial({ map: g.texturaPixel('madera', rx, ry), color })); m.position.set(x, y, z); g.escena3.add(m); return m; };
      madera(40, 16, 0, 3, -14, 10, 6, 0x4a2a5a);
      for (const r of RIELES) madera(Math.abs(r.z) * 1.4 + 8, 0.5, 0, r.y - 0.8, r.z + 0.3, 6, 1, 0xffcc88);
      madera(16, 1.2, 0, -1.2, 0.5, 5, 1, 0xcc7744);
      // toldo a rayas
      for (let i = -7; i <= 7; i++) { const t = new T.Mesh(new T.BoxGeometry(1, 0.6, 0.3), new T.MeshLambertMaterial({ color: i % 2 ? 0xe03131 : 0xf2f2f2 })); t.position.set(i, 5.2, -1); g.escena3.add(t); }
      g.focos = []; for (let i = -6; i <= 6; i += 2) { const f = new T.Mesh(new T.SphereGeometry(0.15, 6, 4), new T.MeshBasicMaterial({ color: 0xffe066 })); f.position.set(i, 4.8, -0.8); g.escena3.add(f); g.focos.push(f); }
      g.cam3.position.set(0, 1.8, 7); g.cam3.lookAt(0, 2, -8);
      g.blancos = []; g.balas = 6; g.recarga = 0; g.tiempo = 45; g.racha = 0; g.t2 = 0; g.prox = 0; g.chispas = [];
      document.querySelectorAll('.kit-stage canvas').forEach(c => (c.style.cursor = 'crosshair'));
      g.ray = new T.Raycaster(); g.v2 = new T.Vector2();
    },
    actualizar(g, dt) {
      g.t2 += dt;
      if ((g.prox -= dt) <= 0) { blanco(g); g.prox = Math.max(0.35, 0.9 - g.t2 / 90); }
      for (const b of g.blancos) {
        if (b.caida) { b.giro += dt * 9; b.m.rotation.x = Math.min(Math.PI / 2, b.giro); b.m.position.y -= dt * 2; continue; }
        b.m.position.x += b.dir * b.vel * dt;
        if (b.salta) b.m.position.y = b.riel.y + Math.max(0, Math.sin(g.t * 3 + b.fase)) * 1.1;
      }
      g.blancos = g.blancos.filter(b => { if (Math.abs(b.m.position.x) > b.ancho + 0.1 || b.m.position.y < b.riel.y - 2) { g.escena3.remove(b.m); return false; } return true; });
      // recarga
      if (g.recarga > 0) { if ((g.recarga -= dt) <= 0) { g.balas = 6; g.tone(500, 0.06, 'square', 0.05); g.tone(700, 0.06, 'square', 0.05, 0, 0.08); } }
      else if ((g.hit('r', 'R') || g.mouse.rclick) && g.balas < 6) { g.recarga = 0.9; g.noise(0.12, 0.1); }
      if (g.mouse.click && g.recarga <= 0) {
        g.balas--; g.noise(0.08, 0.2, 'lowpass', 1800, 300); g.shake(3);
        g.v2.set(g.mouse.x / W * 2 - 1, -(g.mouse.y / H) * 2 + 1); g.ray.setFromCamera(g.v2, g.cam3);
        const vivos = g.blancos.filter(b => !b.caida), toque = g.ray.intersectObjects(vivos.map(b => b.m), false)[0];
        const b = toque && vivos.find(v => v.m === toque.object);
        if (b) {
          b.caida = true;
          if (b.tipo === 'bomba') { g.tiempo -= 5; g.racha = 0; g.sfx('boom'); g.shake(14); g.burst(g.mouse.x, g.mouse.y, 'O', 30, 260); g.float('¡Bomba! -5 s', g.mouse.x, g.mouse.y - 20, 'R'); }
          else if (b.tipo === 'reloj') { g.tiempo += 4; g.sfx('power'); g.float('+4 s', g.mouse.x, g.mouse.y - 20, 'C'); }
          else {
            // centro de la diana: doble
            const lp = b.m.worldToLocal(toque.point.clone()), centro = Math.hypot(lp.x, lp.y) < 0.18;
            g.racha++; const mult = Math.min(4, 1 + Math.floor(g.racha / 5)), pts = b.riel.pts * (centro ? 2 : 1) * mult;
            g.add(pts); g.sfx(centro ? 'win' : 'coin'); g.burst(g.mouse.x, g.mouse.y, centro ? 'Y' : 'R', centro ? 24 : 12);
            g.float(`${centro ? '¡Centro! ' : ''}+${pts}`, g.mouse.x, g.mouse.y - 20, centro ? 'Y' : '5');
          }
        } else { g.racha = 0; g.chispas.push({ x: g.mouse.x, y: g.mouse.y, t: 0.25 }); }
        if (g.balas <= 0) g.recarga = 1.1;
      }
      g.focos.forEach((f, i) => f.material.color.setHex(Math.floor(g.t * 3 + i) % 2 ? 0xffe066 : 0xff8a3d));
      g.chispas = g.chispas.filter(c => (c.t -= dt) > 0);
      g.cam3.position.x = (g.mouse.x / W - 0.5) * 0.6; g.cam3.lookAt(g.cam3.position.x * 0.5, 2, -8);
      if ((g.tiempo -= dt) <= 0) return g.over(`Puntería final: ${g.score} puntos`);
      g.hud(g.recarga > 0 ? 'Recargando...' : `Balas ${g.balas}`);
    },
  },
  draw(g) {
    const t = Math.max(0, g.tiempo || 0);
    g.txt(`${Math.ceil(t)} s`, W / 2, 20, { s: 3, c: t < 10 ? 'R' : '5' });
    for (let i = 0; i < 6; i++) g.rect(W - 26 - i * 14, H - 34, 8, 20, i < (g.balas || 0) && !(g.recarga > 0) ? 'Y' : '2');
    if (g.recarga > 0) g.txt('Recargando', W - 60, H - 52, { s: 2, c: 'O' });
    if (g.racha >= 5) g.txt(`Racha ${g.racha} ×${Math.min(4, 1 + Math.floor(g.racha / 5))}`, 14, H - 26, { al: 'l', s: 2, c: 'Y' });
    for (const c of g.chispas || []) g.rect(c.x - 3, c.y - 3, 6, 6, '3');
    // mira
    const mx = g.mouse.x, my = g.mouse.y, c = g.recarga > 0 ? '2' : 'R';
    g.rect(mx - 14, my - 1, 9, 3, c); g.rect(mx + 6, my - 1, 9, 3, c); g.rect(mx - 1, my - 14, 3, 9, c); g.rect(mx - 1, my + 6, 3, 9, c); g.rect(mx - 1, my - 1, 3, 3, '5');
  },
});
