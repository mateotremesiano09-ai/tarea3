// Tragamonedas: 3 rodillos con frenado escalonado, tabla de premios y créditos guardados.
const W = 520, H = 520, SY = 110, RW = 130, SYM = 90;
const SIMBOLOS = ['cereza', 'limón', 'uva', 'campana', 'barra', 'siete', 'diamante'];
const PESO = [7, 6, 5, 4, 3, 2, 1]; // los comunes salen más
const PAGO = { cereza: 5, 'limón': 8, uva: 12, campana: 20, barra: 40, siete: 80, diamante: 150 };

function tira(g) { const t = []; SIMBOLOS.forEach((s, i) => { for (let k = 0; k < PESO[i]; k++) t.push(i); }); return g.shuffle(t); }
function dibujarSimbolo(g, k, i, x, y) {
  const s = SIMBOLOS[i];
  if (s === 'cereza') { g.line(x - 10, y + 8, x + 4, y - 24, '#2b8a3e', 3); g.line(x + 12, y + 8, x + 4, y - 24, '#2b8a3e', 3); g.circle(x - 10, y + 12, 12, '#e03131'); g.circle(x + 12, y + 12, 12, '#c92a2a'); }
  if (s === 'limón') { k.fillStyle = '#ffd43b'; k.beginPath(); k.ellipse(x, y, 26, 18, 0.3, 0, 6.28); k.fill(); }
  if (s === 'uva') for (const [dx, dy] of [[-10, -10], [10, -10], [0, -10], [-5, 2], [5, 2], [0, 14]]) g.circle(x + dx, y + dy, 9, '#7048e8');
  if (s === 'campana') { k.fillStyle = '#fab005'; k.beginPath(); k.moveTo(x - 24, y + 16); k.quadraticCurveTo(x - 20, y - 26, x, y - 26); k.quadraticCurveTo(x + 20, y - 26, x + 24, y + 16); k.fill(); g.circle(x, y + 20, 6, '#e67700'); }
  if (s === 'barra') { g.rrect(x - 32, y - 14, 64, 28, 4, '#222'); g.text('BAR', x, y + 1, 18, '#fff'); }
  if (s === 'siete') g.text('7', x, y + 2, 64, '#f03e3e');
  if (s === 'diamante') { k.fillStyle = '#4dabf7'; k.beginPath(); k.moveTo(x, y - 28); k.lineTo(x + 26, y - 6); k.lineTo(x, y + 28); k.lineTo(x - 26, y - 6); k.fill(); g.line(x - 26, y - 6, x + 26, y - 6, '#a5d8ff', 2); }
}

Kit.game({
  w: W, h: H, bg: '#2b0f2f',
  controls: 'Espacio o clic para girar · ← → cambiar apuesta. Los créditos se guardan.',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  scoreLabel: 'Créditos',
  init(g) {
    g.cred = g.load('creditos', 100); if (g.cred <= 0) g.cred = 100;
    g.score = g.cred; g.bet = 5; g.tiras = [tira(g), tira(g), tira(g)];
    g.reels = [0, 1, 2].map(() => ({ pos: g.ri(0, 27), v: 0, stop: true, target: 0 }));
    g.msg = 'Girá para empezar'; g.win3 = null;
  },
  update(g, dt) {
    const girando = g.reels.some(r => !r.stop);
    if (!girando) {
      if (g.hit('ArrowLeft', 'a')) g.bet = Math.max(1, g.bet - 1);
      if (g.hit('ArrowRight', 'd')) g.bet = Math.min(20, g.bet + 1, g.cred);
      if ((g.hit(' ', 'Enter') || g.mouse.click) && g.cred >= g.bet) {
        g.cred -= g.bet; g.score = g.cred; g.win3 = null; g.msg = '';
        g.reels.forEach((r, i) => { r.stop = false; r.v = 30; r.t = 0.8 + i * 0.5; });
        g.sfx('click');
      }
      return;
    }
    for (const [i, r] of g.reels.entries()) {
      if (r.stop) continue;
      r.pos += r.v * dt; r.t -= dt;
      if (r.t <= 0) { // frenar justo en un símbolo
        r.pos = Math.ceil(r.pos); r.stop = true; g.tone(220 + i * 80, 0.08, 'square', 0.05);
      }
    }
    if (g.reels.every(r => r.stop)) {
      const res = g.reels.map((r, i) => g.tiras[i][Math.round(r.pos) % g.tiras[i].length]);
      let premio = 0;
      if (res[0] === res[1] && res[1] === res[2]) premio = PAGO[SIMBOLOS[res[0]]] * g.bet;
      else if (res.filter(x => x === 0).length === 2) premio = 2 * g.bet; // dos cerezas
      else if (res.includes(6) && new Set(res).size === 2) premio = 3 * g.bet; // diamante comodín + par
      g.cred += premio; g.score = g.cred; g.save('creditos', g.cred);
      if (premio) { g.msg = `¡Premio de ${premio}!`; g.win3 = true; g.sfx(premio >= g.bet * 20 ? 'win' : 'coin'); g.burst(W / 2, SY + SYM, '#ffd43b', 30, 260); }
      else g.msg = 'Nada esta vez';
      if (g.cred <= 0) { g.save('creditos', 100); return g.over('Te quedaste sin créditos'); }
      g.bet = Math.min(g.bet, g.cred);
    }
    g.hud(`Apuesta ${g.bet}`);
  },
  draw(g, k) {
    g.clear();
    g.rrect(20, 20, W - 40, H - 40, 26, '#7a1f5c'); g.rrect(36, SY - 30, W - 72, SYM * 2 + 60, 14, '#1a0a1c');
    for (const [i, r] of g.reels.entries()) {
      const x = 48 + i * (RW + 12);
      k.save(); k.beginPath(); k.rect(x, SY - 20, RW, SYM * 2 + 40); k.clip();
      g.box(x, SY - 20, RW, SYM * 2 + 40, '#fff8ee');
      const frac = r.pos % 1, base = Math.floor(r.pos), t = g.tiras[i];
      for (let j = -1; j <= 2; j++) dibujarSimbolo(g, k, t[(base + j + t.length * 10) % t.length], x + RW / 2, SY + SYM + (j - frac) * SYM);
      const sh = k.createLinearGradient(0, SY - 20, 0, SY + SYM * 2 + 20); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(0.3, 'rgba(0,0,0,0)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)');
      k.fillStyle = sh; k.fillRect(x, SY - 20, RW, SYM * 2 + 40); k.restore();
    }
    g.box(40, SY + SYM - 2, W - 80, 4, g.win3 ? '#ffd43b' : 'rgba(255,60,60,.6)');
    g.text('TRAGAMONEDAS', W / 2, 60, 26, '#ffd43b');
    g.text(g.msg, W / 2, SY + SYM * 2 + 60, 20, '#fff');
    g.text(`Créditos ${g.cred}   ·   Apuesta ${g.bet}`, W / 2, H - 90, 18, '#ffd9f0');
    g.text('3 iguales: cereza x5 · limón x8 · uva x12 · campana x20 · BAR x40 · 7 x80 · diamante x150', W / 2, H - 56, 11, '#d9a8c8');
    g.text('2 cerezas x2 · diamante + par x3', W / 2, H - 40, 11, '#d9a8c8');
  },
});
