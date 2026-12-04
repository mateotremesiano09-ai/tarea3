// Saltarín 3D (three.js sobre el kit pixel): la pelota avanza rebotando sola, una baldosa por salto.
// Vos solo la movés de costado: si cae donde no hay baldosa, se termina.
// Rejugable: las baldosas se corren cada vez más, aparecen baldosas que se mueven y otras más chicas,
// hay gemas para la racha, el ritmo se acelera y el color del mundo cambia cada 25 saltos.
const W = 420, H = 600, SP = 4, R = 0.45;

function baldosa(g) {
  const T = g.T, k = g.baldosas.length ? g.baldosas[g.baldosas.length - 1].k + 1 : 0, ant = g.baldosas[g.baldosas.length - 1];
  const dif = Math.min(1, k / 80), salto = k < 3 ? 0 : 1 + dif * 2.4;
  const x = k < 3 ? 0 : g.clamp((ant ? ant.x0 : 0) + g.rnd(-salto, salto), -4, 4);
  const tir = Math.random(), mueve = k > 15 && tir < 0.12 + dif * 0.15, chica = !mueve && k > 25 && tir < 0.35;
  const w = chica ? 1.1 : 2;
  const m = new T.Mesh(g.geo('BoxGeometry', w, 0.3, w), new T.MeshLambertMaterial({ map: g.texB, color: g.colorTramo(k) }));
  m.position.set(x, -0.15, -k * SP); g.escena3.add(m);
  const b = { k, x, x0: x, w, m, mueve, fase: Math.random() * 6 };
  if (k > 3 && Math.random() < 0.22) { b.gema = new T.Mesh(g.geo('OctahedronGeometry', 0.35), g.matGema); b.gema.position.set(x, 1.4, -k * SP); g.escena3.add(b.gema); }
  g.baldosas.push(b);
}

