// Serpientes y Escaleras: 4 fichas, animación casilla por casilla, rebote si te pasás del 100.
const C = 56, W = C * 10 + 200, H = C * 10;
const SALTOS = { 3: 22, 8: 30, 28: 84, 58: 77, 75: 86, 80: 99, 90: 91, 17: 4, 52: 29, 57: 40, 62: 22, 88: 18, 95: 51, 97: 79 };
const JUG = [{ n: 'Vos', c: '#5b8cff' }, { n: 'Rojo', c: '#ff5d7a' }, { n: 'Verde', c: '#4ad991' }, { n: 'Amarillo', c: '#ffd23d' }];

function xy(n) { const i = n - 1, r = Math.floor(i / 10), c = r % 2 ? 9 - (i % 10) : i % 10; return [c * C + C / 2, H - r * C - C / 2]; }

Kit.game({
  w: W, h: H, bg: '#14182c',
  controls: 'Espacio, Enter o clic para tirar el dado cuando es tu turno',
  pad: [' '],
  init(g) {
    g.pos = [1, 1, 1, 1]; g.turn = 0; g.dado = 0; g.pasos = 0; g.wait = 0.4; g.turnos = 0; g.anim = null; g.log = 'Tirá el dado';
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
      const p = g.pos[g.turn], dst = SALTOS[p];
      if (dst) { g.pos[g.turn] = dst; g.sfx(dst > p ? 'power' : 'bad'); g.log = `${JUG[g.turn].n}: ${dst > p ? 'escalera' : 'serpiente'} ${p} → ${dst}`; }
      if (g.pos[g.turn] === 100) {
        if (g.turn === 0) { g.score = Math.max(10, (60 - g.turnos) * 10); return g.win(`Llegaste en ${g.turnos} tiradas`); }
        return g.over(`Ganó ${JUG[g.turn].n}`);
      }
      if (g.dado !== 6) g.turn = (g.turn + 1) % 4; else g.log += ' · ¡Sacó 6, repite!';
      g.wait = 0.4; return;
    }
    if (g.turn === 0 && !(g.hit(' ', 'Enter') || g.mouse.click)) return;
    g.dado = g.ri(1, 6); g.sfx('click');
    if (g.turn === 0) g.turnos++;
    g.log = `${JUG[g.turn].n} sacó ${g.dado}`;
    g.anim = { pasos: g.dado, dir: 1, t: 0.25 };
  },
  draw(g, k) {
    g.clear();
    for (let n = 1; n <= 100; n++) {
      const [x, y] = xy(n), r = Math.floor((n - 1) / 10);
      g.box(x - C / 2, y - C / 2, C, C, (Math.floor(x / C) + r) % 2 ? '#f6e7c8' : '#e9cf9c');
      g.text(n, x - C / 2 + 4, y - C / 2 + 10, 11, '#8a6a3a', 'left');
    }
    for (const [a, b] of Object.entries(SALTOS)) {
      const [x1, y1] = xy(+a), [x2, y2] = xy(b);
      if (b > a) { // escalera
        const ang = Math.atan2(y2 - y1, x2 - x1), ox = Math.sin(ang) * 8, oy = -Math.cos(ang) * 8;
        g.line(x1 + ox, y1 + oy, x2 + ox, y2 + oy, '#8a5a2b', 4); g.line(x1 - ox, y1 - oy, x2 - ox, y2 - oy, '#8a5a2b', 4);
        const d = Math.hypot(x2 - x1, y2 - y1); for (let t = 14; t < d; t += 18) { const px = x1 + (x2 - x1) * t / d, py = y1 + (y2 - y1) * t / d; g.line(px + ox, py + oy, px - ox, py - oy, '#a8743d', 3); }
      } else { // serpiente
        k.strokeStyle = '#2f9e44'; k.lineWidth = 9; k.lineCap = 'round'; k.beginPath(); k.moveTo(x1, y1);
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        k.bezierCurveTo(mx + 60, y1, mx - 60, y2, x2, y2); k.stroke();
        k.strokeStyle = '#69db7c'; k.lineWidth = 3; k.stroke();
        g.circle(x1, y1, 9, '#2f9e44'); g.circle(x1 - 3, y1 - 3, 2, '#fff'); g.circle(x1 + 3, y1 - 3, 2, '#fff');
      }
    }
    g.pos.forEach((p, i) => { const [x, y] = xy(p); g.circle(x - 10 + (i % 2) * 20, y - 6 + (i >> 1) * 14, 9, JUG[i].c); g.circle(x - 10 + (i % 2) * 20, y - 6 + (i >> 1) * 14, 9, 'rgba(0,0,0,0)'); });
    const px = C * 10 + 20;
    g.text('Turno', px, 30, 14, '#99a', 'left');
    JUG.forEach((j, i) => { g.circle(px + 10, 60 + i * 30, 9, j.c); g.text(`${j.n}: ${g.pos[i]}`, px + 26, 60 + i * 30, 15, i === g.turn ? '#fff' : '#99a', 'left'); });
    g.rrect(px + 40, 200, 80, 80, 14, '#fff');
    const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[g.dado] || [];
    for (const [a, b] of pips) g.circle(px + 80 + a * 22, 240 + b * 22, 7, '#222');
    k.save(); k.font = '13px system-ui'; k.fillStyle = '#ccd'; k.textAlign = 'left';
    const words = g.log.split(' '); let line = '', y = 320;
    for (const w of words) { if (k.measureText(line + w).width > 165) { k.fillText(line, px, y); line = ''; y += 18; } line += w + ' '; }
    k.fillText(line, px, y); k.restore();
    if (g.turn === 0 && !g.anim && g.playing && g.wait <= 0) g.text('Tirá el dado', px + 80, 300, 15, '#5b8cff');
  },
});
