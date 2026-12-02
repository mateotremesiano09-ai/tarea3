// Fábrica de Galletas (Phaser, pixel art): incremental con edificios (costo × 1,15 por compra), mejoras,
// guardado automático y progreso mientras estás afuera (hasta 2 horas, al 50%).
// Rejugable: galletas doradas que aparecen al azar (dan 15 s de producción ×7 o un premio grande)
// y medallas por galletas totales.
const EDIF = [
  { id: 'cursor', n: 'Cursor', base: 15, gps: 0.1 }, { id: 'abuela', n: 'Abuela', base: 100, gps: 1 },
  { id: 'horno', n: 'Horno', base: 1100, gps: 8 }, { id: 'fabrica', n: 'Fábrica', base: 12000, gps: 47 },
  { id: 'banco', n: 'Banco', base: 130000, gps: 260 }, { id: 'templo', n: 'Laboratorio', base: 1.4e6, gps: 1400 },
];
const MEJ = [
  { id: 'c2', n: 'Dedo de acero', d: 'Clic ×2', costo: 100, req: g => true },
  { id: 'c3', n: 'Mouse gamer', d: 'Clic ×2', costo: 5000, req: g => g.e.cursor >= 10 },
  { id: 'ab', n: 'Recetas de la abuela', d: 'Abuelas ×2', costo: 1000, req: g => g.e.abuela >= 5 },
  { id: 'ho', n: 'Hornos a leña', d: 'Hornos ×2', costo: 11000, req: g => g.e.horno >= 5 },
  { id: 'fa', n: 'Cinta transportadora', d: 'Fábricas ×2', costo: 120000, req: g => g.e.fabrica >= 5 },
  { id: 'cp', n: 'Clic proporcional', d: 'Cada clic suma 1% de tu producción', costo: 50000, req: g => g.gps >= 100 },
  { id: 'ba', n: 'Intereses compuestos', d: 'Bancos ×2', costo: 1.3e6, req: g => g.e.banco >= 5 },
];
const fmt = n => (n < 1e3 ? n.toFixed(n < 10 && n % 1 ? 1 : 0) : n < 1e6 ? (n / 1e3).toFixed(1) + ' mil' : n < 1e9 ? (n / 1e6).toFixed(2) + ' M' : (n / 1e9).toFixed(2) + ' MM');
const costo = (g, e) => Math.ceil(e.base * Math.pow(1.15, g.e[e.id]));
const W = 760, H = 520;
function calcular(g) {
  const m = id => (g.m.includes(id) ? 2 : 1);
  g.gps = EDIF.reduce((s, e) => s + g.e[e.id] * e.gps * (e.id === 'abuela' ? m('ab') : e.id === 'horno' ? m('ho') : e.id === 'fabrica' ? m('fa') : e.id === 'banco' ? m('ba') : 1), 0);
  g.porClic = 1 * m('c2') * m('c3') + (g.m.includes('cp') ? g.gps * 0.01 : 0);
  if (g.frenesi > 0) { g.gps *= 7; g.porClic *= 7; }
}
function guardar(g) { g.save('estado', { c: g.c, total: g.total, e: g.e, m: g.m, t: Date.now() }); }
function comprarEdif(g, e) { const k = costo(g, e); if (g.c >= k) { g.c -= k; g.e[e.id]++; g.sfx('coin'); calcular(g); } }
function comprarMej(g, m) { if (g.c >= m.costo) { g.c -= m.costo; g.m.push(m.id); g.sfx('power'); calcular(g); } }

