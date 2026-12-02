// Sudoku (Phaser, pixel art): genera una solución por backtracking aleatorio y quita números mientras la solución siga siendo única.
// Rejugable: tres dificultades, modo lápiz para anotar candidatos, 3 pistas por partida y puntaje según tiempo y errores.
const W = 480, H = 600, C = 48, OX = (W - 9 * C) / 2, OY = 56;
const DIF = [['Fácil', 38], ['Medio', 48], ['Difícil', 54]];
const puede = (b, i, v) => {
  const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3;
  for (let k = 0; k < 9; k++) if (b[r * 9 + k] === v || b[k * 9 + c] === v || b[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === v) return false;
  return true;
};
function resolver(b, limite, rnd) { // devuelve cantidad de soluciones (hasta "limite")
  const i = b.indexOf(0); if (i < 0) return 1;
  let n = 0; const vals = [1, 2, 3, 4, 5, 6, 7, 8, 9]; if (rnd) Kit.U.shuffle(vals);
  for (const v of vals) if (puede(b, i, v)) { b[i] = v; n += resolver(b, limite - n, rnd); if (n >= limite) { if (rnd) return n; b[i] = 0; return n; } b[i] = 0; }
  return n;
}
function generar(g, huecos) {
  const sol = Array(81).fill(0); resolver(sol, 1, true);
  const p = [...sol]; let quitados = 0;
  for (const i of g.shuffle([...Array(81).keys()])) {
    if (quitados >= huecos) break;
    const v = p[i]; p[i] = 0;
    if (resolver([...p], 2, false) !== 1) p[i] = v; else quitados++;
  }
  return { sol, p };
}
function elegir(g, huecos, nombre) {
  const { sol, p } = generar(g, huecos);
  g.sol = sol; g.b = [...p]; g.fijo = p.map(Boolean); g.notas = Array.from({ length: 81 }, () => new Set());
  g.sel = 40; g.err = 0; g.nombre = nombre; g.huecos = huecos; g.pistas = 3; g.lapiz = false; g.t = 0; g.malas = new Set();
}
function poner(g, v) {
  const i = g.sel; if (i < 0 || g.fijo[i] || !g.playing || !g.b) return;
  if (g.lapiz && v) { const n = g.notas[i]; n.has(v) ? n.delete(v) : n.add(v); g.sfx('click'); return; }
  g.b[i] = v; g.notas[i].clear(); g.malas.delete(i);
  if (v && v !== g.sol[i]) { g.err++; g.malas.add(i); g.sfx('bad'); g.shake(4); if (g.err >= 3) return g.over('Tres errores'); }
  else if (v) {
    g.sfx('click');
    // borra ese número de las notas de su fila, columna y caja
    const r = Math.floor(i / 9), c = i % 9;
    for (let k = 0; k < 81; k++) { const kr = Math.floor(k / 9), kc = k % 9; if (kr === r || kc === c || (Math.floor(kr / 3) === Math.floor(r / 3) && Math.floor(kc / 3) === Math.floor(c / 3))) g.notas[k].delete(v); }
  }
  if (g.b.every((x, k) => x === g.sol[k])) {
    g.score = Math.max(10, g.huecos * 20 - Math.floor(g.t) - g.err * 50 - (3 - g.pistas) * 60);
    g.win(`Sudoku ${g.nombre} en ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`);
  }
}

Kit.game({
  w: W, h: H, px: 2, bg: '0', medallas: [500, 800, 950],
  controls: 'Clic en casilla + número · flechas para moverte · L lápiz · P pista · 3 errores y perdés',
  init(g) { g.b = null; g.t = 0; },
  update(g) {
    if (!g.b) { g.t = 0; return; }
    for (let n = 0; n <= 9; n++) if (g.hit(String(n))) poner(g, n);
    if (g.hit('Backspace', 'Delete')) poner(g, 0);
    if (g.hit('l')) g.lapiz = !g.lapiz;
    if (g.hit('p')) g.pedirPista = true;
    const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 };
    for (const k in mv) if (g.hit(k)) g.sel = g.clamp(g.sel + mv[k], 0, 80);
    if (g.mouse.click) { const x = Math.floor((g.mouse.x - OX) / C), y = Math.floor((g.mouse.y - OY) / C); if (x >= 0 && y >= 0 && x < 9 && y < 9) g.sel = y * 9 + x; }
    if (g.pedirPista && g.pistas > 0) {
      const vacias = g.b.map((v, i) => (v !== g.sol[i] ? i : -1)).filter(i => i >= 0);
      if (vacias.length) { const i = g.b[g.sel] !== g.sol[g.sel] ? g.sel : g.pick(vacias); g.pistas--; g.sel = i; g.fijo[i] = true; g.b[i] = g.sol[i]; g.malas.delete(i); g.notas[i].clear(); g.sfx('power'); g.burst(OX + (i % 9) * C + C / 2, OY + Math.floor(i / 9) * C + C / 2, 'Y', 10); if (g.b.every((x, k) => x === g.sol[k])) { g.score = 10; g.win('Completado con pistas'); } }
    }
    g.pedirPista = false;
    g.hud(`${g.nombre} · Errores ${g.err}/3 · ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`);
  },
  draw(g) {
    if (!g.b) {
      g.txt('Elegí la dificultad', W / 2, 200, { s: 3 });
      DIF.forEach(([n, h], i) => { if (g.boton(n, W / 2 - 90, 250 + i * 60, 180, 44, { s: 2 }) && g.playing) elegir(g, h, n.toLowerCase()); });
      return;
    }
    const s = g.sel, sr = Math.floor(s / 9), sc = s % 9, sv = g.b[s];
    g.rect(OX - 4, OY - 4, 9 * C + 8, 9 * C + 8, '4');
    for (let i = 0; i < 81; i++) {
      const r = Math.floor(i / 9), c = i % 9, x = OX + c * C, y = OY + r * C;
      const zona = r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3));
      const igual = sv && g.b[i] === sv;
      g.spr('casilla', x, y, { ox: 0, oy: 0, s: C / 22, t: igual ? 'b' : zona ? '3' : '2' });
      if (g.b[i]) g.txt(g.b[i], x + C / 2, y + C / 2 + 1, { s: 4, c: g.malas.has(i) ? 'R' : g.fijo[i] ? '5' : 'Y' });
      else for (const n of g.notas[i]) g.txt(n, x + 8 + ((n - 1) % 3) * 16, y + 9 + Math.floor((n - 1) / 3) * 15, { s: 1, c: '4', sombra: false });
    }
    for (let k = 1; k < 3; k++) { g.rect(OX + k * 3 * C - 1, OY, 3, 9 * C, '4'); g.rect(OX, OY + k * 3 * C - 1, 9 * C, 3, '4'); }
    g.spr('sel', OX + sc * C, OY + sr * C, { ox: 0, oy: 0, s: C / 22, a: 0.7 + Math.sin(g.t * 6) * 0.3 });
    g.txt(`Errores ${'♥'.repeat(3 - g.err)}${'·'.repeat(g.err)}`, OX, 30, { al: 'l', s: 2, c: 'R' });
    const by = OY + 9 * C + 10;
    for (let n = 1; n <= 9; n++) if (g.boton(String(n), OX + (n - 1) * C + 2, by, C - 4, 36, { s: 2 })) poner(g, n);
    if (g.boton('Borrar', OX, by + 44, 130, 34, { s: 2 })) poner(g, 0);
    if (g.boton('Lápiz', OX + 140, by + 44, 130, 34, { s: 2, icono: null, c: g.lapiz ? 'b' : null })) g.lapiz = !g.lapiz;
    if (g.boton(`Pista ${g.pistas}`, OX + 280, by + 44, 152, 34, { s: 2, desactivado: !g.pistas })) g.pedirPista = true;
    g.spr('lapiz', OX + 160, by + 61, { s: 2, a: g.lapiz ? 1 : 0.5 }); g.spr('foco', OX + 300, by + 61, { s: 2 });
  },
});
