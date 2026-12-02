// Mecanografía (Phaser, pixel art): el texto que escribís se asocia a la palabra más baja que empieza igual.
// Mide palabras por minuto y precisión.
// Rejugable: meteoritos que caen sobre una ciudad (cada uno que llega apaga un edificio), meteoritos dorados
// que valen el triple y combo por palabras seguidas sin errores.
const W = 720, H = 480, PISO = H - 50;

Kit.game({
  w: W, h: H, px: 3, bg: '0', medallas: [300, 800, 1600],
  controls: 'Escribí las palabras que caen · Retroceso para corregir · sin tildes · las doradas valen triple',
  init(g) { g.words = []; g.buf = ''; g.spawn = 0.5; g.lives = 5; g.ok = 0; g.teclas = 0; g.errores = 0; g.chars = 0; g.combo = 0; g.edif = Array.from({ length: 12 }, (_, i) => ({ x: 30 + i * 58, h: g.ri(5, 9), vivo: true })); },
  update(g, dt) {
    const nivel = 1 + Math.floor(g.t / 25);
    if ((g.spawn -= dt) <= 0) {
      g.spawn = Math.max(0.9, 2.6 - nivel * 0.25);
      const p = g.pick(PALABRAS_TODAS.filter(p => p.length <= 4 + nivel * 2));
      g.words.push({ p, x: g.rnd(20, W - 20 - p.length * 14), y: -10, v: g.rnd(22, 34) + nivel * 6, oro: Math.random() < 0.1 });
    }
    for (const k of g.pressed) {
      if (k === 'Backspace') g.buf = g.buf.slice(0, -1);
      else if (/^[a-zñ]$/.test(k)) {
        const nb = g.buf + (k === 'ñ' ? 'n' : k); g.teclas++;
        const obj = g.words.filter(w => w.p.startsWith(nb)).sort((a, b) => b.y - a.y)[0];
        if (obj) {
          g.buf = nb; g.tone(700, 0.02, 'square', 0.02);
          if (obj.p === nb) { g.words.splice(g.words.indexOf(obj), 1); g.combo++; const pts = obj.p.length * nivel * (obj.oro ? 3 : 1) * Math.min(3, 1 + Math.floor(g.combo / 5)); g.add(pts); g.ok++; g.chars += obj.p.length; g.buf = ''; g.sfx(obj.oro ? 'power' : 'coin'); g.burst(obj.x + obj.p.length * 6, obj.y, obj.oro ? 'Y' : 'O', 14); if (g.combo % 5 === 0) g.float(`Combo ×${Math.min(3, 1 + Math.floor(g.combo / 5))}`, W / 2, 80, 'Y'); }
        } else { g.errores++; g.combo = 0; g.sfx('bad'); }
      }
    }
    for (const w of g.words) w.y += w.v * dt;
    const caidas = g.words.filter(w => w.y > PISO);
    if (caidas.length) { for (const w of caidas) { const e = g.edif.filter(e => e.vivo).sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x))[0]; if (e) { e.vivo = false; g.burst(e.x + 20, PISO - 20, 'O', 20, 200); } } g.combo = 0; g.lives -= caidas.length; g.shake(8); g.sfx('hit'); g.words = g.words.filter(w => w.y <= PISO); if (caidas.some(w => w.p.startsWith(g.buf))) g.buf = ''; }
    if (g.lives <= 0) return g.over(`${Math.round(g.chars / 5 / (g.t / 60))} palabras por minuto · ${g.ok} palabras`);
    const prec = g.teclas ? Math.round((g.teclas - g.errores) / g.teclas * 100) : 100;
    g.hud(`Vidas ${g.lives} · Nivel ${nivel} · Precisión ${prec}%`);
  },
  draw(g) {
    g.sky('0', '1', 'p');
    for (let i = 0; i < 40; i++) g.rect((i * 97) % W, (i * 53) % 300, 2, 2, '5', 0.3 + (i % 3) * 0.2);
    for (const e of g.edif) g.spr('edificio', e.x, PISO, { ox: 0, oy: 1, sx: 4, sy: e.h * 0.9, t: e.vivo ? null : '1' });
    g.rect(0, PISO, W, H - PISO, '1'); g.rect(0, PISO, W, 2, 'R', 0.5);
    for (const w of g.words) {
      const activa = g.buf && w.p.startsWith(g.buf), tw = w.p.length * 12;
      g.spr('meteoro', w.x + tw / 2, w.y - 26, { s: 3, f: Math.floor(g.t * 8) % 2, t: w.oro ? 'Y' : null });
      g.rect(w.x - 6, w.y - 12, tw + 12, 24, w.oro ? 'n' : '1', 0.9);
      if (activa) { g.txt(g.buf, w.x, w.y, { al: 'l', s: 2, c: 'Y' }); g.txt(w.p.slice(g.buf.length), w.x + g.buf.length * 12, w.y, { al: 'l', s: 2, c: '5' }); }
      else g.txt(w.p, w.x, w.y, { al: 'l', s: 2, c: w.y > PISO - 80 ? 'R' : w.oro ? 'Y' : '5' });
    }
    g.panel(W / 2 - 150, H - 42, 300, 34, '2');
    g.txt(g.buf + (Math.floor(g.t * 2) % 2 ? '_' : ''), W / 2, H - 24, { s: 2, c: 'Y' });
    for (let i = 0; i < 5; i++) g.spr('escudo', 20 + i * 26, H - 24, { s: 2.4, a: i < g.lives ? 1 : 0.2 });
    if (g.combo >= 5) g.txt(`Combo ${g.combo}`, W - 20, H - 24, { al: 'r', s: 2, c: 'Y' });
  },
});
