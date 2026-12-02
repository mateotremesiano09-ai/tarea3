// Serpientes y Escaleras (Phaser, pixel art): 4 fichas, animación casilla por casilla, rebote si te pasás del 100.
// Rejugable: el tablero (escaleras y serpientes) se arma al azar en cada partida, y una vez por partida
// podés volver a tirar el dado (R) si no te gustó el número.
const C = 56, W = C * 10 + 200, H = C * 10;
const JUG = [{ n: 'Vos', c: 'C' }, { n: 'Rojo', c: 'R' }, { n: 'Verde', c: 'G' }, { n: 'Amarillo', c: 'Y' }];
function tablero(g) {
  const usadas = new Set([1, 100]), S = {};
  const libre = n => !usadas.has(n);
  for (let k = 0, tries = 0; k < 12 && tries < 999; tries++) {
    const esc = k < 6, a = esc ? g.ri(2, 80) : g.ri(21, 98), b = esc ? a + g.ri(10, 28) : a - g.ri(10, 30);
    if (b < 2 || b > 99 || !libre(a) || !libre(b) || Math.floor((a - 1) / 10) === Math.floor((b - 1) / 10) || Math.abs(xy(a)[0] - xy(b)[0]) > 3 * C) continue;
    usadas.add(a); usadas.add(b); S[a] = b; k++;
  }
  return S;
}

