// Teclas al Ritmo (Phaser, pixel art): notas generadas sobre un pulso (BPM) con patrones; cada carril suena con una nota
// de la escala pentatónica, así al acertar armás la melodía. Ventanas de tiempo: perfecto / bien / fallo.
// Rejugable: tres temas (lento, medio y rápido) con partitura nueva cada vez, y notas largas para mantener.
const W = 480, H = 640, LANES = 4, LW = 90, OX = (W - LANES * LW) / 2, HITY = H - 110, SPEED = 380, DUR = 90;
const KEYS = ['d', 'f', 'j', 'k'], NOTA = [261.6, 311.1, 349.2, 392], COL = ['R', 'Y', 'G', 'B'];
const TEMAS = [['Lento', 96], ['Medio', 112], ['Rápido', 132]];

function partitura(g) {
  const notas = [], bpm = g.bpm, beat = 60 / bpm;
  for (let b = 4; b * beat < DUR; b++) {
    const t = b * beat, fase = t / DUR;
    const dens = fase < 0.25 ? 0.55 : fase < 0.6 ? 0.75 : 0.9;
    if (Math.random() < dens) notas.push({ t, l: g.ri(0, 3), largo: fase > 0.2 && Math.random() < 0.08 ? beat * 2 : 0 });
    if (fase > 0.3 && Math.random() < dens * 0.45) notas.push({ t: t + beat / 2, l: g.ri(0, 3) }); // corcheas
    if (fase > 0.6 && Math.random() < 0.12) { const l = g.ri(0, 3); notas.push({ t, l: (l + 2) % 4 }); } // acordes
  }
  return notas.sort((a, b) => a.t - b.t);
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [20000, 45000, 80000],
  controls: 'D F J K (o tocá el carril) cuando la nota pasa por la línea · las largas se mantienen · 90 segundos',
  pad: KEYS,
  init(g) { g.bpm = 0; g.notas = []; g.vida = 100; g.combo = 0; g.maxCombo = 0; g.flash = [0, 0, 0, 0]; g.juicio = ''; g.jt = 0; g.beat = 0; g.stats = { p: 0, b: 0, f: 0 }; },
  update(g, dt) {
    if (!g.bpm) { g.t = 0; if (g.elige) { g.bpm = g.elige; g.elige = 0; g.notas = partitura(g); } return; }
    const t = g.t;
    if (Math.floor(t * g.bpm / 60) > g.beat) { g.beat = Math.floor(t * g.bpm / 60); g.tone(g.beat % 4 ? 90 : 60, 0.06, 'sine', 0.05); g.late = 0.1; }
    g.late = Math.max(0, (g.late || 0) - dt);
    // notas largas: mientras mantenés la tecla suman puntos
    for (const n of g.notas) if (n.mant) { if (g.down(KEYS[n.l]) && t < n.t + n.largo) { g.add(Math.round(200 * dt)); } else n.mant = false; }
    const presses = KEYS.map(k => g.hit(k));
    if (g.mouse.click && g.mouse.y > HITY - 150) { const l = Math.floor((g.mouse.x - OX) / LW); if (l >= 0 && l < LANES) presses[l] = true; }
    presses.forEach((p, l) => {
      if (!p) return;
      g.flash[l] = 0.15;
      const n = g.notas.find(n => !n.done && n.l === l && Math.abs(n.t - t) < 0.15);
      if (!n) { g.combo = 0; g.vida -= 2; return; }
      n.done = true; if (n.largo) n.mant = true; const d = Math.abs(n.t - t);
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
  draw(g) {
    if (!g.bpm) {
      g.txt('Elegí el tema', W / 2, 200, { s: 4 });
      TEMAS.forEach(([n, b], i) => { if (g.boton(`${n} (${b} BPM)`, W / 2 - 130, 260 + i * 70, 260, 54, { s: 2 }) && g.playing) g.elige = b; });
      return;
    }
    for (let l = 0; l < LANES; l++) {
      const x = OX + l * LW;
      g.rect(x + 2, 0, LW - 4, H, l % 2 ? '1' : '0');
      if (g.flash[l] > 0) g.rect(x + 2, 0, LW - 4, HITY, COL[l], g.flash[l] / 0.15 * 0.3);
      g.spr('receptor', x + LW / 2, HITY, { s: 4, t: g.flash[l] > 0 ? COL[l] : null });
      g.txt(KEYS[l].toUpperCase(), x + LW / 2, HITY + 50, { s: 3, c: '3' });
    }
    for (const n of g.notas) {
      if (n.done && !n.miss && !n.mant) continue;
      const y = HITY - (n.t - g.t) * SPEED;
      if (n.largo) { const y2 = HITY - (n.t + n.largo - g.t) * SPEED; g.rect(OX + n.l * LW + LW / 2 - 8, Math.min(y, n.mant ? HITY : y) - (n.mant ? HITY - y2 : y - y2), 16, n.mant ? HITY - y2 : y - y2, COL[n.l], 0.5); }
      if (y < -30 || y > H + 30 || n.mant) continue;
      g.spr('nota', OX + n.l * LW + LW / 2, y, { s: 4, t: COL[n.l], a: n.miss ? 0.3 : 1 });
    }
    g.rect(OX, HITY - 1, LANES * LW, 2, '5');
    if (g.jt > 0) g.txt(g.juicio, W / 2, HITY - 80, { s: 4, c: g.juicio === 'FALLO' ? 'R' : g.juicio === 'PERFECTO' ? 'Y' : 'G' });
    if (g.combo >= 5) g.txt(`${g.combo} combo`, W / 2, HITY - 120, { s: 3 });
    g.rect(12, 20, 10, H - 160, '2'); g.rect(12, 20 + (H - 160) * (1 - g.vida / 100), 10, (H - 160) * g.vida / 100, g.vida < 30 ? 'R' : 'G');
    g.rect(W - 22, 20, 10, H - 160, '2'); g.rect(W - 22, 20, 10, (H - 160) * Math.min(1, g.t / DUR), 'C');
    g.spr('parlante', W / 2, 30, { s: 3 + (g.late > 0 ? 0.4 : 0) });
  },
});
