// Canica Laberinto 3D (three.js sobre el kit pixel): inclinás el tablero y la canica rueda por la gravedad.
// El laberinto se genera con DFS (siempre tiene camino) y se le abren algunos pasajes extra; hay agujeros que te
// devuelven al inicio y gemas que suman tiempo.
// Rejugable: tablero distinto cada nivel, cada vez más grande, con más agujeros y contrarreloj.
const W = 640, H = 420, C = 1.4, R = 0.32;

function laberinto(g) {
  const n = g.n = Math.min(4 + g.nivel, 10);
  const m = Array.from({ length: n * 2 + 1 }, () => Array(n * 2 + 1).fill(1));
  const vis = Array.from({ length: n }, () => Array(n).fill(false)), pila = [[0, 0]]; vis[0][0] = true; m[1][1] = 0;
  while (pila.length) {
    const [x, y] = pila[pila.length - 1];
    const op = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => vis[y + dy] && vis[y + dy][x + dx] === false);
    if (!op.length) { pila.pop(); continue; }
    const [dx, dy] = g.pick(op); vis[y + dy][x + dx] = true; m[y * 2 + 1 + dy][x * 2 + 1 + dx] = 0; m[(y + dy) * 2 + 1][(x + dx) * 2 + 1] = 0; pila.push([x + dx, y + dy]);
  }
  for (let k = 0; k < n; k++) { const x = g.ri(1, n * 2 - 1), y = g.ri(1, n * 2 - 1); if ((x + y) % 2 === 1) m[y][x] = 0; } // pasajes extra (más de un camino)
  return m;
}
function nivel(g) {
  const T = g.T;
  if (g.tablero) g.escena3.remove(g.tablero);
  g.m = laberinto(g); const L = g.m.length;
  g.tablero = new T.Group(); g.escena3.add(g.tablero);
  const piso = new T.Mesh(new T.BoxGeometry(L * C, 0.3, L * C), new T.MeshLambertMaterial({ map: g.texturaPixel('tablero', L / 2, L / 2) }));
  piso.position.y = -0.15; g.tablero.add(piso);
  const geoMuro = new T.BoxGeometry(C, 0.8, C), matMuro = new T.MeshLambertMaterial({ map: g.texturaPixel('muro') });
  const cx = i => (i - (L - 1) / 2) * C;
  g.cx = cx;
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) if (g.m[y][x]) { const b = new T.Mesh(geoMuro, matMuro); b.position.set(cx(x), 0.4, cx(y)); g.tablero.add(b); }
  // meta en la esquina opuesta, agujeros y gemas en celdas libres lejos del inicio
  const libres = []; for (let y = 1; y < L - 1; y++) for (let x = 1; x < L - 1; x++) if (!g.m[y][x] && x + y > 4 && !(x === L - 2 && y === L - 2)) libres.push([x, y]);
  g.shuffle(libres);
  g.metaPos = [cx(L - 2), cx(L - 2)];
  const meta = new T.Mesh(new T.PlaneGeometry(C * 0.9, C * 0.9), new T.MeshBasicMaterial({ map: g.texturaPixel('meta') }));
  meta.rotation.x = -Math.PI / 2; meta.position.set(g.metaPos[0], 0.02, g.metaPos[1]); g.tablero.add(meta);
  const salidas = ([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !g.m[y + dy][x + dx]).length;
  const cruces = libres.filter(c => salidas(c) >= 3); libres.splice(0, libres.length, ...libres.filter(c => salidas(c) < 3));
  g.agujeros = cruces.slice(0, Math.min(2 + g.nivel, 9)).map(([x, y]) => { const a = new T.Mesh(new T.CircleGeometry(0.45, 12), new T.MeshBasicMaterial({ color: 0x050310 })); a.rotation.x = -Math.PI / 2; a.position.set(cx(x), 0.02, cx(y)); g.tablero.add(a); return [cx(x), cx(y)]; });
  g.gemas = libres.splice(0, 3).map(([x, y]) => { const gm = new T.Mesh(new T.OctahedronGeometry(0.3), new T.MeshLambertMaterial({ color: 0x4dd4ff, emissive: 0x114466 })); gm.position.set(cx(x), 0.5, cx(y)); g.tablero.add(gm); return gm; });
  g.inicio = [cx(1), cx(1)];
  g.bola = { x: g.inicio[0], z: g.inicio[1], vx: 0, vz: 0 }; g.incl = { x: 0, z: 0 };
  g.tiempo += 25 + g.n * 4;
  g.cam3.position.set(0, L * C * 0.95, L * C * 0.55); g.cam3.lookAt(0, 0, 0);
}
// ¿la canica en (x, z) choca con algún muro? (se revisan las celdas vecinas)
function choca(g, x, z) {
  const L = g.m.length, ix = Math.round(x / C + (L - 1) / 2), iz = Math.round(z / C + (L - 1) / 2);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const cx = ix + dx, cz = iz + dy; if (!g.m[cz] || !g.m[cz][cx]) continue;
    const mx = g.cx(cx), mz = g.cx(cz), px = g.clamp(x, mx - C / 2, mx + C / 2), pz = g.clamp(z, mz - C / 2, mz + C / 2);
    if (Math.hypot(x - px, z - pz) < R) return true;
  }
  return false;
}

