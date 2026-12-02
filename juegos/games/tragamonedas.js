// Tragamonedas (Phaser, pixel art): 3 rodillos con frenado escalonado, tabla de premios y créditos guardados.
// Rejugable: pozo acumulado que crece con cada apuesta (lo ganás con tres 7) y tres diamantes dan 5 giros gratis.
const W = 520, H = 520, SY = 110, RW = 130, SYM = 90;
const SIMBOLOS = ['cereza', 'limón', 'uva', 'campana', 'barra', 'siete', 'diamante'];
const PESO = [7, 6, 5, 4, 3, 2, 1]; // los comunes salen más
const PAGO = { cereza: 5, 'limón': 8, uva: 12, campana: 20, barra: 40, siete: 80, diamante: 150 };

function tira(g) { const t = []; SIMBOLOS.forEach((s, i) => { for (let k = 0; k < PESO[i]; k++) t.push(i); }); return g.shuffle(t); }
Kit.game({
  w: W, h: H, px: 4, bg: 'p', medallas: [300, 1000, 3000],
  controls: 'Espacio o clic para girar · ← → cambiar apuesta · los créditos y el pozo se guardan',
  pad: ['ArrowLeft', ' ', 'ArrowRight'],
  scoreLabel: 'Créditos',
  init(g) {
    g.cred = g.load('creditos', 100); if (g.cred <= 0) g.cred = 100;
    g.score = g.cred; g.bet = 5; g.tiras = [tira(g), tira(g), tira(g)];
    g.reels = [0, 1, 2].map(() => ({ pos: g.ri(0, 27), v: 0, stop: true, target: 0 }));
    g.msg = 'Girá para empezar'; g.win3 = null; g.pozo = g.load('pozo', 200); g.gratis = 0; g.palanca = 0;
  },
  update(g, dt) {
    g.palanca = Math.max(0, g.palanca - dt);
    const girando = g.reels.some(r => !r.stop);
    if (!girando) {
      if (g.hit('ArrowLeft', 'a')) g.bet = Math.max(1, g.bet - 1);
      if (g.hit('ArrowRight', 'd')) g.bet = Math.min(20, g.bet + 1, g.cred);
      if ((g.hit(' ', 'Enter') || g.mouse.click || g.gratis > 0) && (g.cred >= g.bet || g.gratis > 0)) {
        if (g.gratis > 0) g.gratis--; else { g.cred -= g.bet; g.pozo += Math.ceil(g.bet / 2); }
        g.score = g.cred; g.win3 = null; g.msg = g.gratis ? `Giros gratis: ${g.gratis}` : ''; g.palanca = 0.4;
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
      if (res.every(x => x === 5)) { premio += g.pozo; g.float(`¡POZO! +${g.pozo}`, W / 2, SY, 'Y'); g.pozo = 200; g.shake(12); }
      if (res.every(x => x === 6)) { g.gratis += 5; g.float('¡5 giros gratis!', W / 2, SY + 40, 'C'); }
      else if (res.filter(x => x === 0).length === 2) premio = 2 * g.bet; // dos cerezas
      else if (res.includes(6) && new Set(res).size === 2) premio = 3 * g.bet; // diamante comodín + par
      g.cred += premio; g.score = g.cred; g.save('creditos', g.cred); g.save('pozo', g.pozo);
      if (premio) { g.msg = `¡Premio de ${premio}!`; g.win3 = true; g.sfx(premio >= g.bet * 20 ? 'win' : 'coin'); g.burst(W / 2, SY + SYM, 'Y', 30, 260); }
      else g.msg = 'Nada esta vez';
      if (g.cred <= 0 && !g.gratis) { g.save('creditos', 100); return g.over('Te quedaste sin créditos'); }
      g.bet = Math.max(1, Math.min(g.bet, g.cred));
    }
    g.hud(`Apuesta ${g.bet}`);
  },
  draw(g) {
    g.panel(20, 20, W - 40, H - 40, 'P', '0'); g.rect(36, SY - 30, W - 72, SYM * 2 + 60, '0');
    g.txt('TRAGAMONEDAS', W / 2, 46, { s: 4, c: 'Y' });
    g.txt(`Pozo ${g.pozo}`, W / 2, 78, { s: 2, c: Math.floor(g.t * 3) % 2 ? 'Y' : 'O' });
    for (const [i, r] of g.reels.entries()) {
      const x = 48 + i * (RW + 12), top = SY - 20, alto = SYM * 2 + 40;
      g.rect(x, top, RW, alto, '5');
      const frac = r.pos % 1, base = Math.floor(r.pos), t = g.tiras[i];
      for (let j = -1; j <= 2; j++) {
        const y = SY + SYM + (j - frac) * SYM; if (y < top - 30 || y > top + alto + 30) continue;
        const im = g.spr('simbolos', x + RW / 2, y, { s: 3.6, f: t[(base + j + t.length * 10) % t.length] });
        // recorta lo que sale de la ventana del rodillo
        const sup = Math.max(0, (top - (y - 36)) / 3.6), inf = Math.max(0, ((y + 36) - (top + alto)) / 3.6);
        if (im && (sup || inf)) im.setCrop(0, sup, 20, Math.max(0, 20 - sup - inf));
      }
      g.rect(x, top, RW, 26, '0', 0.45); g.rect(x, top + alto - 26, RW, 26, '0', 0.45);
    }
    g.rect(40, SY + SYM - 2, W - 80, 4, g.win3 ? 'Y' : 'R', g.win3 ? 1 : 0.6);
    g.spr('palanca', W - 20, 200 + g.palanca * 60, { s: 3, fy: g.palanca > 0.2 });
    g.txt(g.msg, W / 2, SY + SYM * 2 + 50, { s: 2 });
    g.txt(`Créditos ${g.cred}  ·  Apuesta ${g.bet}${g.gratis ? '  ·  Gratis ' + g.gratis : ''}`, W / 2, H - 100, { s: 2, c: 'm' });
    SIMBOLOS.forEach((s, i) => { const x = 60 + i * 66; g.spr('simbolos', x, H - 66, { s: 1.4, f: i }); g.txt('×' + PAGO[s], x, H - 44, { s: 1, c: '5' }); });
    g.txt('2 cerezas ×2 · diamante + par ×3 · 3 diamantes: 5 gratis · 3 sietes: pozo', W / 2, H - 28, { s: 1, c: 'm' });
  },
});
