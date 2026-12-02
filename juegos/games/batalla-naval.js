// Batalla Naval (Phaser, pixel art): ubicación aleatoria reubicable; la CPU busca en damero y, al acertar, sigue la línea del barco.
// Rejugable: un sonar por partida (cuenta las partes de barco en un 3×3) y un bombardeo (tira en cruz),
// y la flota de los dos se ubica distinta cada vez.
const N = 10, FLOTA = [5, 4, 3, 3, 2], C = 26, W = 680, H = 440, GX = [40, 380], GY = 80;
function ubicar(g) {
  const tab = Array(N * N).fill(0), barcos = [];
  for (const len of FLOTA) {
    for (;;) {
      const hor = Math.random() < 0.5, x = g.ri(0, hor ? N - len : N - 1), y = g.ri(0, hor ? N - 1 : N - len);
      const cel = [...Array(len)].map((_, k) => (y + (hor ? 0 : k)) * N + x + (hor ? k : 0));
      if (cel.some(c => tab[c])) continue;
      cel.forEach(c => (tab[c] = barcos.length + 1)); barcos.push({ cel, hits: 0, hor }); break;
    }
  }
  return { tab, barcos, tiros: Array(N * N).fill(false) };
}
const hundido = b => b.hits === b.cel.length;

function tiro(g, m, i) { // devuelve 'agua' | 'tocado' | 'hundido'
  m.tiros[i] = true; const b = m.tab[i];
  if (!b) return 'agua';
  const bar = m.barcos[b - 1]; bar.hits++;
  return hundido(bar) ? 'hundido' : 'tocado';
}
function disparar(g, i, extra) {
  if (g.fase !== 'jugar' || g.cpu.tiros[i] || g.ocupado) return;
  if (!extra) g.shots++;
  const r = tiro(g, g.cpu, i); g.anim[i] = 0.4;
  g.sfx(r === 'agua' ? 'click' : r === 'hundido' ? 'boom' : 'hit');
  g.msg = r === 'agua' ? 'Agua.' : r === 'tocado' ? '¡Tocado! Seguí disparando.' : '¡Hundido!';
  if (g.cpu.barcos.every(hundido)) { g.score = Math.max(10, 130 - g.shots); return g.win(`Hundiste la flota en ${g.shots} disparos`); }
  if (r !== 'agua') g.burst(GX[0] + (i % N) * C + C / 2, GY + Math.floor(i / N) * C + C / 2, 'O', 10);
  if (r === 'agua' && !extra) { g.ocupado = true; g.espera = 0.6; }
  return r;
}
function turnoCPU(g) {
  const libre = i => i >= 0 && i < N * N && !g.yo.tiros[i];
  let i = -1;
  // modo caza: si hay tocados sin hundir, seguir su línea
  const tocados = g.yo.tab.map((b, k) => (g.yo.tiros[k] && b && !hundido(g.yo.barcos[b - 1]) ? k : -1)).filter(k => k >= 0);
  if (tocados.length) {
    const op = [];
    if (tocados.length > 1) {
      const hor = Math.floor(tocados[0] / N) === Math.floor(tocados[1] / N);
      const mn = Math.min(...tocados), mx = Math.max(...tocados), paso = hor ? 1 : N;
      for (const c of [mn - paso, mx + paso]) if (libre(c) && (!hor || Math.floor(c / N) === Math.floor(mn / N))) op.push(c);
    }
    if (!op.length) for (const t of tocados) for (const d of [1, -1, N, -N]) { const c = t + d; if (libre(c) && (Math.abs(d) === N || Math.floor(c / N) === Math.floor(t / N))) op.push(c); }
    if (op.length) i = g.pick(op);
  }
  if (i < 0) { const dam = g.yo.tiros.map((t, k) => (!t && (k % N + Math.floor(k / N)) % 2 === 0 ? k : -1)).filter(k => k >= 0); i = dam.length ? g.pick(dam) : g.yo.tiros.findIndex(t => !t); }
  const r = tiro(g, g.yo, i);
  g.sfx(r === 'agua' ? 'click' : 'hit');
  g.anim[100 + i] = 0.4;
  if (g.yo.barcos.every(hundido)) { g.score = 0; return g.over('La CPU hundió tu flota'); }
  if (r !== 'agua') { g.shake(5); g.msg = r === 'hundido' ? 'La CPU te hundió un barco...' : 'La CPU te tocó un barco...'; g.espera = 0.55; return; }
  g.ocupado = false; g.msg = 'La CPU tiró al agua. Tu turno.';
}
function usarSonar(g, i) {
  const x0 = i % N, y0 = Math.floor(i / N); let n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = x0 + dx, y = y0 + dy; if (x >= 0 && y >= 0 && x < N && y < N && g.cpu.tab[y * N + x] && !g.cpu.tiros[y * N + x]) n++; }
  g.sonar = { i, n, t: 3 }; g.sonares--; g.sfx('power'); g.msg = n ? `El sonar detecta ${n} partes de barco en esa zona` : 'El sonar no detecta nada ahí';
}
function usarBomba(g, i) {
  g.bombas--; g.shots++; g.sfx('boom'); g.shake(8); let alguno = false;
  for (const d of [0, 1, -1, N, -N]) { const k = i + d; if (k < 0 || k >= N * N || (Math.abs(d) === 1 && Math.floor(k / N) !== Math.floor(i / N))) continue; if (!g.cpu.tiros[k]) { const r = disparar(g, k, true); if (r && r !== 'agua') alguno = true; if (!g.playing) return; } }
  if (!alguno) { g.ocupado = true; g.espera = 0.6; g.msg = 'El bombardeo cayó al agua'; } else g.msg = '¡El bombardeo pegó!';
}

