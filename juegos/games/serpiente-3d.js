// Serpiente 3D (three.js sobre el kit pixel): la víbora clásica sobre un tablero en perspectiva, con cubos.
// Rejugable: la velocidad sube con cada manzana, aparecen manzanas doradas que valen 5 y se van solas,
// y desde las 10 manzanas crecen rocas en el tablero.
const W = 640, H = 480, N = 16;

function libre(g) { for (;;) { const x = g.ri(0, N - 1), z = g.ri(0, N - 1); if (!g.cuerpo.some(c => c.x === x && c.z === z) && !g.rocas.some(r => r.x === x && r.z === z)) return { x, z }; } }
const pos = v => (v - (N - 1) / 2);
function bloque(g, mat, x, z, alto = 0.9) { const m = new g.T.Mesh(g.geo('BoxGeometry', 0.9, alto, 0.9), mat); m.position.set(pos(x), alto / 2, pos(z)); g.escena3.add(m); return m; }
function ponerManzana(g, dorada) {
  const p = libre(g), m = new g.T.Mesh(g.geo('SphereGeometry', dorada ? 0.42 : 0.38, 10, 8), dorada ? g.mat.dorada : g.mat.manzana);
  m.position.set(pos(p.x), 0.45, pos(p.z)); g.escena3.add(m); return { ...p, m, dorada, vida: dorada ? 6 : Infinity };
}

