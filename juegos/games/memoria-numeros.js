// Memoria de Números (Phaser, pixel art): los números se esconden al tocar el 1; hay que seguir el orden de memoria.
// Rejugable: posiciones al azar que crecen de a uno, y desde los 8 números se muestran menos tiempo
// (se esconden solos a los pocos segundos aunque no toques el 1).
const CO = 8, FI = 5, C = 70, W = CO * C + 20, H = FI * C + 90;

function nivel(g) {
  const pos = g.shuffle([...Array(CO * FI).keys()]).slice(0, g.n);
  g.celdas = Array(CO * FI).fill(0); pos.forEach((p, i) => (g.celdas[p] = i + 1));
  g.sig = 1; g.ocultos = false; g.hechos = new Set(); g.mira = g.n >= 8 ? Math.max(1.2, 5 - (g.n - 8) * 0.5) : 0; g.error = 0;
}
function tocar(g, i) {
  const v = g.celdas[i]; if (!v || g.hechos.has(i)) return;
  if (v !== g.sig) { g.vidas--; g.sfx('bad'); g.shake(5); g.ocultos = false; g.error = 0.9; return; }
  if (v === 1) g.ocultos = true;
  g.hechos.add(i); g.sig++; g.tone(300 + v * 40, 0.06, 'triangle', 0.05);
  if (g.sig > g.n) { g.score = g.n; g.sfx('coin'); g.burst(W / 2, H / 2, 'Y', 20); g.n++; g.paso = 0.5; }
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [8, 11, 14],
  controls: 'Memorizá dónde están los números y tocalos del 1 en adelante · al tocar el 1 se esconden',
  scoreLabel: 'Números',
  init(g) { g.n = 4; g.vidas = 3; g.paso = 0; nivel(g); },
  update(g, dt) {
    if (g.paso > 0) { if ((g.paso -= dt) <= 0) nivel(g); return; }
    if (g.error > 0) { if ((g.error -= dt) <= 0) { if (g.vidas <= 0) return g.over(`Llegaste a recordar ${g.n - 1} números`); nivel(g); } return; }
    if (g.mira > 0 && !g.ocultos && (g.mira -= dt) <= 0) g.ocultos = true;
    if (g.mouse.click) { const x = Math.floor((g.mouse.x - 10) / C), y = Math.floor((g.mouse.y - 70) / C); if (x >= 0 && y >= 0 && x < CO && y < FI) tocar(g, y * CO + x); }
    g.hud(`${g.n} números · Vidas ${g.vidas}`);
  },
  draw(g) {
    g.txt(`${g.n} números`, 14, 22, { al: 'l', s: 3 });
    for (let i = 0; i < 3; i++) g.rect(W - 110 + i * 32, 12, 24, 24, i < g.vidas ? 'R' : '2');
    if (g.mira > 0 && !g.ocultos) g.txt(`Se esconden en ${Math.ceil(g.mira)}`, W / 2, 50, { s: 2, c: 'Y' });
    g.celdas.forEach((v, i) => {
      if (!v || g.hechos.has(i)) return;
      const x = 10 + (i % CO) * C + C / 2, y = 70 + Math.floor(i / CO) * C + C / 2;
      if (g.ocultos && !g.error) g.spr('tapada', x, y, { s: 4.4 });
      else { g.spr('ficha', x, y, { s: 4.4 }); g.txt(v, x, y + 1, { s: 4, c: '0', sombra: false }); }
    });
  },
});
