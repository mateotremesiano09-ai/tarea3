// Damas (Phaser, pixel art): captura obligatoria, capturas múltiples, coronación. CPU con minimax alfa-beta.
// Rejugable: serie de partidas donde la CPU piensa más hondo cada vez que le ganás (profundidad 2 → 6).
// Tablero: 1 peón tuyo, 2 dama tuya, -1 peón CPU, -2 dama CPU. Vos jugás desde abajo.
const N = 8, C = 64, W = N * C, H = N * C + 30;

const dentro = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
function saltos(b, x, y, path, caps, out) {
  const v = b[y][x], lado = Math.sign(v), dirs = Math.abs(v) === 2 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, -lado], [-1, -lado]];
  let siguio = false;
  for (const [dx, dy] of dirs) {
    const mx = x + dx, my = y + dy, tx = x + dx * 2, ty = y + dy * 2;
    if (!dentro(tx, ty) || b[ty][tx] || Math.sign(b[my][mx]) !== -lado || caps.some(([a, c]) => a === mx && c === my)) continue;
    siguio = true;
    const nb = b.map(r => [...r]); nb[ty][tx] = v; nb[y][x] = 0; nb[my][mx] = 0;
    const corona = Math.abs(v) === 1 && (ty === 0 || ty === N - 1);
    if (corona) out.push({ path: [...path, [tx, ty]], caps: [...caps, [mx, my]] });
    else saltos(nb, tx, ty, [...path, [tx, ty]], [...caps, [mx, my]], out);
  }
  if (!siguio && caps.length) out.push({ path, caps });
}
function jugadas(b, lado) {
  const caps = [], simples = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (Math.sign(b[y][x]) !== lado) continue;
    saltos(b, x, y, [[x, y]], [], caps);
    const dirs = Math.abs(b[y][x]) === 2 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, -lado], [-1, -lado]];
    for (const [dx, dy] of dirs) if (dentro(x + dx, y + dy) && !b[y + dy][x + dx]) simples.push({ path: [[x, y], [x + dx, y + dy]], caps: [] });
  }
  return caps.length ? caps : simples;
}
function aplicar(b, m) {
  const nb = b.map(r => [...r]), [sx, sy] = m.path[0], [ex, ey] = m.path[m.path.length - 1];
  let v = nb[sy][sx]; nb[sy][sx] = 0;
  for (const [x, y] of m.caps) nb[y][x] = 0;
  if (Math.abs(v) === 1 && (ey === 0 || ey === N - 1)) v *= 2;
  nb[ey][ex] = v; return nb;
}
function evaluar(b) {
  let s = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = b[y][x]; if (!v) continue;
    const val = Math.abs(v) === 2 ? 5 : 3 + (v < 0 ? y : N - 1 - y) * 0.1;
    s += v < 0 ? val : -val;
  }
  return s;
}
function ab(b, d, a, be, max) {
  const lado = max ? -1 : 1, ms = jugadas(b, lado);
  if (!ms.length) return [max ? -1000 - d : 1000 + d, null];
  if (!d) return [evaluar(b), null];
  let best = [max ? -Infinity : Infinity, ms[0]];
  for (const m of Kit.U.shuffle(ms)) {
    const [v] = ab(aplicar(b, m), d - 1, a, be, !max);
    if (max ? v > best[0] : v < best[0]) best = [v, m];
    if (max) a = Math.max(a, v); else be = Math.min(be, v);
    if (a >= be) break;
  }
  return best;
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [400, 900, 1500],
  controls: 'Clic en tu pieza (blanca) y después en el destino · comer es obligatorio · cada victoria, la CPU piensa más',
  init(g) { g.serie = 0; partidaD(g); },
  update(g, dt) {
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) partidaD(g); return; }
    if (g.anim > 0) { g.anim -= dt; return; }
    if (g.turn === -1) {
      const [, m] = ab(g.b, Math.min(6, 2 + g.serie), -Infinity, Infinity, true);
      if (!m) return ganaSerie(g);
      g.b = aplicar(g.b, m); g.last = m; g.sfx(m.caps.length ? 'hit' : 'click');
      g.turn = 1; g.moves = jugadas(g.b, 1); g.anim = 0.25;
      if (!g.moves.length) return g.over('Te quedaste sin movimientos');
      return;
    }
    if (!g.mouse.click) return;
    const x = Math.floor(g.mouse.x / C), y = Math.floor(g.mouse.y / C);
    if (!dentro(x, y)) return;
    const opciones = g.sel ? g.moves.filter(m => m.path[0][0] === g.sel[0] && m.path[0][1] === g.sel[1]) : [];
    const elegida = opciones.filter(m => { const e = m.path[m.path.length - 1]; return e[0] === x && e[1] === y; }).sort((a, b) => b.caps.length - a.caps.length)[0];
    if (elegida) {
      g.b = aplicar(g.b, elegida); g.last = elegida; g.sel = null;
      g.add(elegida.caps.length * 10); g.sfx(elegida.caps.length ? 'coin' : 'click');
      for (const [cx, cy] of elegida.caps) g.burst(cx * C + C / 2, cy * C + C / 2, 'R', 10);
      g.turn = -1; g.anim = 0.35;
      if (!jugadas(g.b, -1).length) return ganaSerie(g);
    } else if (g.moves.some(m => m.path[0][0] === x && m.path[0][1] === y)) { g.sel = [x, y]; g.sfx('click'); }
    else if (g.b[y][x] > 0) g.float(g.moves[0] && g.moves[0].caps.length ? 'Tenés que comer' : 'Esa no se puede mover', x * C + C / 2, y * C, 'Y');
  },
  draw(g) {
    const cuenta = v => g.b.flat().filter(x => Math.sign(x) === v).length;
    g.hud(`Partida ${g.serie + 1} · Tus piezas ${cuenta(1)} · CPU ${cuenta(-1)}`);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g.spr((x + y) % 2 ? 'oscura' : 'clara', x * C, y * C, { ox: 0, oy: 0 });
    if (g.last) for (const [x, y] of g.last.path) g.rect(x * C, y * C, C, C, 'Y', 0.22);
    if (g.sel) {
      g.rect(g.sel[0] * C, g.sel[1] * C, C, C, 'C', 0.4);
      for (const m of g.moves) if (m.path[0][0] === g.sel[0] && m.path[0][1] === g.sel[1]) { const [ex, ey] = m.path[m.path.length - 1]; g.rect(ex * C + C / 2 - 6, ey * C + C / 2 - 6, 12, 12, 'C', 0.8); }
    } else if (g.turn === 1) for (const m of g.moves) { const [sx, sy] = m.path[0]; g.rect(sx * C, sy * C, C, 3, 'C', 0.7); g.rect(sx * C, sy * C + C - 3, C, 3, 'C', 0.7); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = g.b[y][x]; if (!v) continue;
      const cx = x * C + C / 2, cy = y * C + C / 2;
      g.spr(v > 0 ? 'blanca' : 'negra', cx, cy);
      if (Math.abs(v) === 2) g.spr('corona', cx, cy - 6);
    }
    g.txt(g.turn === 1 ? 'Tu turno' : 'Juega la CPU...', W / 2, N * C + 15, { s: 2 });
  },
});

function partidaD(g) {
  g.b = g.grid(N, N, (x, y) => ((x + y) % 2 ? (y < 3 ? -1 : y > 4 ? 1 : 0) : 0));
  g.turn = 1; g.sel = null; g.anim = 0; g.last = null; g.moves = jugadas(g.b, 1); g.paso = 0;
}
function ganaSerie(g) {
  g.serie++; g.add(100 * g.serie + g.b.flat().filter(v => v > 0).length * 10); g.sfx('win');
  g.float(`¡Ganaste! La CPU ahora piensa ${Math.min(6, 2 + g.serie)} jugadas`, W / 2, H / 2, 'Y'); g.paso = 1.6; g.turn = 0;
}
