// Nim (Phaser, pixel art, versión "el que saca el último pierde"). La CPU calcula posiciones ganadoras con memoización
// y juega perfecto: para ganarle no podés cometer ni un error.
// Rejugable: filas al azar en cada ronda y la CPU se equivoca a veces en las primeras rondas (cada vez menos);
// los fósforos que sacás se queman.
const W = 480, H = 560, FX = 28, FY = 80;
const memo = new Map();
function gana(filas) { // ¿gana quien mueve? (misère: sacar el último pierde)
  const k = [...filas].sort().join(','); if (memo.has(k)) return memo.get(k);
  if (filas.every(v => !v)) return memo.set(k, true), true; // el rival sacó el último: gano yo
  let r = false;
  outer: for (let i = 0; i < filas.length; i++) for (let n = 1; n <= filas[i]; n++) { const f = [...filas]; f[i] -= n; if (!gana(f)) { r = true; break outer; } }
  memo.set(k, r); return r;
}
function jugadaCPU(g) {
  const op = [];
  if (Math.random() < Math.max(0, 0.45 - g.score * 0.15)) { for (let i = 0; i < g.f.length; i++) for (let n = 1; n <= g.f[i]; n++) op.push([i, n]); return g.pick(op); } // error a propósito
  for (let i = 0; i < g.f.length; i++) for (let n = 1; n <= g.f[i]; n++) { const f = [...g.f]; f[i] -= n; if (!gana(f)) return [i, n]; op.push([i, n]); }
  return g.pick(op.filter(([i, n]) => n === 1)) || op[0]; // posición perdida: saca de a uno y espera tu error
}

function sacar(g, i, n, quien) {
  if (i < 0 || !n) return;
  for (let k = 0; k < n; k++) g.quemados[i].push({ t: 0.8, x: g.f[i] - 1 - k });
  g.f[i] -= n; g.sel = -1; g.cant = 0; g.tone(quien ? 300 : 500, 0.08, 'triangle', 0.05);
  if (g.f.every(v => !v)) {
    if (quien === 0) { g.perdio = true; g.espera = 1.2; g.msg = 'Sacaste el último fósforo...'; return; }
    g.add(1); g.sfx('win'); g.msg = '¡La CPU sacó el último! Ganaste la ronda.'; g.proxRonda = 1.4; return;
  }
  g.turno = 1 - quien;
  g.msg = g.turno ? 'La CPU piensa...' : `La CPU sacó ${n} de la fila ${i + 1}. Tu turno.`;
  if (g.turno) g.espera = 0.8;
}
function ronda(g) {
  g.f = g.score === 0 ? [1, 3, 5, 7] : [...Array(g.ri(3, 5))].map(() => g.ri(1, 7));
  g.sel = -1; g.cant = 0; g.quemados = g.f.map(() => []);
  // la CPU empieza; si la posición ya es perdida para quien mueve, el que arranca es el jugador
  g.turno = gana(g.f) ? 0 : 1;
  g.msg = g.turno ? 'Empieza la CPU...' : 'Empezás vos';
  g.espera = g.turno ? 0.9 : 0;
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [2, 4, 7],
  controls: 'Tocá un fósforo: se marcan ese y los de su derecha · después "Sacar" (o Enter) · quien saca el último, pierde',
  scoreLabel: 'Rondas',
  init(g) { g.perdio = false; g.proxRonda = 0; ronda(g); },
  update(g, dt) {
    for (const fila of g.quemados) for (const q of fila) q.t -= dt;
    g.quemados = g.quemados.map(f => f.filter(q => q.t > -0.6));
    if (g.proxRonda > 0) { if ((g.proxRonda -= dt) <= 0) ronda(g); return; }
    if (g.espera > 0) {
      if ((g.espera -= dt) <= 0) { if (g.perdio) return g.over(`Sacaste el último fósforo. Ganaste ${g.score} rondas.`); const [a, b] = jugadaCPU(g); sacar(g, a, b, 1); }
      return;
    }
    if (g.turno) return;
    const oy = 100;
    if (g.mouse.click) g.f.forEach((n, i) => { const y = oy + i * FY; for (let j = 0; j < n; j++) { const x = W / 2 - (n * FX) / 2 + j * FX + FX / 2; if (Math.abs(g.mouse.x - x) < FX / 2 && g.mouse.y > y - 40 && g.mouse.y < y + 40) { g.sel = i; g.cant = n - j; g.sfx('click'); } } });
    if ((g.hit('Enter', ' ') || g.pideSacar) && g.sel >= 0) sacar(g, g.sel, g.cant, 0);
    g.pideSacar = false;
    g.hud(g.turno ? 'Turno CPU' : 'Tu turno');
  },
  draw(g) {
    g.mosaico('mesa', 0, 60, W, H - 140, { s: 4 });
    g.txt(g.msg, W / 2, 30, { s: 2, c: g.turno ? '4' : 'Y' });
    const oy = 100;
    g.f.forEach((n, i) => {
      const y = oy + i * FY, x0 = W / 2 - (n * FX) / 2;
      if (g.sel === i) g.rect(x0 + (n - g.cant) * FX - 4, y - 44, g.cant * FX + 8, 88, 'Y', 0.18);
      g.txt(i + 1, 24, y, { s: 2, c: '4' });
      for (let j = 0; j < n; j++) { const on = g.sel === i && j >= n - g.cant; g.spr('fosforo', x0 + j * FX + FX / 2, y - (on ? 8 : 0), { s: 3 }); }
      for (const q of g.quemados[i]) {
        const x = x0 + (q.x + 0.5) * FX + (n ? 0 : 0);
        g.spr('quemado', x, y + Math.max(0, -q.t) * 80, { s: 3, a: Math.min(1, 1 + q.t) });
        if (q.t > 0) g.spr('llama', x, y - 36, { s: 3, f: Math.floor(g.t * 10) % 2 });
      }
    });
    if (g.boton(`Sacar ${g.cant || ''}`, W / 2 - 90, H - 64, 180, 44, { s: 2, c: g.sel >= 0 ? 'g' : null, desactivado: g.sel < 0 || g.turno || !g.playing })) g.pideSacar = true;
  },
});
