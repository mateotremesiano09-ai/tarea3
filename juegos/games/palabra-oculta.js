// Palabra Oculta (Phaser, pixel art): 6 intentos, colores con manejo correcto de letras repetidas y teclado que recuerda pistas.
// Rejugable: serie de palabras (cada acierto suma más cuantos menos intentos usaste) hasta que falles una,
// casillas que se dan vuelta una por una al revelar y sacudida si falta alguna letra.
const W = 560, H = 620, CS = 56, GX = (W - 5 * (CS + 6)) / 2, GY = 40;
const FILAS = ['qwertyuiop', 'asdfghjklñ', '<zxcvbnm>'], COLE = { v: 'G', a: 'Y', g: '2' };

function colorear(sec, gu) {
  const r = Array(5).fill('g'), resto = [...sec];
  for (let i = 0; i < 5; i++) if (gu[i] === sec[i]) { r[i] = 'v'; resto[i] = null; }
  for (let i = 0; i < 5; i++) if (r[i] !== 'v') { const j = resto.indexOf(gu[i]); if (j >= 0) { r[i] = 'a'; resto[j] = null; } }
  return r;
}
function nueva(g) { if (g.vistas.size >= CINCO.length) g.vistas.clear(); g.sec = g.pick(CINCO.filter(p => !g.vistas.has(p))); g.vistas.add(g.sec); g.hist = []; g.cur = ''; g.msg = `Palabra ${g.palabras + 1} · intento 1 de 6`; g.rev = null; g.sigue = 0; }
function tecla(g, k) {
  if (g.rev || g.sigue > 0) return;
  if (k === 'Backspace') { g.cur = g.cur.slice(0, -1); return; }
  if (k === 'Enter') {
    if (g.cur.length < 5) { g.msg = 'Faltan letras'; g.sfx('bad'); g.sacude = 0.3; return; }
    g.hist.push({ w: g.cur, c: colorear(g.sec, g.cur) }); g.cur = ''; g.rev = { t: 0 };
    return;
  }
  if (/^[a-zñ]$/.test(k) && g.cur.length < 5) { g.cur += k === 'ñ' ? 'n' : k; g.sfx('click'); }
}
function finRevelar(g) {
  g.rev = null;
  const c = g.hist[g.hist.length - 1].c;
  if (c.every(x => x === 'v')) { g.palabras++; g.add((7 - g.hist.length) * 100); g.msg = '¡Correcto!'; g.sfx('win'); g.sigue = 1.4; return; }
  g.sfx(c.some(x => x !== 'g') ? 'coin' : 'click');
  if (g.hist.length >= 6) { g.msg = `Era "${g.sec.toUpperCase()}"`; g.sigue = -1.6; return; }
  g.msg = `Palabra ${g.palabras + 1} · intento ${g.hist.length + 1} de 6`;
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [500, 1500, 3000],
  controls: 'Escribí una palabra de 5 letras y Enter · verde: lugar correcto · amarillo: está en otro lugar · gris: no está',
  init(g) { g.palabras = 0; g.vistas = new Set(); g.sacude = 0; nueva(g); },
  update(g, dt) {
    g.sacude = Math.max(0, g.sacude - dt);
    if (g.rev) { g.rev.t += dt; if (g.rev.t > 5 * 0.22 + 0.2) finRevelar(g); return; }
    if (g.sigue > 0) { if ((g.sigue -= dt) <= 0) nueva(g); return; }
    if (g.sigue < 0) { if ((g.sigue += dt) >= 0) return g.over(`Adivinaste ${g.palabras} palabras. La última era "${g.sec.toUpperCase()}"`); return; }
    for (const k of g.pressed) tecla(g, k);
    if (g.pide) { tecla(g, g.pide); g.pide = null; }
  },
  draw(g) {
    g.txt(g.msg, W / 2, 18, { s: 2, c: 'Y' });
    const est = {}; for (const h of g.hist.slice(0, g.rev ? -1 : undefined)) [...h.w].forEach((l, i) => { const c = h.c[i]; if (est[l] !== 'v') est[l] = c === 'v' ? 'v' : est[l] === 'a' ? 'a' : c; });
    for (let r = 0; r < 6; r++) {
      const h = g.hist[r], actual = r === g.hist.length, palabra = h ? h.w : actual ? g.cur : '';
      const dx = actual && g.sacude > 0 ? Math.sin(g.sacude * 60) * 6 : 0;
      for (let i = 0; i < 5; i++) {
        const x = GX + i * (CS + 6) + CS / 2 + dx, y = GY + r * (CS + 6) + CS / 2, l = palabra[i];
        let col = null, sx = 4;
        if (h) {
          const ultima = g.rev && r === g.hist.length - 1, ti = ultima ? g.rev.t - i * 0.22 : 1;
          if (ultima && ti < 0.2) { sx = 4 * Math.abs(Math.cos(Math.max(0, ti) / 0.2 * Math.PI)); col = ti > 0.1 ? COLE[h.c[i]] : null; }
          else if (!ultima || ti >= 0.2) col = COLE[h.c[i]];
        }
        g.spr(l || h ? 'casilla' : 'vacia', x, y, { sx, sy: 4, t: col });
        if (l) g.txt(l.toUpperCase(), x, y + 1, { s: 4, c: col === 'Y' ? '0' : '5' });
      }
    }
    FILAS.forEach((f, r) => {
      const ancho = [...f].reduce((s, l) => s + (l === '<' || l === '>' ? 74 : 44), 0), x0 = (W - ancho) / 2;
      let x = x0;
      [...f].forEach(l => {
        const w = l === '<' || l === '>' ? 70 : 40, lbl = l === '<' ? 'Borrar' : l === '>' ? 'Enter' : l.toUpperCase();
        if (g.boton(lbl, x, 430 + r * 56, w, 50, { s: l === '<' || l === '>' ? 1 : 2, c: est[l] === 'v' ? 'g' : est[l] === 'a' ? 'o' : est[l] === 'g' ? '1' : null, desactivado: !g.playing })) g.pide = l === '<' ? 'Backspace' : l === '>' ? 'Enter' : l;
        x += w + 4;
      });
    });
  },
});
