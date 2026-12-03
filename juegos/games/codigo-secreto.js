// Código Secreto (Phaser, pixel art): se pueden repetir colores. Pistas: negra = color y lugar, blanca = solo color.
// Rejugable: tres cajas fuertes seguidas cada vez más difíciles (4 fichas y 6 colores → 4 y 7 → 5 y 8),
// el puntaje acumula los intentos que sobran.
const W = 480, H = 620, TRIES = 10, S = 3;
const COLS = ['R', 'B', 'Y', 'G', 'P', 'O', 't', 'M'];
const CAJAS = [{ len: 4, nc: 6 }, { len: 4, nc: 7 }, { len: 5, nc: 8 }];

function evaluar(sec, gu) {
  let neg = 0; const a = [], b = [];
  for (let i = 0; i < sec.length; i++) { if (sec[i] === gu[i]) neg++; else { a.push(sec[i]); b.push(gu[i]); } }
  let bla = 0; for (const c of b) { const j = a.indexOf(c); if (j >= 0) { bla++; a.splice(j, 1); } }
  return [neg, bla];
}
function caja(g) {
  const c = CAJAS[g.caja]; g.len = c.len; g.nc = c.nc;
  g.sec = [...Array(g.len)].map(() => g.ri(0, g.nc - 1)); g.hist = []; g.cur = []; g.abre = 0;
}
function poner(g, c) { if (g.cur.length < g.len && c < g.nc) { g.cur.push(c); g.tone(300 + c * 60, 0.06, 'triangle', 0.05); } }
function probar(g) {
  if (g.cur.length < g.len) return g.sfx('bad');
  const fb = evaluar(g.sec, g.cur);
  g.hist.push({ gu: g.cur, fb }); g.cur = [];
  if (fb[0] === g.len) { g.add((TRIES - g.hist.length + 1) * 100 * (g.caja + 1)); g.sfx('win'); g.abre = 1.4; return; }
  g.sfx(fb[0] + fb[1] ? 'coin' : 'click');
  if (g.hist.length >= TRIES) { g.revelar = true; g.over(`Caja ${g.caja + 1}: no la abriste`); }
}

Kit.game({
  w: W, h: H, px: S, bg: '0', medallas: [1500, 3000, 4200],
  controls: 'Colores con clic o teclas 1-8 · Retroceso borra · Enter prueba · negra: color y lugar, blanca: solo color',
  init(g) { g.caja = 0; g.revelar = false; caja(g); },
  update(g, dt) {
    if (g.abre > 0) { if ((g.abre -= dt) <= 0) { g.caja++; if (g.caja >= CAJAS.length) return g.win('Abriste las tres cajas fuertes'); caja(g); } return; }
    for (let i = 0; i < g.nc; i++) if (g.hit(String(i + 1))) poner(g, i);
    if (g.hit('Backspace')) g.cur.pop();
    if (g.hit('Enter')) probar(g);
    g.hud(`Caja ${g.caja + 1}/3 · Intento ${g.hist.length + 1}/${TRIES}`);
  },
  draw(g) {
    const fila = 42, x0 = 60, top = 64;
    g.txt(`Caja fuerte ${g.caja + 1}/3 · ${g.len} fichas · ${g.nc} colores`, W / 2, 18, { s: 2 });
    // código: tapado con candado hasta abrirla
    g.panel(x0 - 10, top - 36, g.len * 40 + 20, 34, '1');
    for (let i = 0; i < g.len; i++) {
      if (g.abre > 0 || g.revelar) g.spr('ficha', x0 + i * 40 + 15, top - 19, { s: S, t: COLS[g.sec[i]] });
      else g.spr('candado', x0 + i * 40 + 15, top - 19, { s: 2 });
    }
    for (let r = 0; r < TRIES; r++) {
      const y = top + 8 + r * fila, h = g.hist[r], act = r === g.hist.length && g.playing;
      g.rect(x0 - 10, y - 2, W - 2 * x0 + 20, fila - 4, act ? 'k' : 'n', act ? 0.9 : 0.75); g.rect(x0 - 10, y - 2, W - 2 * x0 + 20, 2, '0', 0.4);
      g.txt(r + 1, x0 - 30, y + 17, { s: 1, c: '3' });
      const fichas = h ? h.gu : act ? g.cur : [];
      for (let i = 0; i < g.len; i++) {
        const fx = x0 + i * 40 + 15, fy = y + 17;
        if (fichas[i] != null) g.spr('ficha', fx, fy, { s: S, t: COLS[fichas[i]] }); else g.spr('hueco', fx, fy, { s: S });
      }
      // pistas en una grilla de 3 columnas
      const marcas = h ? [...Array(h.fb[0]).fill('negra'), ...Array(h.fb[1]).fill('blanca')] : [];
      for (let i = 0; i < g.len; i++) g.spr(marcas[i] || 'vacia', W - x0 - 30 + (i % 3) * 14, y + 10 + Math.floor(i / 3) * 14, { s: S });
    }
    const py = top + 8 + TRIES * fila + 4, bw = (W - 40) / g.nc;
    for (let i = 0; i < g.nc; i++) {
      if (g.boton('', 20 + i * bw + 2, py, bw - 4, 44, { desactivado: !g.playing || g.abre > 0 })) poner(g, i);
      g.spr('ficha', 20 + i * bw + bw / 2, py + 20, { s: S, t: COLS[i] });
    }
    if (g.boton('Borrar', 20, py + 52, 140, 34, { s: 2, desactivado: !g.cur.length || !g.playing })) g.cur.pop();
    if (g.boton('Probar', W - 160, py + 52, 140, 34, { s: 2, c: g.cur.length === g.len ? 'g' : null, desactivado: !g.playing || g.abre > 0 })) probar(g);
  },
});