Kit.game({
  w: W, h: H, px: 2, bg: '#1e3a2a', niebla: 40, fov: 50, res3: 0.5, medallas: [15, 30, 50],
  controls: 'Flechas / WASD para girar · comé manzanas (las doradas valen 5 y desaparecen) · no te muerdas ni choques las rocas',
  pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
  scoreLabel: 'Manzanas',
  tres: {
    crear(g, T) {
      g.mat = {
        cuerpo: new T.MeshLambertMaterial({ map: g.texturaPixel('escamas') }),
        cabeza: [0, 1, 2, 3, 4, 5].map(i => new T.MeshLambertMaterial({ map: g.texturaPixel(i === 2 ? 'cara' : 'escamas') })),
        manzana: new T.MeshLambertMaterial({ map: g.texturaPixel('manzana'), emissive: 0x330000 }),
        dorada: new T.MeshLambertMaterial({ color: 0xffd23d, emissive: 0x664400 }),
        roca: new T.MeshLambertMaterial({ color: 0x7a7690, flatShading: true }),
      };
      g.escena3.add(new T.AmbientLight(0xffffff, 0.55));
      const sol = new T.DirectionalLight(0xfff4d0, 0.9); sol.position.set(-5, 12, 8); g.escena3.add(sol);
      const piso = new T.Mesh(new T.BoxGeometry(N, 0.4, N), new T.MeshLambertMaterial({ map: g.texturaPixel('pasto', N / 2, N / 2), color: 0x4f7a5a })); piso.position.y = -0.2; g.escena3.add(piso);
      const borde = new T.MeshLambertMaterial({ color: 0x6b4420 });
      for (const [w, d, x, z] of [[N + 1, 0.5, 0, -N / 2 - 0.25], [N + 1, 0.5, 0, N / 2 + 0.25], [0.5, N, -N / 2 - 0.25, 0], [0.5, N, N / 2 + 0.25, 0]]) { const b = new T.Mesh(new T.BoxGeometry(w, 0.6, d), borde); b.position.set(x, 0.1, z); g.escena3.add(b); }
      g.cam3.position.set(0, 15, 11); g.cam3.lookAt(0, 0, 1);
      g.cuerpo = [{ x: 5, z: 8 }, { x: 4, z: 8 }, { x: 3, z: 8 }]; g.rocas = [];
      g.mallas = g.cuerpo.map((c, i) => bloque(g, i ? g.mat.cuerpo : g.mat.cabeza, c.x, c.z));
      g.dir = [1, 0]; g.cola = []; g.paso = 0; g.vel = 4.5; g.manzana = ponerManzana(g, false); g.dorada = null; g.crecer = 0;
    },
    actualizar(g, dt) {
      const D = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
      for (const k in D) if (g.hit(k)) { const ult = g.cola.length ? g.cola[g.cola.length - 1] : g.dir; if (D[k][0] !== -ult[0] || D[k][1] !== -ult[1]) g.cola.push(D[k]); }
      if (g.manzana) { g.manzana.m.rotation.y += dt * 2; g.manzana.m.position.y = 0.45 + Math.sin(g.t * 4) * 0.08; }
      if (g.dorada) { g.dorada.m.rotation.y += dt * 4; if ((g.dorada.vida -= dt) <= 0) { g.escena3.remove(g.dorada.m); g.dorada = null; } else g.dorada.m.visible = g.dorada.vida > 2 || Math.floor(g.t * 8) % 2 === 0; }
      g.paso += dt * g.vel;
      // movimiento suave entre celdas: las mallas se interpolan hacia su celda
      g.mallas.forEach((m, i) => { const c = g.cuerpo[i]; m.position.x += (pos(c.x) - m.position.x) * Math.min(1, dt * 18); m.position.z += (pos(c.z) - m.position.z) * Math.min(1, dt * 18); });
      const cab = g.mallas[0]; g.cam3.position.x += (cab.position.x * 0.4 - g.cam3.position.x) * dt * 2; g.cam3.lookAt(cab.position.x * 0.4, 0, 1 + cab.position.z * 0.2);
      if (g.paso < 1) return;
      g.paso = 0;
      if (g.cola.length) g.dir = g.cola.shift();
      const c = g.cuerpo[0], n = { x: c.x + g.dir[0], z: c.z + g.dir[1] };
      if (n.x < 0 || n.z < 0 || n.x >= N || n.z >= N || g.cuerpo.slice(0, -1).some(s => s.x === n.x && s.z === n.z) || g.rocas.some(r => r.x === n.x && r.z === n.z)) {
        g.shake(12); g.sfx('boom'); return g.over(`Comiste ${g.score} manzanas`);
      }
      g.cuerpo.unshift(n); g.mallas.unshift(bloque(g, g.mat.cabeza, c.x, c.z)); g.mallas[1].material = g.mat.cuerpo;
      g.mallas[0].rotation.y = Math.atan2(g.dir[0], g.dir[1]) + Math.PI;
      const come = (m, pts) => { if (!m || m.x !== n.x || m.z !== n.z) return false; g.escena3.remove(m.m); g.add(pts); g.crecer += pts > 1 ? 3 : 1; g.burst(W / 2, H / 2, m.dorada ? 'Y' : 'R', 16); g.sfx(m.dorada ? 'power' : 'coin'); return true; };
      if (come(g.manzana, 1)) {
        g.vel = Math.min(14, g.vel + 0.25); g.manzana = ponerManzana(g, false);
        if (!g.dorada && Math.random() < 0.25) g.dorada = ponerManzana(g, true);
        if (g.score >= 10 && g.score % 3 === 0) { const r = libre(g); if (Math.hypot(r.x - n.x, r.z - n.z) > 3) { g.rocas.push(r); bloque(g, g.mat.roca, r.x, r.z, 0.7); g.float('¡Una roca!', W / 2, 60, '4'); } }
      }
      if (g.dorada && come(g.dorada, 5)) { g.float('+5', W / 2, H / 2 - 40, 'Y'); g.dorada = null; }
      if (g.crecer > 0) g.crecer--; else { g.cuerpo.pop(); g.escena3.remove(g.mallas.pop()); }
      g.hud(`Largo ${g.cuerpo.length}`);
    },
  },
  draw(g) {
    g.txt(`Manzanas ${g.score}`, 14, 18, { al: 'l', s: 2 });
    if (g.dorada) g.txt(`¡Dorada! ${Math.ceil(g.dorada.vida)} s`, W - 14, 18, { al: 'r', s: 2, c: 'Y' });
  },
});
