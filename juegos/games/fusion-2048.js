// Fusión 2048 (DOM): fichas como divs posicionados con transform para animar el deslizamiento.
const N = 4, SZ = 90, GAP = 10;
const css = document.createElement('style');
css.textContent = `
.f2-board{position:relative;width:${N * SZ + (N + 1) * GAP}px;height:${N * SZ + (N + 1) * GAP}px;margin:0 auto;background:#2b2f45;border-radius:12px;touch-action:none;max-width:100%}
.f2-bg,.f2-t{position:absolute;width:${SZ}px;height:${SZ}px;border-radius:8px}
.f2-bg{background:#3a3f5c}
.f2-t{display:flex;align-items:center;justify-content:center;font:800 34px system-ui;color:#fff;transition:transform .11s ease}
.f2-new{animation:f2pop .18s ease}.f2-merge{animation:f2pop .18s ease .08s}
@keyframes f2pop{0%{scale:.2}60%{scale:1.15}100%{scale:1}}`;
document.head.appendChild(css);
const COL = { 2: '#5b8cff', 4: '#4aa8ff', 8: '#3dd0c0', 16: '#4ad991', 32: '#9be36b', 64: '#ffd23d', 128: '#ffb020', 256: '#ff8a3c', 512: '#ff5d5d', 1024: '#ff4da6', 2048: '#b46bff' };
const at = (x, y) => `translate(${GAP + x * (SZ + GAP)}px,${GAP + y * (SZ + GAP)}px)`;

function agregar(g) {
  const libres = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g.cells[y][x]) libres.push([x, y]);
  if (!libres.length) return;
  const [x, y] = g.pick(libres); const t = { v: Math.random() < 0.9 ? 2 : 4, x, y, el: document.createElement('div') };
  t.el.className = 'f2-t f2-new'; g.board.appendChild(t.el); g.cells[y][x] = t; pintar(t);
}
function pintar(t) { t.el.textContent = t.v; t.el.style.transform = at(t.x, t.y); t.el.style.background = COL[t.v] || '#222'; t.el.style.fontSize = t.v > 512 ? '26px' : '34px'; }
function mover(g, dx, dy) {
  let movio = false;
  const orden = [...Array(N).keys()]; if (dx > 0 || dy > 0) orden.reverse();
  const unido = new Set();
  for (const y of orden) for (const x of orden) {
    const t = g.cells[y][x]; if (!t) continue;
    let cx = x, cy = y;
    while (true) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) break;
      const o = g.cells[ny][nx];
      if (!o) { cx = nx; cy = ny; continue; }
      if (o.v === t.v && !unido.has(o)) {
        g.cells[y][x] = null; t.x = nx; t.y = ny; pintar(t); t.el.style.zIndex = 0;
        setTimeout(() => t.el.remove(), 120);
        o.v *= 2; unido.add(o); g.add(o.v); setTimeout(() => { pintar(o); o.el.classList.remove('f2-merge'); void o.el.offsetWidth; o.el.classList.add('f2-merge'); }, 110);
        if (o.v === 2048) g.ganó = true;
        movio = true; cx = null; break;
      }
      break;
    }
    if (cx !== null && (cx !== x || cy !== y)) { g.cells[y][x] = null; g.cells[cy][cx] = t; t.x = cx; t.y = cy; pintar(t); movio = true; }
  }
  if (!movio) return;
  g.sfx(unido.size ? 'coin' : 'click');
  agregar(g);
  if (g.ganó) return setTimeout(() => g.win('¡Llegaste a 2048!'), 250);
  if (!hayMovimientos(g)) setTimeout(() => g.over('No quedan movimientos'), 250);
}
function hayMovimientos(g) {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = g.cells[y][x]; if (!t) return true;
    if ((x < N - 1 && g.cells[y][x + 1] && g.cells[y][x + 1].v === t.v) || (y < N - 1 && g.cells[y + 1][x] && g.cells[y + 1][x].v === t.v)) return true;
  }
  return false;
}

Kit.game({
  dom: true, w: 480,
  controls: 'Flechas / WASD o deslizá con el dedo',
  init(g) {
    g.cells = g.grid(N, N, null); g.ganó = false;
    g.board = document.createElement('div'); g.board.className = 'f2-board'; g.el.appendChild(g.board);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const b = document.createElement('div'); b.className = 'f2-bg'; b.style.transform = at(x, y); g.board.appendChild(b); }
    agregar(g); agregar(g);
    let sx = 0, sy = 0;
    g.board.onpointerdown = e => { sx = e.clientX; sy = e.clientY; };
    g.board.onpointerup = e => {
      const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 30 || !g.playing) return;
      Math.abs(dx) > Math.abs(dy) ? mover(g, Math.sign(dx), 0) : mover(g, 0, Math.sign(dy));
    };
  },
  update(g) {
    const m = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    for (const k in m) if (g.hit(k)) mover(g, ...m[k]);
    const max = Math.max(...g.cells.flat().map(t => (t ? t.v : 0)));
    g.hud('Ficha máxima: ' + max);
  },
});