Kit.game({
  w: W, h: H, px: 4, bg: '1', scoreLabel: 'Galletas totales', medallas: [10000, 1e6, 1e8],
  controls: 'Hacé clic en la galleta, comprá edificios que producen solos y mejoras que multiplican · atrapá las galletas doradas · se guarda solo',
  init(g) {
    const s = g.load('estado', null);
    g.c = s ? s.c : 0; g.total = s ? s.total : 0; g.m = s ? s.m : [];
    g.e = Object.fromEntries(EDIF.map(e => [e.id, s && s.e[e.id] ? s.e[e.id] : 0]));
    g.frenesi = 0; g.dorada = null; g.proxDorada = g.rnd(20, 60); g.golpe = 0; g.migas = [];
    calcular(g);
    if (s && s.t) { const seg = Math.min(7200, (Date.now() - s.t) / 1000), extra = g.gps * seg * 0.5; if (extra > 1) { g.c += extra; g.total += extra; g.bienvenida = `Mientras no estabas: +${fmt(extra)} galletas`; } }
    g.guardarT = 0; g.confirma = 0;
  },
  update(g, dt) {
    g.c += g.gps * dt; g.total += g.gps * dt;
    g.golpe = Math.max(0, g.golpe - dt * 5); g.confirma = Math.max(0, g.confirma - dt);
    g.migas = g.migas.filter(m => { m.vy += 600 * dt; m.x += m.vx * dt; m.y += m.vy * dt; return m.y < H; });
    if (g.frenesi > 0 && (g.frenesi -= dt) <= 0) calcular(g);
    // galleta dorada
    if (!g.dorada && (g.proxDorada -= dt) <= 0) g.dorada = { x: g.rnd(40, 300), y: g.rnd(60, H - 60), t: 8 };
    if (g.dorada && (g.dorada.t -= dt) <= 0) { g.dorada = null; g.proxDorada = g.rnd(30, 90); }
    if (g.mouse.click) {
      if (g.dorada && Math.hypot(g.mouse.x - g.dorada.x, g.mouse.y - g.dorada.y) < 30) {
        if (Math.random() < 0.5) { g.frenesi = 15; calcular(g); g.float('¡Frenesí ×7 por 15 s!', g.dorada.x, g.dorada.y, 'Y'); }
        else { const p = Math.max(50, g.c * 0.15 + g.gps * 60); g.c += p; g.total += p; g.float(`+${fmt(p)}`, g.dorada.x, g.dorada.y, 'Y'); }
        g.sfx('power'); g.burst(g.dorada.x, g.dorada.y, 'Y', 20); g.dorada = null; g.proxDorada = g.rnd(30, 90);
      } else if (Math.hypot(g.mouse.x - 190, g.mouse.y - 250) < 96) {
        g.c += g.porClic; g.total += g.porClic; g.golpe = 1; g.tone(500 + Math.random() * 200, 0.03, 'sine', 0.03);
        g.float('+' + fmt(g.porClic), g.mouse.x, g.mouse.y - 20, 'Y');
        for (let k = 0; k < 3; k++) g.migas.push({ x: g.mouse.x, y: g.mouse.y, vx: g.rnd(-120, 120), vy: g.rnd(-260, -120) });
      }
    }
    if (g.pide) { const p = g.pide; g.pide = null; p.e ? comprarEdif(g, p.e) : comprarMej(g, p.m); }
    if ((g.guardarT += dt) > 5) { g.guardarT = 0; g.bienvenida = ''; guardar(g); }
    g.score = Math.floor(g.total);
    g.hud(`Edificios ${Object.values(g.e).reduce((a, b) => a + b, 0)}`);
  },
  draw(g) {
    g.rect(0, 0, 380, H, '0');
    g.txt(`${fmt(g.c)} galletas`, 190, 40, { s: 3, c: 'Y' });
    g.txt(`${fmt(g.gps)} por segundo · ${fmt(g.porClic)} por clic`, 190, 72, { s: 1, c: '4' });
    if (g.frenesi > 0) g.txt(`FRENESÍ ${Math.ceil(g.frenesi)} s`, 190, 96, { s: 2, c: 'O' });
    g.circ(190, 250, 104 + Math.sin(g.t * 2) * 4, 'Y', 0.08);
    g.spr('galleta', 190, 250, { s: 8 * (1 - g.golpe * 0.06), r: Math.sin(g.t) * 0.03 });
    for (const m of g.migas) g.spr('miga', m.x, m.y, { s: 3 });
    if (g.dorada) g.spr('galleta', g.dorada.x, g.dorada.y, { s: 2.4, t: 'Y', r: g.t * 2, a: Math.min(1, g.dorada.t) });
    g.txt(g.bienvenida || `Producidas en total: ${fmt(g.total)}`, 190, H - 70, { s: 1, c: '4' });
    if (g.boton(g.confirma > 0 ? '¿Seguro? Clic otra vez' : 'Borrar progreso', 100, H - 50, 180, 30, { s: 1, c: g.confirma > 0 ? 'r' : null })) {
      if (g.confirma > 0) { g.save('estado', null); g.c = 0; g.total = 0; g.e = Object.fromEntries(EDIF.map(e => [e.id, 0])); g.m = []; calcular(g); g.confirma = 0; } else g.confirma = 3;
    }
    g.txt('Edificios', 400, 18, { al: 'l', s: 2 });
    EDIF.forEach((e, i) => {
      const y = 34 + i * 50, k = costo(g, e);
      if (g.boton('', 396, y, 352, 46, { desactivado: g.c < k || !g.playing })) g.pide = { e };
      g.spr('edif', 420, y + 23, { s: 3, f: i });
      g.txt(`${e.n} ×${g.e[e.id]}`, 446, y + 15, { al: 'l', s: 2 });
      g.txt(`${fmt(e.gps)}/s c/u`, 446, y + 33, { al: 'l', s: 1, c: '4' });
      g.txt(fmt(k), 740, y + 23, { al: 'r', s: 2, c: g.c >= k ? 'Y' : '3' });
    });
    g.txt('Mejoras', 400, 344, { al: 'l', s: 2 });
    const disp = MEJ.filter(m => !g.m.includes(m.id) && m.req(g)).slice(0, 4);
    if (!disp.length) g.txt('Seguí creciendo para desbloquear mejoras', 400, 370, { al: 'l', s: 1, c: '3' });
    disp.forEach((m, i) => {
      const y = 356 + i * 40;
      if (g.boton('', 396, y, 352, 36, { desactivado: g.c < m.costo || !g.playing })) g.pide = { m };
      g.txt(m.n, 406, y + 12, { al: 'l', s: 1 }); g.txt(m.d, 406, y + 26, { al: 'l', s: 1, c: '4' });
      g.txt(fmt(m.costo), 740, y + 18, { al: 'r', s: 2, c: g.c >= m.costo ? 'Y' : '3' });
    });
  },
});
addEventListener('beforeunload', () => { const g = window.kitGame; if (g && g.e) guardar(g); });