function xy(n) { const i = n - 1, r = Math.floor(i / 10), c = r % 2 ? 9 - (i % 10) : i % 10; return [c * C + C / 2, H - r * C - C / 2]; }

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [200, 350, 450],
  controls: 'Espacio, Enter o clic para tirar el dado · R: volver a tirar (una vez por partida, antes de mover)',
  pad: [' '],
  init(g) {
    g.SALTOS = tablero(g); g.retiro = 1; g.pos = [1, 1, 1, 1]; g.turn = 0; g.dado = 0; g.pasos = 0; g.wait = 0.4; g.turnos = 0; g.anim = null; g.log = 'Tirá el dado';
  },
  update(g, dt) {
    if (g.wait > 0) { g.wait -= dt; return; }
    if (g.anim) {
      const a = g.anim;
      if ((a.t -= dt) > 0) return;
      a.t = 0.16;
      if (a.pasos > 0) {
        a.pasos--; g.pos[g.turn] += a.dir;
        if (g.pos[g.turn] === 100 && a.pasos > 0) a.dir = -1; // rebote
        g.tone(400 + g.pos[g.turn] * 4, 0.04, 'square', 0.02); return;
      }
      g.anim = null;
      const p = g.pos[g.turn], dst = g.SALTOS[p];
      if (dst) { g.pos[g.turn] = dst; g.sfx(dst > p ? 'power' : 'bad'); g.log = `${JUG[g.turn].n}: ${dst > p ? 'escalera' : 'serpiente'} ${p} → ${dst}`; }
      if (g.pos[g.turn] === 100) {
        if (g.turn === 0) { g.score = Math.max(10, (60 - g.turnos) * 10); return g.win(`Llegaste en ${g.turnos} tiradas`); }
        return g.over(`Ganó ${JUG[g.turn].n}`);
      }
      if (g.dado !== 6) g.turn = (g.turn + 1) % 4; else g.log += ' · ¡Sacó 6, repite!';
      g.wait = 0.4; return;
    }
    if (g.turn === 0 && g.dudando) {
      if (g.hit('r') || g.reTirar) { g.retiro = 0; g.dudando = false; g.reTirar = false; g.dado = g.ri(1, 6); g.sfx('click'); g.log = `Volviste a tirar: ${g.dado}`; g.anim = { pasos: g.dado, dir: 1, t: 0.5 }; return; }
      if ((g.dudaT -= dt) > 0 && !g.hit(' ', 'Enter')) return;
      g.dudando = false; g.anim = { pasos: g.dado, dir: 1, t: 0.05 }; return;
    }
    if (g.turn === 0 && !(g.hit(' ', 'Enter') || (g.mouse.click && g.mouse.x < C * 10))) return;
    g.dado = g.ri(1, 6); g.sfx('click');
    if (g.turn === 0) g.turnos++;
    g.log = `${JUG[g.turn].n} sacó ${g.dado}`;
    if (g.turn === 0 && g.retiro) { g.dudando = true; g.dudaT = 1.2; return; } // ventana para volver a tirar
    g.anim = { pasos: g.dado, dir: 1, t: 0.25 };
  },
  draw(g) {
    for (let n = 1; n <= 100; n++) {
      const [x, y] = xy(n), r = Math.floor((n - 1) / 10);
      g.rect(x - C / 2, y - C / 2, C, C, (Math.floor(x / C) + r) % 2 ? 'k' : 'K');
      g.rect(x - C / 2, y - C / 2, C, 2, '5', 0.3);
      g.txt(n, x - C / 2 + 4, y - C / 2 + 8, { al: 'l', s: 1, c: n === 100 ? 'R' : 'N', sombra: false });
    }
    for (const [a, b] of Object.entries(g.SALTOS)) {
      const [x1, y1] = xy(+a), [x2, y2] = xy(b);
      if (b > a) { // escalera: dos largueros y travesaños dibujados
        const ang = Math.atan2(y2 - y1, x2 - x1), ox = Math.sin(ang) * 10, oy = -Math.cos(ang) * 10;
        g.linea(x1 + ox, y1 + oy, x2 + ox, y2 + oy, 'N', 5); g.linea(x1 - ox, y1 - oy, x2 - ox, y2 - oy, 'N', 5);
        const d = Math.hypot(x2 - x1, y2 - y1); for (let t = 14; t < d; t += 18) g.spr('escalon', x1 + (x2 - x1) * t / d, y1 + (y2 - y1) * t / d, { s: 1.4, r: ang + Math.PI / 2 });
      } else { // serpiente: cadena de círculos sobre una curva, con cabeza dibujada
        const mx = (x1 + x2) / 2, n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4);
        for (let i = n; i >= 0; i--) {
          const t = i / n, u = 1 - t;
          const x = u * u * u * x1 + 3 * u * u * t * (mx + 60) + 3 * u * t * t * (mx - 60) + t * t * t * x2;
          const y = u * u * u * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y2;
          g.circ(x, y, 7 - t * 3, Math.floor(i / 3) % 2 ? 'g' : 'L');
        }
        g.spr('cabeza', x1, y1, { s: 2.4 });
      }
    }
    g.pos.forEach((p, i) => { const [x, y] = xy(p), salto = g.anim && i === g.turn ? Math.abs(Math.sin(g.t * 20)) * 6 : 0; g.spr('peon', x - 10 + (i % 2) * 20, y - 2 + (i >> 1) * 12 - salto, { s: 2.4, t: JUG[i].c }); });
    const px = C * 10 + 20;
    g.txt('Turno', px, 24, { al: 'l', s: 2, c: '4' });
    JUG.forEach((j, i) => { g.spr('peon', px + 10, 56 + i * 30, { s: 2, t: j.c }); g.txt(`${j.n}: ${g.pos[i]}`, px + 26, 56 + i * 30, { al: 'l', s: 2, c: i === g.turn ? '5' : '3' }); });
    if (g.dado) g.spr('dado', px + 80, 220, { s: 6, f: g.dado - 1, r: g.anim && g.anim.pasos === g.dado ? 0.2 : 0 });
    const lineas = []; for (const w of g.log.split(' ')) { if (!lineas.length || (lineas[lineas.length - 1] + ' ' + w).length > 26) lineas.push(w); else lineas[lineas.length - 1] += ' ' + w; }
    lineas.forEach((l, i) => g.txt(l, px, 280 + i * 14, { al: 'l', s: 1, c: '4' }));
    if (g.turn === 0 && !g.anim && g.playing && g.wait <= 0 && !g.dudando) g.txt('Tirá el dado', px + 80, 330, { s: 2, c: 'C' });
    if (g.dudando && g.boton('Volver a tirar', px, 350, 170, 34, { s: 2 })) g.reTirar = true;
    g.txt(`Volver a tirar: ${g.retiro}`, px, H - 20, { al: 'l', s: 1, c: '3' });
  },
});
