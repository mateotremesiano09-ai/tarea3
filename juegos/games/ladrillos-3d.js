// Ladrillos 3D (three.js sobre el kit pixel): rompeladrillos visto desde atrás de la paleta, en perspectiva.
// La pelota rebota en el plano X-Z; los ladrillos son cubos que saltan al romperse.
// Rejugable: cada nivel tiene otro diseño (pirámide, damero, columnas, rombo...), ladrillos plateados que
// aguantan dos golpes, cápsulas de paleta ancha y multibola, y la pelota se acelera.
const W = 640, H = 480, AX = 6.5, FONDO = -13, R = 0.28, PZ = 0;
const DISENOS = [
  (c, f) => true,
  (c, f) => Math.abs(c - 4.5) <= f + 0.5,            // pirámide
  (c, f) => (c + f) % 2 === 0,                        // damero
  (c, f) => c % 3 !== 1,                              // columnas
  (c, f) => Math.abs(c - 4.5) + Math.abs(f - 2.5) < 5, // rombo
  (c, f) => f % 2 === 0 || c === 0 || c === 9,        // franjas
];

function nivel(g) {
  const T = g.T;
  g.ladrillos.forEach(l => g.escena3.remove(l.m)); g.ladrillos = [];
  const diseno = DISENOS[(g.nivel - 1) % DISENOS.length], filas = Math.min(6, 4 + Math.floor(g.nivel / 2));
  for (let f = 0; f < filas; f++) for (let c = 0; c < 10; c++) {
    if (!diseno(c, f)) continue;
    const duro = g.nivel > 1 && Math.random() < Math.min(0.35, g.nivel * 0.06);
    const color = duro ? new T.Color(0xc8ccd8) : new T.Color().setHSL((f * 0.13 + g.nivel * 0.2) % 1, 0.7, 0.55);
    const m = new T.Mesh(g.geoL, new T.MeshLambertMaterial({ map: g.texL, color }));
    const x = -AX + 0.65 + c * 1.3, z = FONDO + 1 + f * 0.8;
    m.position.set(x, 0.35, z); g.escena3.add(m);
    g.ladrillos.push({ m, x, z, vida: duro ? 2 : 1, color });
  }
  g.bolas.forEach(b => g.escena3.remove(b.m)); g.bolas = []; nuevaBola(g, true);
  g.vel = Math.min(15, 9 + g.nivel * 0.6);
}
function nuevaBola(g, pegada, x = 0, z = PZ - 0.6, vx = 0, vz = 0) {
  const m = new g.T.Mesh(g.geo('SphereGeometry', R, 12, 8), g.matBola); g.escena3.add(m);
  g.bolas.push({ m, x, z, vx, vz, pegada });
}