Kit.game({
  w: W, h: H, px: 2, bg: '#ffb3d1', niebla: 50, fov: 60, res3: 0.5, medallas: [60, 150, 300],
  controls: 'Mouse, dedo o ← → para mover la pelota de costado · caé siempre sobre una baldosa · las gemas suman racha',
  pad: ['ArrowLeft', 'ArrowRight'],
  scoreLabel: 'Puntos',
  tres: {
    crear(g, T) {
      g.escena3.add(new T.HemisphereLight(0xffffff, 0x664488, 0.8));
      const sol = new T.DirectionalLight(0xffffff, 0.6); sol.position.set(3, 10, 4); g.escena3.add(sol);
      g.tono = Math.random();
      g.colorTramo = k => new T.Color().setHSL((g.tono + Math.floor(k / 25) * 0.17) % 1, 0.65, 0.6);
      g.texB = g.texturaPixel('baldosa');
      g.matGema = new T.MeshLambertMaterial({ color: 0x4dd4ff, emissive: 0x115577, flatShading: true });
      g.bola = new T.Mesh(new T.SphereGeometry(R, 14, 10), new T.MeshLambertMaterial({ map: g.texturaPixel('pelota') })); g.escena3.add(g.bola);
      g.sombra = new T.Mesh(new T.CircleGeometry(R, 12), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 }));
      g.sombra.rotation.x = -Math.PI / 2; g.escena3.add(g.sombra);
      g.baldosas = []; for (let i = 0; i < 14; i++) baldosa(g);
      g.k = 0; g.s = 0; g.x = 0; g.cayendo = 0; g.racha = 0; g.mxAnt = g.mouse.x; g.vy = 0; g.y = R;
      g.cielo = new T.Color(0xffb3d1);
    },
    actualizar(g, dt) {
      const tecla = (g.down('ArrowRight', 'd') ? 1 : 0) - (g.down('ArrowLeft', 'a') ? 1 : 0);
      if (g.mouse.x !== g.mxAnt) { g.usaMouse = true; g.mxAnt = g.mouse.x; }
      if (tecla) { g.usaMouse = false; g.x += tecla * 9 * dt; }
      else if (g.usaMouse) g.x += ((g.mouse.x / W - 0.5) * 11 - g.x) * Math.min(1, dt * 12);
      g.x = g.clamp(g.x, -5.5, 5.5);
      // baldosas que se mueven
      for (const b of g.baldosas) if (b.mueve) { b.x = b.x0 + Math.sin(g.t * 1.6 + b.fase) * 1.6; b.m.position.x = b.x; if (b.gema) b.gema.position.x = b.x; }
      for (const b of g.baldosas) if (b.gema) b.gema.rotation.y += dt * 3;
      if (g.cayendo) {
        g.vy -= 30 * dt; g.y += g.vy * dt; g.bola.position.y = g.y; g.sombra.visible = false;
        if ((g.cayendo -= dt) <= 0) return g.over(`${g.k} saltos seguidos · ${g.score} puntos`);
        return;
      }
      const dur = Math.max(0.34, 0.55 - g.score * 0.0025);
      g.s += dt / dur;
      if (g.s >= 1) {
        g.s -= 1; g.k++;
        const b = g.baldosas.find(t => t.k === g.k), dx = b ? Math.abs(g.x - b.x) : 99;
        if (!b || dx > b.w / 2 + R * 0.6) { g.cayendo = 1.1; g.vy = 0; g.y = R; g.sfx('lose'); g.shake(6); return; }
        g.add(1); b.m.position.y = -0.35; b.pisada = 0.15;
        const centro = dx < 0.3;
        g.tone(centro ? 880 : 520 + (g.score % 8) * 40, 0.07, 'square', 0.05);
        if (centro) { g.racha++; if (g.racha % 5 === 0) { g.add(5); g.float(`¡Centro ×${g.racha}! +5`, W / 2, 160, 'Y'); g.sfx('power'); } }
        else g.racha = 0;
        if (b.gema) { g.escena3.remove(b.gema); b.gema = null; g.add(3); g.sfx('coin'); g.float('+3', W / 2, 200, 'C'); g.burst(W / 2, H * 0.6, 'C', 16); }
        if (g.k % 25 === 0) { g.float('¡Nuevo tramo!', W / 2, 250, 'L'); g.sfx('win'); }
        // la baldosa pisada se hunde un poquito y vuelve; las viejas se van, aparecen nuevas
        g.baldosas = g.baldosas.filter(t => { if (t.k < g.k - 2) { g.escena3.remove(t.m); if (t.gema) g.escena3.remove(t.gema); return false; } return true; });
        while (g.baldosas.length < 14) baldosa(g);
      }
      for (const b of g.baldosas) if (b.pisada > 0 && (b.pisada -= dt) <= 0) b.m.position.y = -0.15;
      const z = -(g.k + g.s) * SP, y = R + Math.sin(Math.PI * g.s) * 3.2;
      g.bola.position.set(g.x, y, z); g.bola.rotation.x -= dt * 8;
      g.bola.scale.set(1, g.s < 0.08 || g.s > 0.92 ? 0.8 : 1, 1); // se aplasta al tocar
      g.sombra.position.set(g.x, 0.02, z); g.sombra.visible = true; g.sombra.material.opacity = 0.35 - Math.sin(Math.PI * g.s) * 0.2;
      g.cam3.position.set(g.x * 0.4, 5, z + 7); g.cam3.lookAt(g.x * 0.5, 0.5, z - 6);
      // el cielo acompaña el color del tramo
      const obj = new g.T.Color().setHSL((g.tono + Math.floor(g.k / 25) * 0.17 + 0.5) % 1, 0.55, 0.8); // cielo del color opuesto al de las baldosas g.cielo.lerp(obj, Math.min(1, dt * 2));
      g.ren3.setClearColor(g.cielo); g.escena3.fog.color.copy(g.cielo);
      g.hud(`Tramo ${Math.floor(g.k / 25) + 1}`);
    },
  },
  draw(g) {
    g.txt(g.k || 0, W / 2, 60, { s: 7, c: '5' });
    g.txt(`${g.score || 0} pts`, W / 2, 96, { s: 2, c: '5' });
    if (g.racha >= 2) g.txt(`Centro ×${g.racha}`, W / 2, 122, { s: 2, c: 'Y' });
  },
});
