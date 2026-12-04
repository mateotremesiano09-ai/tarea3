// Torre Apilada 3D (three.js sobre el kit pixel): cada losa entra deslizándose (alternando eje X y Z);
// la frenás y se corta lo que sobresale, que cae con física simple. Encajar casi perfecto no corta nada
// y, después de varios seguidos, la losa vuelve a crecer.
// Rejugable: la velocidad sube con la altura, el color cambia piso a piso y el cielo pasa de día a noche.
const W = 420, H = 600, ALTO = 0.5;

function color(g, i) { return new g.T.Color().setHSL((g.tono + i * 0.035) % 1, 0.6, 0.55); }
function losa(g, w, d, x, z, y, i) {
  const m = new g.T.Mesh(new g.T.BoxGeometry(w, ALTO, d), new g.T.MeshLambertMaterial({ color: color(g, i), flatShading: true }));
  m.position.set(x, y, z); g.escena3.add(m); return m;
}
function nueva(g) {
  const tope = g.pila[g.pila.length - 1], i = g.pila.length, eje = i % 2 ? 'x' : 'z';
  const m = losa(g, tope.w, tope.d, tope.x, tope.z, i * ALTO, i);
  m.position[eje] = -4.5; g.mov = { m, eje, dir: 1, w: tope.w, d: tope.d, vel: Math.min(9, 4 + i * 0.12) };
}
function soltar(g) {
  const tope = g.pila[g.pila.length - 1], { m, eje } = g.mov, tam = eje === 'x' ? 'w' : 'd';
  const delta = m.position[eje] - tope[eje], solapa = g.mov[tam] - Math.abs(delta);
  if (solapa <= 0) { // no tocó nada: cae entera y termina
    g.cayendo.push({ m, vy: 0, giro: g.rnd(-2, 2) }); g.mov = null; g.sfx('boom'); g.shake(8);
    g.finT = 1.4; return;
  }
  const sig = { w: g.mov.w, d: g.mov.d, x: m.position.x, z: m.position.z };
  if (Math.abs(delta) < 0.12) { // perfecto: se alinea y no se corta
    sig[eje] = tope[eje]; g.perfectos++; g.add(2 + g.perfectos); g.sfx('power');
    g.float(g.perfectos > 1 ? `¡Perfecto ×${g.perfectos}!` : '¡Perfecto!', W / 2, 140, 'Y');
    if (g.perfectos >= 4) { sig[tam] = Math.min(g.base, sig[tam] + 0.3); g.float('¡Crece!', W / 2, 170, 'L'); }
  } else {
    g.perfectos = 0; g.add(1); g.tone(300 + g.pila.length * 12, 0.08, 'square', 0.05);
    sig[tam] = solapa; sig[eje] = tope[eje] + delta / 2;
    // el pedazo que sobra cae
    const sobra = g.mov[tam] - solapa, ps = eje === 'x' ? [sobra, ALTO, g.mov.d] : [g.mov.w, ALTO, sobra];
    const trozo = new g.T.Mesh(new g.T.BoxGeometry(...ps), m.material);
    trozo.position.copy(m.position); trozo.position[eje] = tope[eje] + Math.sign(delta) * (solapa / 2 + g.mov[tam] / 2);
    g.escena3.add(trozo); g.cayendo.push({ m: trozo, vy: 0, giro: g.rnd(-2, 2) });
  }
  g.escena3.remove(m);
  sig.m = losa(g, sig.w, sig.d, sig.x, sig.z, g.pila.length * ALTO, g.pila.length);
  g.pila.push(sig); g.mov = null; nueva(g);
}

Kit.game({
  w: W, h: H, px: 2, bg: '#8fd3ff', niebla: 60, fov: 45, res3: 0.5, medallas: [25, 50, 90],
  controls: 'Clic, Espacio o toque para frenar la losa · lo que sobresale se corta · encajá perfecto para no perder tamaño',
  pad: [' '],
  scoreLabel: 'Puntos',
  tres: {
    crear(g, T) {
      g.escena3.add(new T.AmbientLight(0xffffff, 0.55));
      const sol = new T.DirectionalLight(0xffffff, 0.9); sol.position.set(5, 12, 7); g.escena3.add(sol);
      g.tono = Math.random(); g.base = 3; g.pila = []; g.cayendo = []; g.perfectos = 0; g.finT = 0;
      // base de la torre
      const pie = new T.Mesh(new T.BoxGeometry(g.base, 6, g.base), new T.MeshLambertMaterial({ color: 0x3a3060, flatShading: true }));
      pie.position.y = -3 - ALTO / 2; g.escena3.add(pie);
      g.pila.push({ w: g.base, d: g.base, x: 0, z: 0, m: losa(g, g.base, g.base, 0, 0, 0, 0) });
      g.nubes = Array.from({ length: 14 }, (_, i) => { const n = new T.Sprite(new T.SpriteMaterial({ map: g.texturaPixel('nube'), transparent: true })); n.scale.set(4, 1.8, 1); n.position.set(g.rnd(-14, 14), i * 3 + g.rnd(-1, 1), g.rnd(-14, -4)); g.escena3.add(n); return n; });
      g.camY = 4; nueva(g);
    },
    actualizar(g, dt) {
      for (const c of g.cayendo) { c.vy -= 20 * dt; c.m.position.y += c.vy * dt; c.m.rotation.x += c.giro * dt; c.m.rotation.z += c.giro * 0.5 * dt; }
      g.cayendo = g.cayendo.filter(c => { if (c.m.position.y < g.pila.length * ALTO - 20) { g.escena3.remove(c.m); return false; } return true; });
      if (g.finT > 0) { if ((g.finT -= dt) <= 0) return g.over(`Torre de ${g.pila.length - 1} pisos`); }
      else if (g.mov) {
        const mv = g.mov, p = mv.m.position;
        p[mv.eje] += mv.dir * mv.vel * dt; if (Math.abs(p[mv.eje]) > 4.5) { p[mv.eje] = Math.sign(p[mv.eje]) * 4.5; mv.dir *= -1; }
        if (g.hit(' ', 'Enter') || g.mouse.click) soltar(g);
      }
      for (const n of g.nubes) { n.position.x += dt * 0.6; if (n.position.x > 16) n.position.x = -16; }
      // cámara que sube con la torre y cielo que oscurece
      const alto = g.pila.length * ALTO; g.camY += (alto + 4 - g.camY) * Math.min(1, dt * 3);
      g.cam3.position.set(8, g.camY + 4, 8); g.cam3.lookAt(0, g.camY - 2, 0);
      const k = Math.min(1, g.pila.length / 80), cielo = new g.T.Color(0x8fd3ff).lerp(new g.T.Color(0x140a2e), k);
      g.ren3.setClearColor(cielo); g.escena3.fog.color.copy(cielo);
    },
  },
  draw(g) {
    g.txt(g.pila ? g.pila.length - 1 : 0, W / 2, 60, { s: 8, c: '5' });
    if (g.perfectos > 1) g.txt(`Racha perfecta ${g.perfectos}`, W / 2, 100, { s: 2, c: 'Y' });
  },
});
