// Cálculo Rápido (Phaser, pixel art): reloj de 30 s; acierto +3 s, error −5 s. La dificultad sube con la racha.
// Rejugable: cuentas al azar que se ponen difíciles (sumas → multiplicaciones → divisiones y cuadrados),
// racha que da tiempo extra y el búho profesor que reacciona.
const W = 560, H = 460;
function pregunta(g) {
  const n = g.score, op = g.pick(n < 5 ? ['+', '-'] : n < 12 ? ['+', '-', '×'] : ['+', '-', '×', '÷', '²']);
  const lim = 10 + n * 3;
  let a = g.ri(2, lim), b = g.ri(2, lim), r, txt;
  if (op === '+') { r = a + b; txt = `${a} + ${b}`; }
  if (op === '-') { if (b > a) [a, b] = [b, a]; r = a - b; txt = `${a} - ${b}`; }
  if (op === '×') { a = g.ri(2, 6 + n / 2 | 0); b = g.ri(2, 12); r = a * b; txt = `${a} × ${b}`; }
  if (op === '÷') { b = g.ri(2, 12); r = g.ri(2, 12); a = b * r; txt = `${a} ÷ ${b}`; }
  if (op === '²') { a = g.ri(2, 15); r = a * a; txt = `${a}²`; }
  const ops = new Set([r]);
  while (ops.size < 4) ops.add(Math.max(0, r + g.pick([-1, 1]) * g.ri(1, Math.max(3, Math.ceil(r * 0.15)))));
  g.q = { txt, r, ops: g.shuffle([...ops]) }; g.entra = 0.2;
}
function responder(g, i) {
  if (g.q.ops[i] === g.q.r) {
    g.add(1); g.racha++; const extra = g.racha % 5 === 0 ? 6 : 3; g.time = Math.min(45, g.time + extra);
    g.msg = extra > 3 ? `¡Racha de ${g.racha}! +6 s` : '¡Bien! +3 s'; g.sfx('coin'); g.cara = [1, 0.8];
  } else { g.time -= 5; g.racha = 0; g.msg = `No: ${g.q.txt} = ${g.q.r} (-5 s)`; g.sfx('bad'); g.shake(4); g.cara = [2, 0.8]; }
  pregunta(g);
}

Kit.game({
  w: W, h: H, px: 4, bg: 'g', medallas: [15, 30, 50],
  controls: 'Clic en la respuesta o teclas 1-4 · cada 5 seguidas, +6 s',
  scoreLabel: 'Aciertos',
  init(g) { g.time = 30; g.msg = ''; g.racha = 0; g.cara = [0, 0]; pregunta(g); },
  update(g, dt) {
    g.entra = Math.max(0, g.entra - dt); g.cara[1] -= dt; if (g.cara[1] <= 0) g.cara[0] = 0;
    for (let i = 0; i < 4; i++) if (g.hit(String(i + 1))) responder(g, i);
    if (g.pide != null) { responder(g, g.pide); g.pide = null; }
    if ((g.time -= dt) <= 0) return g.over(`${g.score} cuentas bien hechas`);
    g.hud(`Tiempo ${Math.ceil(g.time)} s · Racha ${g.racha}`);
  },
  draw(g) {
    g.panel(20, 20, W - 40, 220, 'g', 'n');
    g.rect(28, 28, W - 56, 204, 'g'); g.rect(28, 28, W - 56, 4, 'G', 0.5);
    g.txt(`${g.q.txt} = ?`, W / 2, 120 - g.entra * 100, { s: 6, c: '5', a: 1 - g.entra * 4 });
    g.txt(g.msg, W / 2, 200, { s: 2, c: g.msg.startsWith('No') ? 'M' : 'L' });
    g.spr('buho', W - 70, 270, { s: 4, f: g.cara[0] });
    g.spr('reloj', 50, 270, { s: 4, f: Math.floor(g.t) % 2 });
    g.rect(80, 262, W - 200, 16, '0'); g.rect(82, 264, (W - 204) * Math.max(0, g.time) / 45, 12, g.time < 8 ? 'R' : 'L');
    g.q.ops.forEach((o, i) => { if (g.boton(`${o}`, 30 + (i % 2) * 255, 310 + Math.floor(i / 2) * 68, 245, 58, { s: 4, desactivado: !g.playing })) g.pide = i; g.txt(i + 1, 44 + (i % 2) * 255, 322 + Math.floor(i / 2) * 68, { s: 1, c: '3' }); });
  },
});
