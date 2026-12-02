// Piedra, Papel o Tijera (Phaser, pixel art): la IA guarda una cadena de Markov de orden 2 de tus jugadas
// y juega lo que le gana a tu jugada más probable. Primero a 10.
// Rejugable: la IA aprende de vos en cada partida, las manos se sacuden "piedra, papel, tijera" antes de mostrarse,
// y las rachas de victorias suman puntos extra.
const OP = ['Piedra', 'Papel', 'Tijera'], LE_GANA = [1, 2, 0], KEY = ['piedra', 'papel', 'tijera']; // LE_GANA[x] = lo que vence a x
const W = 520, H = 460;
function predecir(g) {
  const h = g.hist, k = h.slice(-2).join('');
  const t = g.markov[k];
  if (h.length < 2 || !t) return { jug: g.ri(0, 2), conf: 0 };
  const tot = t[0] + t[1] + t[2], max = Math.max(...t), prob = t.indexOf(max);
  return { jug: Math.random() < 0.12 ? g.ri(0, 2) : LE_GANA[prob], conf: Math.round(max / tot * 100) };
}
function jugar(g, yo) {
  if (g.sacude > 0) return;
  const pred = predecir(g), cpu = pred.jug;
  if (g.hist.length >= 2) { const k = g.hist.slice(-2).join(''); (g.markov[k] = g.markov[k] || [0, 0, 0])[yo]++; }
  g.hist.push(yo);
  const r = yo === cpu ? 0 : LE_GANA[cpu] === yo ? 1 : -1;
  g.ult = { yo, cpu, r, conf: pred.conf }; g.sacude = 0.9;
}
function resolver(g) {
  const { r } = g.ult;
  if (r > 0) { g.yo++; g.racha++; g.add(10 * g.racha); g.sfx('coin'); if (g.racha > 1) g.float(`Racha ×${g.racha}`, W / 2, 150, 'Y'); }
  else if (r < 0) { g.ia++; g.racha = 0; g.sfx('bad'); g.shake(4); } else g.sfx('click');
  if (g.yo >= 10) return g.win(`${g.yo} a ${g.ia}`);
  if (g.ia >= 10) return g.over(`${g.yo} a ${g.ia}. La IA te leyó.`);
}
Kit.game({
  w: W, h: H, px: 5, bg: '0', medallas: [150, 350, 600],
  controls: 'Clic o teclas 1 2 3 · primero a 10 · tratá de no ser predecible',
  init(g) { g.hist = []; g.markov = {}; g.yo = 0; g.ia = 0; g.ult = null; g.sacude = 0; g.racha = 0; },
  update(g, dt) {
    if (g.sacude > 0) { const antes = g.sacude; g.sacude -= dt; if (Math.floor(antes / 0.3) !== Math.floor(Math.max(0, g.sacude) / 0.3)) g.tone(200, 0.05, 'square', 0.04); if (g.sacude <= 0) resolver(g); return; }
    for (let i = 0; i < 3; i++) if (g.hit(String(i + 1))) jugar(g, i);
    g.hud(`Vos ${g.yo} · IA ${g.ia}`);
  },
  draw(g) {
    g.txt(`${g.yo} - ${g.ia}`, W / 2, 30, { s: 5 });
    g.spr('robot', W - 70, 40, { s: 3 }); g.txt('IA', W - 70, 80, { s: 2, c: '4' });
    const u = g.ult, cy = 170;
    if (u) {
      const sac = g.sacude > 0, dy = sac ? -Math.abs(Math.sin(g.sacude / 0.3 * Math.PI)) * 24 : 0;
      g.spr(sac ? 'piedra' : KEY[u.yo], 140, cy + dy, { s: 6, r: -0.2 });
      g.spr(sac ? 'piedra' : KEY[u.cpu], W - 140, cy + dy, { s: 6, fx: true, r: 0.2, t: 'C' });
      g.txt('Vos', 140, cy + 60, { s: 2, c: '4' }); g.txt('IA', W - 140, cy + 60, { s: 2, c: '4' });
      if (!sac) {
        g.txt(u.r > 0 ? 'Ganás' : u.r < 0 ? 'Perdés' : 'Empate', W / 2, cy, { s: 3, c: u.r > 0 ? 'G' : u.r < 0 ? 'R' : '4' });
        g.txt(u.conf ? `La IA estaba ${u.conf}% segura` : 'La IA todavía te estudia', W / 2, cy + 90, { s: 2, c: '3' });
      } else g.txt(['¡Tijera!', '¡Papel!', '¡Piedra!'][Math.min(2, Math.floor(g.sacude / 0.3))], W / 2, cy, { s: 3, c: 'Y' });
    } else g.txt('Elegí tu jugada', W / 2, cy, { s: 3, c: '4' });
    OP.forEach((o, i) => {
      const x = 30 + i * 160;
      if (g.boton('', x, 300, 140, 130, { desactivado: !g.playing || g.sacude > 0 })) jugar(g, i);
      g.spr(KEY[i], x + 70, 350, { s: 5 });
      g.txt(`${o} (${i + 1})`, x + 70, 412, { s: 2 });
    });
  },
});