Kit.game({
  w: W, h: H, px: 2, bg: '#1a2a3a', niebla: 60, fov: 50, res3: 0.5, medallas: [3, 6, 9],
  controls: 'Flechas / WASD (o arrastrá el mouse) para inclinar el tablero · llevá la canica a la meta verde · evitá los agujeros',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  scoreLabel: 'Niveles',
  tres: {
    crear(g, T) {
      g.escena3.add(new T.AmbientLight(0xffffff, 0.55));
      const sol = new T.DirectionalLight(0xfff4e0, 0.9); sol.position.set(4, 10, 6); g.escena3.add(sol);
      g.mBola = new T.Mesh(new T.SphereGeometry(R, 16, 12), new T.MeshLambertMaterial({ map: g.texturaPixel('canica'), emissive: 0x112244 }));
      g.escena3.add(g.mBola);
      g.nivel = 1; g.tiempo = 0; g.tablero = null; nivel(g);
    },
    actualizar(g, dt) {
      let ix = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0), iz = (g.down('ArrowDown', 's') ? 1 : 0) - (g.down('ArrowUp', 'w') ? 1 : 0);
      if (g.mouse.down) { ix = g.clamp((g.mouse.x / W - 0.5) * 3, -1, 1); iz = g.clamp((g.mouse.y / H - 0.5) * 3, -1, 1); }
      g.incl.x += (ix * 0.18 - g.incl.x) * Math.min(1, dt * 8); g.incl.z += (iz * 0.18 - g.incl.z) * Math.min(1, dt * 8);
      g.tablero.rotation.z = -g.incl.x; g.tablero.rotation.x = g.incl.z;
      const b = g.bola, pasos = 4, h = dt / pasos;
      for (let s = 0; s < pasos; s++) {
        b.vx += Math.sin(g.incl.x) * 22 * h; b.vz += Math.sin(g.incl.z) * 22 * h;
        b.vx *= Math.pow(0.6, h); b.vz *= Math.pow(0.6, h);
        // movimiento separado por eje: si choca, rebota en ese eje
        if (!choca(g, b.x + b.vx * h, b.z)) b.x += b.vx * h; else { if (Math.abs(b.vx) > 2) g.tone(180, 0.04, 'square', 0.03); b.vx *= -0.35; }
        if (!choca(g, b.x, b.z + b.vz * h)) b.z += b.vz * h; else { if (Math.abs(b.vz) > 2) g.tone(180, 0.04, 'square', 0.03); b.vz *= -0.35; }
      }
      // la canica se dibuja en el sistema del tablero (que está inclinado)
      const p = new g.T.Vector3(b.x, R, b.z); g.tablero.localToWorld(p); g.mBola.position.copy(p);
      g.mBola.rotation.x += b.vz * dt / R; g.mBola.rotation.z -= b.vx * dt / R;
      for (const a of g.agujeros) if (Math.hypot(b.x - a[0], b.z - a[1]) < 0.35) { g.sfx('lose'); g.shake(6); g.float('¡Al agujero! -3 s', W / 2, H / 2, 'R'); g.tiempo -= 3; b.x = g.inicio[0]; b.z = g.inicio[1]; b.vx = b.vz = 0; }
      for (const gm of g.gemas) { gm.rotation.y += dt * 2; if (gm.visible && Math.hypot(b.x - gm.position.x, b.z - gm.position.z) < 0.6) { gm.visible = false; g.tiempo += 5; g.sfx('coin'); g.float('+5 s', W / 2, H / 2 - 30, 'C'); } }
      if (Math.hypot(b.x - g.metaPos[0], b.z - g.metaPos[1]) < 0.6) { g.add(1); g.sfx('win'); g.burst(W / 2, H / 2, 'L', 30); g.nivel++; nivel(g); return; }
      if ((g.tiempo -= dt) <= 0) return g.over(`Llegaste al nivel ${g.nivel}`);
      g.hud(`Nivel ${g.nivel} · ${Math.ceil(g.tiempo)} s`);
    },
  },
  draw(g) {
    g.txt(`Nivel ${g.nivel || 1}`, 14, 20, { al: 'l', s: 3 });
    const t = Math.max(0, g.tiempo || 0);
    g.txt(`${Math.ceil(t)} s`, W - 14, 20, { al: 'r', s: 3, c: t < 10 ? 'R' : '5' });
  },
});
