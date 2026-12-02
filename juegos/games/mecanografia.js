// Mecanografía: el texto que escribís se asocia a la palabra más baja que empieza igual.
// Mide palabras por minuto y precisión.
const W = 720, H = 480, PISO = H - 50;

Kit.game({
  w: W, h: H, bg: '#0d1126',
  controls: 'Escribí las palabras que caen. Retroceso para corregir. Sin tildes.',
  init(g) { g.words = []; g.buf = ''; g.spawn = 0.5; g.lives = 5; g.ok = 0; g.teclas = 0; g.errores = 0; g.chars = 0; },
  update(g, dt) {
    const nivel = 1 + Math.floor(g.t / 25);
    if ((g.spawn -= dt) <= 0) {
      g.spawn = Math.max(0.9, 2.6 - nivel * 0.25);
      const p = g.pick(PALABRAS_TODAS.filter(p => p.length <= 4 + nivel * 2));
      g.words.push({ p, x: g.rnd(20, W - 20 - p.length * 14), y: -10, v: g.rnd(22, 34) + nivel * 6 });
    }
    for (const k of g.pressed) {
      if (k === 'Backspace') g.buf = g.buf.slice(0, -1);
      else if (/^[a-zñ]$/.test(k)) {
        const nb = g.buf + (k === 'ñ' ? 'n' : k); g.teclas++;
        const obj = g.words.filter(w => w.p.startsWith(nb)).sort((a, b) => b.y - a.y)[0];
        if (obj) {
          g.buf = nb; g.tone(700, 0.02, 'square', 0.02);
          if (obj.p === nb) { g.words.splice(g.words.indexOf(obj), 1); g.add(obj.p.length * nivel); g.ok++; g.chars += obj.p.length; g.buf = ''; g.sfx('coin'); g.burst(obj.x + obj.p.length * 6, obj.y, '#5ee07a', 10); }
        } else { g.errores++; g.sfx('bad'); }
      }
    }
    for (const w of g.words) w.y += w.v * dt;
    const caidas = g.words.filter(w => w.y > PISO);
    if (caidas.length) { g.lives -= caidas.length; g.shake(8); g.sfx('hit'); g.words = g.words.filter(w => w.y <= PISO); if (caidas.some(w => w.p.startsWith(g.buf))) g.buf = ''; }
    if (g.lives <= 0) return g.over(`${Math.round(g.chars / 5 / (g.t / 60))} palabras por minuto · ${g.ok} palabras`);
    const prec = g.teclas ? Math.round((g.teclas - g.errores) / g.teclas * 100) : 100;
    g.hud(`Vidas ${g.lives} · Nivel ${nivel} · Precisión ${prec}%`);
  },
  draw(g, k) {
    g.sky('#0b1030', '#1d1950', '#3a1f4a');
    for (let i = 0; i < 18; i++) g.box(i * 42, PISO - 30 - ((i * 37) % 60), 40, 90, '#151335'); // ciudad de fondo
    g.box(0, PISO, W, 2, '#ff5d5d55');
    k.font = 'bold 22px ui-monospace, Consolas, monospace'; k.textBaseline = 'middle'; k.textAlign = 'left';
    for (const w of g.words) {
      const activa = g.buf && w.p.startsWith(g.buf);
      const tw = k.measureText(w.p).width;
      k.fillStyle = 'rgba(20,26,56,.85)'; k.fillRect(w.x - 6, w.y - 16, tw + 12, 32);
      if (activa) { k.fillStyle = '#ffd23d'; k.fillText(g.buf, w.x, w.y); k.fillStyle = '#e6ebff'; k.fillText(w.p.slice(g.buf.length), w.x + k.measureText(g.buf).width, w.y); }
      else { k.fillStyle = w.y > PISO - 80 ? '#ff8a8a' : '#e6ebff'; k.fillText(w.p, w.x, w.y); }
    }
    g.rrect(W / 2 - 150, H - 40, 300, 32, 8, '#1d2540');
    g.text(g.buf + (Math.floor(g.t * 2) % 2 ? '|' : ''), W / 2, H - 24, 20, '#ffd23d');
  },
});
