// Ta-Te-Ti (Phaser, pixel art): minimax; en las primeras partidas la CPU a veces juega al azar.
// Rejugable: serie que se pone más difícil (Fácil → Normal → Imposible) y partidas alternadas en modo
// "rotativo": cada uno tiene solo 3 fichas y al poner la cuarta se borra la más vieja (así no hay empate fácil).
const W = 420, H = 480, C = 120, OX = (W - 3 * C) / 2, OY = 90;
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

const ganador = b => { for (const l of LINEAS) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { p: b[l[0]], l }; return b.every(Boolean) ? { p: 'empate' } : null; };
// juega p en i sobre (b, colas); en modo rotativo saca la ficha más vieja si ya tenía 3. Devuelve lo que sacó (para deshacer)
function poner(b, colas, i, p, rot) { b[i] = p; colas[p].push(i); if (rot && colas[p].length > 3) { const v = colas[p].shift(); b[v] = null; return v; } return -1; }
function sacar(b, colas, i, p, v) { b[i] = null; colas[p].pop(); if (v >= 0) { colas[p].unshift(v); b[v] = p; } }
function minimax(b, colas, turno, rot, prof) { // puntaje desde el punto de vista de O (CPU)
  const w = ganador(b);
  if (w && w.p !== 'empate') return [w.p === 'O' ? 10 + prof : -10 - prof, -1];
  if (w || prof === 0) return [0, -1];
  let best = [turno === 'O' ? -99 : 99, -1];
  for (let i = 0; i < 9; i++) if (!b[i]) {
    const v0 = poner(b, colas, i, turno, rot);
    const [s] = minimax(b, colas, turno === 'O' ? 'X' : 'O', rot, prof - 1);
    sacar(b, colas, i, turno, v0);
    if (turno === 'O' ? s > best[0] : s < best[0]) best = [s, i];
  }
  return best;
}
function partida(g) {
  g.b = Array(9).fill(null); g.colas = { X: [], O: [] }; g.fin = null; g.raya = null;
  g.rot = g.n % 2 === 1; g.azar = [0.6, 0.6, 0.25, 0.25][g.n] ?? 0; g.nivel = g.azar > 0.5 ? 'Fácil' : g.azar > 0 ? 'Normal' : 'Imposible';
  g.empiezaCPU = g.n % 2 === 0 ? g.n % 4 === 2 : g.n % 4 === 3;
  g.pensar = g.empiezaCPU ? 0.5 : 0; g.anim = Array(9).fill(0);
}
function jugar(g, i, p) {
  const v = poner(g.b, g.colas, i, p, g.rot); g.anim[i] = 1; if (v >= 0) g.float('·', OX + (v % 3) * C + C / 2, OY + Math.floor(v / 3) * C + C / 2, '3');
  const w = ganador(g.b); if (!w) return;
  g.raya = w.l; g.fin = 1.4;
  if (w.p === 'O') { g.sfx('lose'); g.perdio = true; }
  else if (w.p === 'X') { g.v++; g.add(g.rot ? 5 : 3); g.sfx('win'); g.float('¡Ganaste esta!', W / 2, 60, 'Y'); }
  else { g.e++; g.add(1); g.sfx('coin'); g.float('Empate', W / 2, 60, '5'); }
}

Kit.game({
  w: W, h: H, px: 4, bg: '0', medallas: [10, 20, 32],
  controls: 'Clic en una casilla · ganar suma 3 (5 en rotativo), empatar 1 · si perdés se termina la serie',
  init(g) { g.v = 0; g.e = 0; g.n = 0; g.perdio = false; partida(g); },
  update(g, dt) {
    g.anim = g.anim.map(a => Math.max(0, a - dt * 4));
    if (g.fin) { if ((g.fin -= dt) <= 0) { if (g.perdio) return g.over(`Ganaste ${g.v} y empataste ${g.e}`); g.n++; partida(g); } return; }
    if (g.pensar > 0) {
      if ((g.pensar -= dt) <= 0) {
        const libres = g.b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
        const i = Math.random() < g.azar ? g.pick(libres) : minimax(g.b, { X: [...g.colas.X], O: [...g.colas.O] }, 'O', g.rot, g.rot ? 6 : 9)[1];
        jugar(g, i, 'O'); g.tone(300, 0.08, 'triangle', 0.05);
      }
      return;
    }
    if (g.mouse.click) {
      const x = Math.floor((g.mouse.x - OX) / C), y = Math.floor((g.mouse.y - OY) / C), i = y * 3 + x;
      if (x >= 0 && y >= 0 && x < 3 && y < 3 && !g.b[i]) { jugar(g, i, 'X'); g.sfx('click'); if (!g.fin) g.pensar = 0.35; }
    }
    g.hud(`${g.nivel}${g.rot ? ' · rotativo' : ''} · Ganadas ${g.v} · Empates ${g.e}`);
  },
  draw(g) {
    g.rect(0, 0, W, H, 'g', 0.15); // pizarrón
    g.txt(`Partida ${g.n + 1} · ${g.nivel}`, W / 2, 22, { s: 2 });
    g.txt(g.rot ? 'Rotativo: 3 fichas cada uno' : 'Clásico', W / 2, 46, { s: 2, c: g.rot ? 'Y' : '4' });
    // líneas de tiza con un poco de temblor (fijo, por posición)
    for (let k = 1; k < 3; k++) for (let j = 0; j < 3 * C; j += 8) { const d = ((j * 7 + k * 13) % 5) - 2; g.rect(OX + k * C - 3 + d / 2, OY + j, 6, 8, '5', 0.8); g.rect(OX + j, OY + k * C - 3 + d / 2, 8, 6, '5', 0.8); }
    for (let i = 0; i < 9; i++) {
      const p = g.b[i]; if (!p) continue;
      const vieja = g.rot && g.colas[p].length === 3 && g.colas[p][0] === i;
      g.spr(p === 'X' ? 'cruz' : 'circulo', OX + (i % 3) * C + C / 2, OY + Math.floor(i / 3) * C + C / 2, { s: 4 * (1 - g.anim[i] * 0.5), a: vieja ? 0.4 + Math.sin(g.t * 6) * 0.2 : 1 });
    }
    if (g.raya) { const a = g.raya[0], b = g.raya[2]; g.linea(OX + (a % 3) * C + C / 2, OY + Math.floor(a / 3) * C + C / 2, OX + (b % 3) * C + C / 2, OY + Math.floor(b / 3) * C + C / 2, 'Y', 8); }
    if (g.pensar > 0) g.txt('Pensando...', W / 2, H - 20, { s: 2, c: '4' });
  },
});
