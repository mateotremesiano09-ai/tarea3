// Bolos 3D (three.js sobre el kit pixel): 10 cuadros con el puntaje real del bowling (strike suma las dos bolas
// siguientes, spare la siguiente; el décimo cuadro da bolas extra). Física propia en el plano de la pista:
// la bola empuja pinos, los pinos se empujan entre sí y caen al recibir un golpe fuerte.
// Rejugable: elegís posición, ángulo, potencia y efecto (la bola curva), y cada tirada sale distinta.
const W = 640, H = 420, ANCHO = 1.05, LARGO = 18, RB = 0.22, RP = 0.11, ZPINO = -16;

function armarPinos(g, soloEnPie) {
  const T = g.T, pos = [];
  for (let fila = 0; fila < 4; fila++) for (let k = 0; k <= fila; k++) pos.push([(k - fila / 2) * 0.3, ZPINO - fila * 0.26]);
  if (!soloEnPie) { for (const p of g.pinos || []) g.escena3.remove(p.m); g.pinos = pos.map(([x, z]) => ({ x: x + g.rnd(-0.02, 0.02), z: z + g.rnd(-0.02, 0.02), vx: 0, vz: 0, caido: false, giro: 0, dir: 0 })); }
  for (const p of g.pinos) {
    if (!p.m) {
      p.m = new T.Group();
      const cuerpo = new T.Mesh(g.geoPino, g.mat.pino); cuerpo.position.y = 0.19; p.m.add(cuerpo);
      g.escena3.add(p.m);
    }
    p.m.position.set(p.x, 0, p.z); p.m.rotation.set(0, 0, 0);
  }
}
function nuevoTiro(g) {
  g.fase = 'apuntar'; g.bola = { x: 0, z: 0, vx: 0, vz: 0, giro: 0 }; g.angulo = 0; g.efecto = 0; g.pot = 0; g.potDir = 1; g.espera = 0;
  g.mBola.position.set(0, RB, 0); g.mBola.visible = true;
}
// puntaje real de bowling a partir de la lista de bolas
function puntaje(tiradas) {
  let total = 0, i = 0; const cuadros = [];
  for (let c = 0; c < 10 && i < tiradas.length; c++) {
    const a = tiradas[i], b = tiradas[i + 1], d = tiradas[i + 2];
    if (a === 10) { if (d == null || b == null) { cuadros.push(null); break; } total += 10 + b + d; i += 1; }
    else if (b == null) { cuadros.push(null); break; }
    else if (a + b === 10) { if (d == null) { cuadros.push(null); break; } total += 10 + d; i += 2; }
    else { total += a + b; i += 2; }
    cuadros.push(total);
  }
  return { total, cuadros };
}
function terminarTiro(g) {
  const caidos = g.pinos.filter(p => p.caido && !p.contado);
  caidos.forEach(p => (p.contado = true));
  const n = caidos.length; g.tiradas.push(n);
  const enPie = g.pinos.filter(p => !p.caido).length;
  const primera = g.bolaCuadro === 0;
  let msg = n === 0 ? 'Canaleta...' : `${n} pino${n > 1 ? 's' : ''}`;
  if (primera && enPie === 0) { msg = '¡STRIKE!'; g.sfx('win'); g.shake(10); }
  else if (!primera && enPie === 0) { msg = '¡SPARE!'; g.sfx('power'); }
  else g.sfx(n ? 'coin' : 'bad');
  g.float(msg, W / 2, H / 2 - 40, enPie === 0 ? 'Y' : '5');
  // avance de cuadro (el 10º permite hasta 3 bolas)
  const decimo = g.cuadro === 9;
  let reponer = enPie === 0, siguiente = false;
  if (!decimo) siguiente = primera ? enPie === 0 : true;
  else {
    const t = g.tiradas.slice(g.inicioDecimo);
    if (t.length === 3 || (t.length === 2 && t[0] + t[1] < 10)) siguiente = true;
  }
  g.score = puntaje(g.tiradas).total;
  if (siguiente) {
    g.cuadro++; g.bolaCuadro = 0;
    if (g.cuadro === 9) g.inicioDecimo = g.tiradas.length;
    if (g.cuadro >= 10) { g.fin = 1.6; return; }
    armarPinos(g, false);
  } else {
    g.bolaCuadro++;
    if (reponer) armarPinos(g, false); // décimo cuadro tras strike/spare
    else { for (const p of g.pinos.filter(p => p.caido)) g.escena3.remove(p.m); g.pinos = g.pinos.filter(p => !p.caido); armarPinos(g, true); }
  }
  nuevoTiro(g);
}