Kit.game({
  w: W, h: H, px: 2, bg: '#0e1430', niebla: 45, fov: 55, res3: 0.5, medallas: [800, 2200, 4500],
  controls: 'Mouse o ← → para mover la paleta · clic o Espacio para lanzar · agarrá las cápsulas: verde = paleta ancha, rosa = multibola',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  tres: {
    crear(g, T) {
      g.escena3.add(new T.AmbientLight(0xffffff, 0.55));
      const sol = new T.DirectionalLight(0xffffff, 0.8); sol.position.set(-3, 10, 5); g.escena3.add(sol);
      const piso = new T.Mesh(new T.PlaneGeometry(AX * 2, -FONDO + 2), new T.MeshLambertMaterial({ map: g.texturaPixel('cancha', 6, 9), color: 0x5566aa }));
      piso.rotation.x = -Math.PI / 2; piso.position.z = FONDO / 2 + 1; g.escena3.add(piso);
      const matMuro = new T.MeshLambertMaterial({ color: 0x3a4a8a, flatShading: true });
      for (const [w, d, x, z] of [[0.5, -FONDO + 2, -AX - 0.25, FONDO / 2 + 1], [0.5, -FONDO + 2, AX + 0.25, FONDO / 2 + 1], [AX * 2 + 1, 0.5, 0, FONDO - 0.25]]) {
        const m = new T.Mesh(new T.BoxGeometry(w, 0.8, d), matMuro); m.position.set(x, 0.4, z); g.escena3.add(m);
      }
      g.geoL = new T.BoxGeometry(1.2, 0.7, 0.7); g.texL = g.texturaPixel('ladrillo');
      g.matBola = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x666666 });
      g.paleta = new T.Mesh(new T.BoxGeometry(1, 0.4, 0.4), new T.MeshLambertMaterial({ color: 0xffd23d, emissive: 0x332200, flatShading: true }));
      g.paleta.position.set(0, 0.25, PZ); g.escena3.add(g.paleta);
      g.cam3.position.set(0, 11.5, 4.5); g.cam3.lookAt(0, 0, -5.5);
      g.px = 0; g.ancho = 2.2; g.anchoT = 0; g.lives = 3; g.nivel = 1; g.ladrillos = []; g.bolas = []; g.capsulas = []; g.voladores = []; g.combo = 0; g.mxAnt = g.mouse.x; // la paleta sigue al mouse recién cuando se mueve
      nivel(g);
    },
    actualizar(g, dt) {
      const T = g.T;
      // paleta: mouse (posición) o flechas
      const tecla = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0);
      if (tecla) g.px += tecla * 14 * dt; else if (g.mouseMovido) g.px = (g.mouse.x / W - 0.5) * AX * 2.6;
      if (g.mouse.x !== g.mxAnt) { g.mouseMovido = true; g.mxAnt = g.mouse.x; }
      if (g.anchoT > 0 && (g.anchoT -= dt) <= 0) g.float('Paleta normal', W / 2, H - 80, '4');
      const anchoObj = g.anchoT > 0 ? 3.6 : 2.2; g.ancho += (anchoObj - g.ancho) * Math.min(1, dt * 6);
      g.px = g.clamp(g.px, -AX + g.ancho / 2, AX - g.ancho / 2);
      g.paleta.position.x = g.px; g.paleta.scale.x = g.ancho;
      const lanzar = g.hit(' ', 'ArrowUp') || g.mouse.click;
      const pasos = 3, h = dt / pasos;
      for (const b of g.bolas) {
        if (b.pegada) { b.x = g.px; b.z = PZ - 0.6; if (lanzar) { b.pegada = false; b.vx = g.rnd(-0.4, 0.4) * g.vel; b.vz = -g.vel * 0.9; g.sfx('jump'); } }
        else for (let s = 0; s < pasos; s++) {
          b.x += b.vx * h; b.z += b.vz * h;
          if (b.x < -AX + R) { b.x = -AX + R; b.vx = Math.abs(b.vx); g.tone(300, 0.03, 'square', 0.03); }
          if (b.x > AX - R) { b.x = AX - R; b.vx = -Math.abs(b.vx); g.tone(300, 0.03, 'square', 0.03); }
          if (b.z < FONDO + R) { b.z = FONDO + R; b.vz = Math.abs(b.vz); g.tone(300, 0.03, 'square', 0.03); }
          // paleta: el ángulo depende de dónde pega
          if (b.vz > 0 && b.z > PZ - 0.2 - R && b.z < PZ + 0.3 && Math.abs(b.x - g.px) < g.ancho / 2 + R) {
            const off = (b.x - g.px) / (g.ancho / 2), sp = Math.hypot(b.vx, b.vz);
            b.vx = off * sp * 0.75; b.vz = -Math.sqrt(Math.max(sp * sp - b.vx * b.vx, sp * sp * 0.3)); b.z = PZ - 0.2 - R;
            g.combo = 0; g.tone(520, 0.05, 'square', 0.05);
          }
          // ladrillos: rebota por el eje de menor penetración
          for (const l of g.ladrillos) {
            if (l.roto) continue;
            const dx = b.x - l.x, dz = b.z - l.z, px = 0.6 + R - Math.abs(dx), pz = 0.35 + R - Math.abs(dz);
            if (px <= 0 || pz <= 0) continue;
            if (px < pz) { b.vx = Math.sign(dx) * Math.abs(b.vx); b.x += Math.sign(dx) * px; } else { b.vz = Math.sign(dz) * Math.abs(b.vz); b.z += Math.sign(dz) * pz; }
            if (--l.vida > 0) { l.m.material.color.setHex(0x8890a8); g.tone(900, 0.05, 'triangle', 0.05); break; }
            l.roto = true; g.combo++; const pts = 10 * Math.min(8, g.combo); g.add(pts);
            g.tone(440 + Math.min(12, g.combo) * 60, 0.07, 'square', 0.05);
            g.voladores.push({ m: l.m, vy: 6, vx: g.rnd(-2, 2), giro: g.rnd(-6, 6) });
            if (g.combo >= 3) g.float(`×${Math.min(8, g.combo)}`, W / 2 + (l.x / AX) * 200, 120, 'Y');
            if (Math.random() < 0.12) { const tipo = Math.random() < 0.5 ? 'ancha' : 'multi'; const c = new T.Mesh(g.geo('CylinderGeometry', 0.25, 0.25, 0.8, 8), new T.MeshLambertMaterial({ color: tipo === 'ancha' ? 0x4ad66d : 0xff4d8a, emissive: 0x222222 })); c.rotation.z = Math.PI / 2; c.position.set(l.x, 0.3, l.z); g.escena3.add(c); g.capsulas.push({ m: c, tipo }); }
            break;
          }
        }
        b.m.position.set(b.x, R, b.z);
      }
      g.ladrillos = g.ladrillos.filter(l => !l.roto);
      // la velocidad de las pelotas se mantiene constante (y sube un poquito con el tiempo)
      g.vel = Math.min(16, g.vel + dt * 0.03);
      for (const b of g.bolas) if (!b.pegada) { const sp = Math.hypot(b.vx, b.vz) || 1; b.vx *= g.vel / sp; b.vz *= g.vel / sp; if (Math.abs(b.vz) < g.vel * 0.3) { b.vz = Math.sign(b.vz || -1) * g.vel * 0.3; } }
      // pelotas perdidas
      g.bolas = g.bolas.filter(b => { if (b.z > PZ + 2) { g.escena3.remove(b.m); return false; } return true; });
      if (!g.bolas.length) {
        g.lives--; g.combo = 0; g.sfx('hit'); g.shake(10); g.float('¡Se fue!', W / 2, H / 2, 'R');
        if (g.lives <= 0) return g.over(`Llegaste al nivel ${g.nivel}`);
        nuevaBola(g, true);
      }
      // cápsulas
      for (const c of g.capsulas) {
        c.m.position.z += 4 * dt; c.m.rotation.x += dt * 4;
        if (!c.ok && c.m.position.z > PZ - 0.4 && c.m.position.z < PZ + 0.4 && Math.abs(c.m.position.x - g.px) < g.ancho / 2 + 0.3) {
          c.ok = true; g.sfx('power');
          if (c.tipo === 'ancha') { g.anchoT = 12; g.float('¡Paleta ancha!', W / 2, H - 80, 'L'); }
          else { const base = g.bolas.find(b => !b.pegada) || g.bolas[0]; for (const a of [-0.5, 0.5]) nuevaBola(g, false, base.x, base.z, Math.sin(a) * g.vel, -Math.cos(a) * g.vel); g.float('¡Multibola!', W / 2, H - 80, 'P'); }
        }
      }
      g.capsulas = g.capsulas.filter(c => { if (c.ok || c.m.position.z > PZ + 3) { g.escena3.remove(c.m); return false; } return true; });
      // ladrillos rotos saltan y caen
      for (const v of g.voladores) { v.vy -= 22 * dt; v.m.position.y += v.vy * dt; v.m.position.x += v.vx * dt; v.m.rotation.x += v.giro * dt; v.m.rotation.y += v.giro * 0.7 * dt; }
      g.voladores = g.voladores.filter(v => { if (v.m.position.y < -6) { g.escena3.remove(v.m); return false; } return true; });
      if (!g.ladrillos.length) { g.add(200 * g.nivel); g.sfx('win'); g.burst(W / 2, H / 2, 'Y', 40); g.float(`¡Nivel ${g.nivel} completo!`, W / 2, H / 2, 'Y'); g.nivel++; nivel(g); }
      g.cam3.position.x = g.px * 0.25; g.cam3.lookAt(g.px * 0.15, 0, -5.5);
      g.hud(`Nivel ${g.nivel}`);
    },
  },
  draw(g) {
    for (let i = 0; i < (g.lives || 0); i++) g.rect(14 + i * 22, 14, 16, 10, 'R');
    g.txt(`Nivel ${g.nivel || 1}`, W - 14, 20, { al: 'r', s: 2 });
    if (g.bolas && g.bolas.some(b => b.pegada)) g.txt('Clic o Espacio para lanzar', W / 2, H - 30, { s: 2, c: '5' });
  },
});