Kit.game({
  w: W, h: H, px: 2, bg: '0', medallas: [60, 80, 95],
  controls: 'Reubicá tu flota si querés y empezá · si acertás volvés a tirar · S sonar · B bombardeo en cruz',
  init(g) {
    g.yo = ubicar(g); g.cpu = ubicar(g); g.fase = 'ubicar'; g.shots = 0; g.ocupado = false; g.espera = 0;
    g.msg = 'Así quedó tu flota'; g.anim = {}; g.sonares = 1; g.bombas = 1; g.modo = null; g.sonar = null;
  },
  update(g, dt) {
    for (const k in g.anim) if ((g.anim[k] -= dt) <= 0) delete g.anim[k];
    if (g.sonar && (g.sonar.t -= dt) <= 0) g.sonar = null;
    if (g.espera > 0) { if ((g.espera -= dt) <= 0) turnoCPU(g); return; }
    if (g.fase !== 'jugar') return;
    if (g.hit('s') && g.sonares) g.modo = g.modo === 'sonar' ? null : 'sonar';
    if (g.hit('b') && g.bombas) g.modo = g.modo === 'bomba' ? null : 'bomba';
    const x = Math.floor((g.mouse.x - GX[0]) / C), y = Math.floor((g.mouse.y - GY) / C);
    g.apunta = x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1;
    if (g.mouse.click && g.apunta >= 0 && !g.ocupado) {
      if (g.modo === 'sonar') { usarSonar(g, g.apunta); g.modo = null; }
      else if (g.modo === 'bomba') { g.modo = null; usarBomba(g, g.apunta); }
      else if (!g.cpu.tiros[g.apunta]) { const r = disparar(g, g.apunta); if (r) g.msg = r === 'agua' ? 'Agua.' : r === 'tocado' ? '¡Tocado! Seguí disparando.' : '¡Hundido!'; }
    }
    g.hud(`Disparos ${g.shots}`);
  },
  draw(g) {
    const quedan = m => m.barcos.filter(b => !hundido(b)).length;
    g.txt(g.msg, W / 2, 22, { s: 2, c: 'Y' });
    [[g.cpu, false, `Flota enemiga (${quedan(g.cpu)})`], [g.yo, true, `Tu flota (${quedan(g.yo)})`]].forEach(([m, mio, titulo], k) => {
      const ox = GX[k];
      g.txt(titulo, ox + N * C / 2, GY - 14, { s: 2, c: mio ? 'C' : 'R' });
      for (let i = 0; i < N * N; i++) g.spr('agua', ox + (i % N) * C, GY + Math.floor(i / N) * C, { ox: 0, oy: 0, f: Math.floor(g.t * 2 + i * 0.37) % 2 });
      // barcos: los propios siempre, los enemigos solo hundidos
      m.barcos.forEach(b => {
        if (!mio && !hundido(b)) return;
        b.cel.forEach((c, j) => {
          const key = j === 0 ? 'popa' : j === b.cel.length - 1 ? 'punta' : 'medio';
          g.spr(key, ox + (c % N) * C + C / 2, GY + Math.floor(c / N) * C + C / 2, { r: b.hor ? 0 : Math.PI / 2, t: hundido(b) ? '3' : null });
        });
      });
      for (let i = 0; i < N * N; i++) {
        if (!m.tiros[i]) continue;
        const x = ox + (i % N) * C + C / 2, y = GY + Math.floor(i / N) * C + C / 2, a = g.anim[(mio ? 100 : 0) + i] || 0;
        if (m.tab[i]) g.spr('fuego', x, y, { f: Math.floor(g.t * 6 + i) % 2, s: 2 + a * 2 });
        else g.spr('salpicadura', x, y, { s: 2 + a * 2, a: 0.8 });
      }
    });
    if (g.fase === 'jugar' && g.apunta >= 0 && !g.ocupado) {
      const marcar = k => g.spr('mira', GX[0] + (k % N) * C + C / 2, GY + Math.floor(k / N) * C + C / 2, { s: 2, t: g.modo === 'sonar' ? 'L' : null });
      if (g.modo === 'bomba') { for (const d of [0, 1, -1, N, -N]) { const k = g.apunta + d; if (k >= 0 && k < N * N && (Math.abs(d) !== 1 || Math.floor(k / N) === Math.floor(g.apunta / N))) marcar(k); } }
      else if (g.modo === 'sonar') g.rect(GX[0] + ((g.apunta % N) - 1) * C, GY + (Math.floor(g.apunta / N) - 1) * C, 3 * C, 3 * C, 'L', 0.25);
      else marcar(g.apunta);
    }
    if (g.sonar) { const i = g.sonar.i; g.rect(GX[0] + ((i % N) - 1) * C, GY + (Math.floor(i / N) - 1) * C, 3 * C, 3 * C, 'L', 0.2 * g.sonar.t); g.txt(g.sonar.n, GX[0] + (i % N) * C + C / 2, GY + Math.floor(i / N) * C + C / 2, { s: 3, c: 'L' }); }
    const by = GY + N * C + 20;
    if (g.fase === 'ubicar') {
      if (g.boton('Reubicar mi flota', 120, by, 200, 36, { s: 2 })) g.yo = ubicar(g);
      if (g.boton('¡A la batalla!', 360, by, 200, 36, { s: 2, c: 'g' })) { g.fase = 'jugar'; g.msg = 'Disparale a la grilla de la izquierda'; }
    } else {
      if (g.boton(`Sonar ${g.sonares}`, 120, by, 200, 36, { s: 2, c: g.modo === 'sonar' ? 'g' : null, desactivado: !g.sonares || g.ocupado })) g.modo = g.modo === 'sonar' ? null : 'sonar';
      if (g.boton(`Bombardeo ${g.bombas}`, 360, by, 200, 36, { s: 2, c: g.modo === 'bomba' ? 'r' : null, desactivado: !g.bombas || g.ocupado })) g.modo = g.modo === 'bomba' ? null : 'bomba';
    }
  },
});