Kit.game({
  w: W, h: H, px: 2, bg: '#1a1030', niebla: 40, fov: 55, res3: 0.5, medallas: [90, 140, 190],
  controls: '← → mover la bola · ↑ ↓ ángulo · Z X efecto · Espacio (mantener) cargar potencia y soltar para tirar',
  pad: ['ArrowLeft', 'ArrowRight', ' '],
  scoreLabel: 'Puntaje',
  tres: {
    crear(g, T) {
      g.mat = { pino: new T.MeshLambertMaterial({ map: g.texturaPixel('pino') }) };
      g.geoPino = new T.LatheGeometry([[0, 0], [0.07, 0], [0.11, 0.08], [0.1, 0.18], [0.05, 0.27], [0.045, 0.3], [0.06, 0.34], [0.05, 0.38], [0, 0.39]].map(([x, y]) => new T.Vector2(x, y - 0.19)), 10);
      g.escena3.add(new T.AmbientLight(0xffffff, 0.6));
      const luz = new T.DirectionalLight(0xfff0d0, 0.8); luz.position.set(1, 6, 2); g.escena3.add(luz);
      const foco = new T.PointLight(0xffd0a0, 1, 12); foco.position.set(0, 3, ZPINO + 1); g.escena3.add(foco);
      const pista = new T.Mesh(new T.PlaneGeometry(ANCHO * 2, LARGO + 4), new T.MeshLambertMaterial({ map: g.texturaPixel('pista', 2, 10) }));
      pista.rotation.x = -Math.PI / 2; pista.position.z = -LARGO / 2 + 1; g.escena3.add(pista);
      for (const lado of [-1, 1]) {
        const can = new T.Mesh(new T.BoxGeometry(0.4, 0.1, LARGO + 4), new T.MeshLambertMaterial({ color: 0x2a2440 })); can.position.set(lado * (ANCHO + 0.2), -0.05, -LARGO / 2 + 1); g.escena3.add(can);
        const borde = new T.Mesh(new T.BoxGeometry(0.15, 0.4, LARGO + 4), new T.MeshLambertMaterial({ color: 0x4a3a7a })); borde.position.set(lado * (ANCHO + 0.48), 0.1, -LARGO / 2 + 1); g.escena3.add(borde);
      }
      const fondo = new T.Mesh(new T.PlaneGeometry(4, 2.5), new T.MeshLambertMaterial({ map: g.texturaPixel('fondo') })); fondo.position.set(0, 1.2, ZPINO - 1.6); g.escena3.add(fondo);
      // flechas de guía pintadas en la pista
      for (let k = -2; k <= 2; k++) { const f = new T.Mesh(new T.ConeGeometry(0.06, 0.25, 3), new T.MeshBasicMaterial({ color: 0x8a4a20 })); f.rotation.x = -Math.PI / 2; f.position.set(k * 0.35, 0.01, -5); g.escena3.add(f); }
      g.mBola = new T.Mesh(new T.SphereGeometry(RB, 16, 12), new T.MeshLambertMaterial({ map: g.texturaPixel('bola') })); g.escena3.add(g.mBola);
      g.guia = new T.Mesh(new T.BoxGeometry(0.03, 0.01, 4), new T.MeshBasicMaterial({ color: 0xffd23d, transparent: true, opacity: 0.6 })); g.escena3.add(g.guia);
      g.tiradas = []; g.cuadro = 0; g.bolaCuadro = 0; g.fin = 0; g.inicioDecimo = 0;
      armarPinos(g, false); nuevoTiro(g);
    },
    actualizar(g, dt) {
      if (g.fin > 0) { if ((g.fin -= dt) <= 0) return g.win(`Hiciste ${g.score} puntos en 10 cuadros`); return; }
      const b = g.bola;
      if (g.fase === 'apuntar') {
        if (g.down('ArrowLeft', 'a')) b.x = Math.max(-ANCHO + RB, b.x - 1.5 * dt);
        if (g.down('ArrowRight', 'd')) b.x = Math.min(ANCHO - RB, b.x + 1.5 * dt);
        if (g.down('ArrowUp', 'w')) g.angulo = Math.max(-0.12, g.angulo - 0.15 * dt);
        if (g.down('ArrowDown', 's')) g.angulo = Math.min(0.12, g.angulo + 0.15 * dt);
        if (g.hit('z')) g.efecto = Math.max(-1, g.efecto - 0.5);
        if (g.hit('x')) g.efecto = Math.min(1, g.efecto + 0.5);
        if (g.mouse.down) b.x = g.clamp((g.mouse.x / W - 0.5) * 2.4, -ANCHO + RB, ANCHO - RB);
        if (g.down(' ') || (g.mouse.down && g.mouse.y < H * 0.4)) { g.pot += g.potDir * dt * 1.3; if (g.pot > 1 || g.pot < 0) { g.potDir *= -1; g.pot = g.clamp(g.pot, 0, 1); } g.cargando = true; }
        else if (g.cargando) {
          g.cargando = false; const v = 7 + g.pot * 9;
          b.vx = Math.sin(g.angulo) * v; b.vz = -Math.cos(g.angulo) * v; g.fase = 'rodando'; g.sfx('shoot');
        }
        g.mBola.position.set(b.x, RB, 0);
        g.guia.visible = true; g.guia.position.set(b.x + Math.sin(g.angulo) * 2, 0.02, -2); g.guia.rotation.y = -g.angulo;
        g.cam3.position.set(b.x * 0.5, 1.6, 3.2); g.cam3.lookAt(0, 0.2, -8);
        return;
      }
      g.guia.visible = false;
      // la bola rueda con un poco de curva por el efecto
      const pasos = 6, h = dt / pasos;
      for (let s = 0; s < pasos; s++) {
        if (Math.abs(b.x) < ANCHO) b.vx += g.efecto * 0.9 * h * (b.z < -4 ? 1 : 0.2);
        b.x += b.vx * h; b.z += b.vz * h;
        if (Math.abs(b.x) > ANCHO + 0.05) { b.x = Math.sign(b.x) * (ANCHO + 0.2); b.vx = 0; b.canaleta = true; }
        // choques bola-pino y pino-pino (empujes elásticos con masas distintas)
        const cuerpos = [{ o: b, r: RB, m: 3 }, ...g.pinos.filter(p => !p.fuera).map(p => ({ o: p, r: RP, m: 1 }))];
        for (let i = 0; i < cuerpos.length; i++) for (let j = i + 1; j < cuerpos.length; j++) {
          const A = cuerpos[i], B = cuerpos[j]; if (A.o === b && b.canaleta) continue;
          const dx = B.o.x - A.o.x, dz = B.o.z - A.o.z, d = Math.hypot(dx, dz), min = A.r + B.r;
          if (d > 0 && d < min) {
            // la normal del choque se desvía un poco al azar: un tiro recto al medio no garantiza el strike
            const desv = A.o === b ? g.rnd(-0.25, 0.25) : g.rnd(-0.1, 0.1), c0 = Math.cos(desv), s0 = Math.sin(desv);
            const nx = (dx * c0 - dz * s0) / d, nz = (dx * s0 + dz * c0) / d, vr = (B.o.vx - A.o.vx) * nx + (B.o.vz - A.o.vz) * nz;
            const sep = (min - d) / 2; A.o.x -= nx * sep; A.o.z -= nz * sep; B.o.x += nx * sep; B.o.z += nz * sep;
            if (vr < 0) {
              const imp = -(1.7) * vr / (1 / A.m + 1 / B.m);
              A.o.vx -= imp * nx / A.m; A.o.vz -= imp * nz / A.m; B.o.vx += imp * nx / B.m; B.o.vz += imp * nz / B.m;
              for (const o of [A.o, B.o]) if (o !== b && !o.caido && Math.hypot(o.vx, o.vz) > 1.3) { o.caido = true; o.dir = Math.atan2(o.vx, -o.vz); g.tone(300 + Math.random() * 300, 0.06, 'square', 0.04); }
            }
          }
        }
      }
      for (const p of g.pinos) {
        p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= Math.pow(0.06, dt); p.vz *= Math.pow(0.06, dt);
        if (Math.abs(p.x) > ANCHO + 0.1 || p.z < ZPINO - 1.4) { p.caido = true; p.fuera = true; }
        if (p.caido) p.giro = Math.min(Math.PI / 2, p.giro + dt * 6);
        p.m.position.set(p.x, p.giro * 0.06, p.z); p.m.rotation.set(-Math.cos(p.dir) * p.giro, 0, -Math.sin(p.dir) * p.giro);
      }
      g.mBola.position.set(b.x, b.canaleta ? RB - 0.12 : RB, b.z); g.mBola.rotation.x -= b.vz * dt / RB; g.mBola.rotation.z -= b.vx * dt / RB;
      // cámara que sigue la bola y frena cerca de los pinos
      const cz = Math.max(ZPINO + 4, b.z + 3.2);
      g.cam3.position.set(b.x * 0.4, 1.4 + (cz < -6 ? 0.6 : 0), cz); g.cam3.lookAt(0, 0.2, Math.min(cz - 6, ZPINO));
      const quietos = g.pinos.every(p => Math.hypot(p.vx, p.vz) < 0.05);
      if ((b.z < ZPINO - 1.5 || Math.hypot(b.vx, b.vz) < 0.2) && quietos) { g.mBola.visible = false; if ((g.espera += dt) > 0.8) terminarTiro(g); }
    },
  },
  draw(g) {
    if (!g.tiradas) return;
    const { cuadros } = puntaje(g.tiradas);
    // planilla de 10 cuadros
    for (let c = 0; c < 10; c++) {
      const x = 8 + c * 62, act = c === g.cuadro;
      g.panel(x, 6, 58, 38, act ? 'b' : '1');
      g.txt(c + 1, x + 8, 16, { s: 1, c: '3' });
      if (cuadros[c] != null) g.txt(cuadros[c], x + 29, 32, { s: 2 });
    }
    if (g.fase === 'apuntar') {
      g.rect(W - 34, 120, 18, 200, '0'); g.rect(W - 32, 318 - 196 * g.pot, 14, 196 * g.pot, g.pot > 0.8 ? 'R' : g.pot > 0.5 ? 'Y' : 'G');
      g.txt('Fuerza', W - 25, 334, { s: 1 });
      g.txt(`Efecto ${g.efecto > 0 ? '→' : g.efecto < 0 ? '←' : '-'} ${Math.abs(g.efecto * 2)}`, 12, H - 18, { al: 'l', s: 2, c: 'C' });
      g.txt(`Cuadro ${g.cuadro + 1} · bola ${g.bolaCuadro + 1}`, W - 12, H - 18, { al: 'r', s: 2 });
    }
  },
});
