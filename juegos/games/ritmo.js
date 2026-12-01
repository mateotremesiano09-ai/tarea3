// Teclas al Ritmo: notas generadas sobre un pulso (BPM) con patrones; cada carril suena con una nota de la escala
// pentatónica, así al acertar armás la melodía. Ventanas de tiempo: perfecto / bien / fallo.
const W = 480, H = 640, LANES = 4, LW = 90, OX = (W - LANES * LW) / 2, HITY = H - 110, SPEED = 380, DUR = 90;
const KEYS = ['d', 'f', 'j', 'k'], NOTA = [261.6, 311.1, 349.2, 392], COL = ['#ff5d7a', '#ffd23d', '#4ad991', '#4dabff'];

function partitura(g) {
  const notas = [], bpm = 112, beat = 60 / bpm;
  for (let b = 4; b * beat < DUR; b++) {
    const t = b * beat, fase = t / DUR;
    const dens = fase < 0.25 ? 0.55 : fase < 0.6 ? 0.75 : 0.9;
    if (Math.random() < dens) notas.push({ t, l: g.ri(0, 3) });
    if (fase > 0.3 && Math.random() < dens * 0.45) notas.push({ t: t + beat / 2, l: g.ri(0, 3) }); // corcheas
    if (fase > 0.6 && Math.random() < 0.12) { const l = g.ri(0, 3); notas.push({ t, l: (l + 2) % 4 }); } // acordes
  }
  return notas.sort((a, b) => a.t - b.t);
}

Kit.game({
  w: W, h: H, bg: '#0b0a1a',
  controls: 'D F J K (o tocá el carril) cuando la nota pasa por la línea. 90 segundos.',
  pad: KEYS,
  init(g) { g.notas = partitura(g); g.vida = 100; g.combo = 0; g.maxCombo = 0; g.flash = [0, 0, 0, 0]; g.juicio = ''; g.jt = 0; g.beat = 0; g.stats = { p: 0, b: 0, f: 0 }; },
  update(g, dt) {
    const t = g.t;
    if (Math.floor(t * 112 / 60) > g.beat) { g.beat = Math.floor(t * 112 / 60); g.tone(g.beat % 4 ? 90 : 60, 0.06, 'sine', 0.05); }
    const presses = KEYS.map(k => g.hit(k));
    if (g.mouse.click && g.mouse.y > HITY - 150) { const l = Math.floor((g.mouse.x - OX) / LW); if (l >= 0 && l < LANES) presses[l] = true; }
    presses.forEach((p, l) => {
      if (!p) return;
      g.flash[l] = 0.15;
      const n = g.notas.find(n => !n.done && n.l === l && Math.abs(n.t - t) < 0.15);
      if (!n) { g.combo = 0; g.vida -= 2; return; }
      n.done = true; const d = Math.abs(n.t - t);
      const perf = d < 0.05;
      g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo);
      g.add((perf ? 100 : 50) * (1 + Math.floor(g.combo / 20)));
      g.vida = Math.min(100, g.vida + (perf ? 2 : 1)); g.stats[perf ? 'p' : 'b']++;
      g.juicio = perf ? 'PERFECTO' : 'BIEN'; g.jt = 0.5;
      g.tone(NOTA[l] * (g.combo % 8 < 4 ? 1 : 2), 0.25, 'triangle', 0.07);
      g.burst(OX + l * LW + LW / 2, HITY, COL[l], 8);
    });
    for (const n of g.notas) if (!n.done && t - n.t > 0.15) { n.done = true; n.miss = true; g.combo = 0; g.vida -= 8; g.stats.f++; g.juicio = 'FALLO'; g.jt = 0.5; }
    g.flash = g.flash.map(f => Math.max(0, f - dt)); g.jt -= dt;
    if (g.vida <= 0) return g.over(`Combo máximo ${g.maxCombo}`);
    if (t > DUR + 1) return g.win(`Perfectos ${g.stats.p} · Bien ${g.stats.b} · Fallos ${g.stats.f} · Combo máx ${g.maxCombo}`);
    g.hud(`Combo ${g.combo} · ${Math.max(0, Math.ceil(DUR - t))} s`);
  },
  draw(g, k) {
    g.clear();
    for (let l = 0; l < LANES; l++) {
      const x = OX + l * LW;
      g.box(x + 2, 0, LW - 4, H, l % 2 ? '#14132b' : '#171631');
      if (g.flash[l] > 0) { k.globalAlpha = g.flash[l] / 0.15 * 0.35; g.box(x + 2, 0, LW - 4, HITY, COL[l]); k.globalAlpha = 1; }
      g.rrect(x + 8, HITY - 14, LW - 16, 28, 14, g.flash[l] > 0 ? COL[l] : '#2a2850');
      g.text(KEYS[l].toUpperCase(), x + LW / 2, HITY + 50, 22, '#8b88c8');
    }
    for (const n of g.notas) {
      if (n.done && !n.miss) continue;
      const y = HITY - (n.t - g.t) * SPEED;
      if (y < -30 || y > H + 30) continue;
      k.globalAlpha = n.miss ? 0.3 : 1;
      g.rrect(OX + n.l * LW + 10, y - 12, LW - 20, 24, 12, COL[n.l]); g.box(OX + n.l * LW + 16, y - 9, LW - 32, 4, 'rgba(255,255,255,.5)');
      k.globalAlpha = 1;
    }
    g.box(OX, HITY - 1, LANES * LW, 2, '#fff');
    if (g.jt > 0) g.text(g.juicio, W / 2, HITY - 80, 26, g.juicio === 'FALLO' ? '#ff5d5d' : g.juicio === 'PERFECTO' ? '#ffd23d' : '#4ad991');
    if (g.combo >= 5) g.text(`${g.combo} combo`, W / 2, HITY - 120, 18, '#fff');
    g.box(12, 20, 10, H - 160, '#26304d'); g.box(12, 20 + (H - 160) * (1 - g.vida / 100), 10, (H - 160) * g.vida / 100, g.vida < 30 ? '#ff5d5d' : '#4ad991');
    g.box(W - 22, 20, 10, H - 160, '#26304d'); g.box(W - 22, 20, 10, (H - 160) * Math.min(1, g.t / DUR), '#5b8cff');
  },
});
