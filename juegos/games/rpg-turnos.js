// Combate por Turnos (Phaser, pixel art): héroe con vida, maná, nivel y equipo; monstruos escalados por oleada,
// jefe cada 5, tienda cada 3. Defender reduce el daño a la mitad y recupera maná.
// Rejugable: los enemigos muestran su intención (si están cargando un golpe fuerte conviene defender),
// monstruos al azar por oleada y críticos.
const W = 680, H = 520;
const MONS = [
  { spr: 'slime', n: 'Slime', hp: 18, atk: 4, def: 0, xp: 6, oro: 5, c: '#4ad991' }, { spr: 'murcielago', n: 'Murciélago', hp: 14, atk: 6, def: 1, xp: 7, oro: 6, c: '#9b5cff' },
  { spr: 'goblin', n: 'Goblin', hp: 26, atk: 7, def: 2, xp: 10, oro: 10, c: '#7dd34a' }, { spr: 'lobo', n: 'Lobo', hp: 30, atk: 9, def: 2, xp: 13, oro: 9, c: '#aab' },
  { spr: 'esqueleto', n: 'Esqueleto', hp: 36, atk: 10, def: 4, xp: 16, oro: 14, c: '#eee' }, { spr: 'orco', n: 'Orco', hp: 50, atk: 12, def: 5, xp: 22, oro: 20, c: '#d95f5f' },
];
const JEFES = [{ spr: 'slime', n: 'Rey Slime', hp: 90, atk: 11, def: 3, xp: 60, oro: 60, c: '#2fbf71' }, { spr: 'caballero', n: 'Caballero Oscuro', hp: 160, atk: 17, def: 8, xp: 120, oro: 120, c: '#556' }, { spr: 'dragon', n: 'Dragón Rojo', hp: 260, atk: 24, def: 12, xp: 300, oro: 300, c: '#e03131' }];

function monstruo(g) {
  const jefe = g.ola % 5 === 0, esc = 1 + (g.ola - 1) * 0.12;
  const b = jefe ? JEFES[Math.min(2, g.ola / 5 - 1)] : g.pick(MONS.slice(0, Math.min(MONS.length, 2 + Math.floor(g.ola / 2))));
  return { ...b, carga: false, golpe: 0, hp: Math.round(b.hp * (jefe ? 1 : esc)), max: Math.round(b.hp * (jefe ? 1 : esc)), atk: Math.round(b.atk * (jefe ? 1 : esc)), jefe };
}
const log = (g, t) => { g.log.unshift(t); g.log.length = Math.min(g.log.length, 6); };
const ITEMS = h => [['Poción (+40 vida)', 25, () => h.pociones++], ['Éter (+20 maná)', 30, () => h.eter++], [`Espada nivel ${h.arma + 1} (+3 ataque)`, 60 * (h.arma + 1), () => { h.arma++; h.atk += 3; }], [`Armadura nivel ${h.arm + 1} (+2 defensa)`, 50 * (h.arm + 1), () => { h.arm++; h.def += 2; }]];
function tienda(g, a) {
  const h = g.h;
  if (a === 'seguir') { g.fase = 'pelea'; g.m = monstruo(g); log(g, `¡Aparece ${g.m.n}!`); return; }
  if (a === 'posada') { if (h.oro >= 15) { h.oro -= 15; h.hp = h.max; h.mp = h.mmp; g.sfx('power'); } return; }
  const [, c, f] = ITEMS(h)[a]; if (h.oro >= c) { h.oro -= c; f(); g.sfx('coin'); }
}
function turno(g, a) {
  if (g.fase !== 'pelea' || g.espera > 0) return;
  const h = g.h, m = g.m;
  const dano = (atk, def) => Math.max(1, Math.round(atk * g.rnd(0.85, 1.15) - def * 0.6));
  let defiende = false;
  if (a === 'atacar') { const crit = Math.random() < 0.1, d = dano(h.atk, m.def) * (crit ? 2 : 1); m.hp -= d; m.golpe = 0.3; g.heroeAtaca = 0.3; log(g, `${crit ? '¡Crítico! ' : ''}Le hacés ${d} de daño a ${m.n}.`); g.sfx('hit'); g.float('-' + d, 470, 170, crit ? 'Y' : '5'); }
  else if (a === 'fuego' && h.mp >= 8) { h.mp -= 8; const d = Math.round(h.atk * 1.8 + h.lvl * 2); m.hp -= d; m.golpe = 0.3; g.bola = 0.4; log(g, `Lanzás fuego: ${d} de daño.`); g.sfx('boom'); g.float('-' + d, 470, 170, 'O'); }
  else if (a === 'curar' && h.mp >= 6) { h.mp -= 6; const c = 20 + h.lvl * 5; h.hp = Math.min(h.max, h.hp + c); log(g, `Te curás ${c}.`); g.sfx('power'); }
  else if (a === 'defender') { defiende = true; h.mp = Math.min(h.mmp, h.mp + 3); log(g, 'Te cubrís con el escudo (+3 maná).'); g.sfx('click'); }
  else if (a === 'pocion' && h.pociones) { h.pociones--; h.hp = Math.min(h.max, h.hp + 40); log(g, 'Tomás una poción (+40).'); g.sfx('power'); }
  else if (a === 'eter' && h.eter) { h.eter--; h.mp = Math.min(h.mmp, h.mp + 20); log(g, 'Tomás éter (+20 maná).'); g.sfx('power'); }
  else return;
  if (m.hp <= 0) {
    h.xp += m.xp; h.oro += m.oro; g.add(m.xp); g.vencidos++;
    log(g, `Derrotaste a ${m.n}: +${m.xp} exp, +${m.oro} oro.`); g.sfx('coin');
    while (h.xp >= h.next) { h.xp -= h.next; h.lvl++; h.next = Math.round(h.next * 1.5); h.max += 12; h.mmp += 5; h.atk += 2; h.def += 1; h.hp = h.max; h.mp = h.mmp; log(g, `¡Subiste a nivel ${h.lvl}!`); g.sfx('win'); }
    if (m.jefe && g.ola >= 15) return g.win(`Derrotaste al Dragón Rojo con nivel ${h.lvl}`);
    g.ola++;
    if ((g.ola - 1) % 3 === 0) g.fase = 'tienda'; else { g.m = monstruo(g); log(g, `Oleada ${g.ola}: ¡aparece ${g.m.n}!`); }
    return;
  }
  g.espera = 0.45; g.defiende = defiende;
}
function turnoEnemigo(g) {
  const h = g.h, m = g.m, dano = (atk, def) => Math.max(1, Math.round(atk * g.rnd(0.85, 1.15) - def * 0.6));
  const fuerte = m.carga, d = Math.round(dano(m.atk * (fuerte ? 2 : 1), h.def) * (g.defiende ? 0.5 : 1));
  h.hp -= d; log(g, `${m.n} ${fuerte ? 'descarga su golpe fuerte y ' : ''}te hace ${d}.`); g.sfx('bad'); g.shake(fuerte ? 10 : 4); g.float('-' + d, 180, 200, 'R');
  m.carga = Math.random() < (m.jefe ? 0.35 : 0.12); // intención para el próximo turno
  if (m.carga) log(g, `¡${m.n} está cargando un golpe fuerte!`);
  if (h.hp <= 0) g.over(`Caíste en la oleada ${g.ola} (nivel ${h.lvl})`);
}

const ACC = [['atacar', 'Atacar'], ['fuego', 'Fuego 8 MP'], ['curar', 'Curar 6 MP'], ['defender', 'Defender'], ['pocion', 'Poción'], ['eter', 'Éter']];
Kit.game({
  w: W, h: H, px: 5, bg: '0', medallas: [100, 300, 600],
  controls: 'Elegí acciones con botones o teclas 1-6 · si el enemigo carga un golpe fuerte, defendé · cada 3 oleadas, tienda · jefes en 5, 10 y 15',
  init(g) {
    g.h = { hp: 60, max: 60, mp: 20, mmp: 20, atk: 9, def: 3, lvl: 1, xp: 0, next: 20, oro: 20, pociones: 2, eter: 0, arma: 0, arm: 0 };
    g.ola = 1; g.vencidos = 0; g.fase = 'pelea'; g.log = []; g.espera = 0; g.heroeAtaca = 0; g.bola = 0; g.m = monstruo(g); log(g, `¡Aparece ${g.m.n}!`);
  },
  update(g, dt) {
    g.heroeAtaca = Math.max(0, g.heroeAtaca - dt); g.bola = Math.max(0, g.bola - dt); if (g.m) g.m.golpe = Math.max(0, g.m.golpe - dt);
    if (g.espera > 0) { if ((g.espera -= dt) <= 0) turnoEnemigo(g); return; }
    if (g.fase === 'pelea') ACC.forEach(([a], i) => { if (g.hit(String(i + 1))) turno(g, a); });
    if (g.pide != null) { const p = g.pide; g.pide = null; g.fase === 'tienda' ? tienda(g, p) : turno(g, p); }
    g.hud(`Oleada ${g.ola} · Vencidos ${g.vencidos}`);
  },
  draw(g) {
    const h = g.h, m = g.m, barra = (x, y, w, v, max, c) => { g.rect(x, y, w, 10, '0'); g.rect(x + 1, y + 1, (w - 2) * Math.max(0, v / max), 8, c); };
    g.sky('b', 'C'); g.mosaico('pasto', 0, 250, W, 60, { s: 5 }); g.rect(0, 310, W, H - 310, '1');
    if (g.fase === 'tienda') {
      g.txt('Tienda del pueblo', W / 2, 40, { s: 4, c: 'Y' });
      g.txt(`Oro ${h.oro} · Vida ${h.hp}/${h.max} · Maná ${h.mp}/${h.mmp}`, W / 2, 80, { s: 2 });
      g.spr('heroe', 100, 250, { s: 5, oy: 1 });
      ITEMS(h).forEach(([n, c], i) => { if (g.boton(`${n} - ${c} oro`, 200, 110 + i * 46, 440, 40, { s: 2, desactivado: h.oro < c })) g.pide = i; });
      if (g.boton('Posada: vida y maná llenos - 15 oro', 200, 300, 440, 40, { s: 2, desactivado: h.oro < 15 })) g.pide = 'posada';
      if (g.boton(`Seguir a la oleada ${g.ola}`, 200, 360, 440, 48, { s: 3, c: 'g' })) g.pide = 'seguir';
      return;
    }
    // héroe y monstruo
    g.spr('heroe', 180 + (g.heroeAtaca > 0 ? 40 : 0), 270, { s: 5, oy: 1, f: g.heroeAtaca > 0 ? 1 : 0 });
    const ms = m.spr === 'dragon' ? 6 : m.jefe ? 8 : 6, mx = 470 + (m.golpe > 0 ? Math.sin(g.t * 60) * 6 : 0);
    g.spr(m.spr, mx, 270 + Math.sin(g.t * 3) * 3, { s: ms, oy: 1, t: m.n === 'Rey Slime' ? 'L' : null, a: m.golpe > 0 ? 0.6 : 1 });
    if (m.jefe) g.spr('corona', mx, 270 - (m.spr === 'dragon' ? 20 : 16) * ms, { s: 4 });
    if (g.bola > 0) g.spr('fuego', 200 + (1 - g.bola / 0.4) * 270, 200, { s: 4, f: Math.floor(g.t * 12) % 2 });
    if (m.carga) g.txt('¡Carga un golpe fuerte!', mx, 60, { s: 2, c: 'R' });
    // estado
    g.txt(`Héroe · nivel ${h.lvl}`, 20, 20, { al: 'l', s: 2 });
    barra(20, 34, 200, h.hp, h.max, 'G'); barra(20, 48, 200, h.mp, h.mmp, 'B'); barra(20, 62, 200, h.xp, h.next, 'Y');
    g.txt(`${h.hp}/${h.max} vida · ${h.mp}/${h.mmp} maná · ataque ${h.atk} · defensa ${h.def} · oro ${h.oro}`, 20, 84, { al: 'l', s: 1 });
    g.txt(`${m.n}${m.jefe ? ' (jefe)' : ''}`, W - 20, 20, { al: 'r', s: 2, c: m.jefe ? 'Y' : '5' });
    barra(W - 220, 34, 200, m.hp, m.max, 'R');
    // acciones y registro
    const dis = { fuego: h.mp < 8, curar: h.mp < 6, pocion: !h.pociones, eter: !h.eter };
    ACC.forEach(([a, n], i) => {
      const lbl = a === 'pocion' ? `Poción ×${h.pociones}` : a === 'eter' ? `Éter ×${h.eter}` : n;
      if (g.boton(`${i + 1} ${lbl}`, 20 + (i % 3) * 214, 322 + Math.floor(i / 3) * 46, 206, 40, { s: 2, c: a === 'defender' && m.carga ? 'b' : null, desactivado: dis[a] || g.espera > 0 || !g.playing })) g.pide = a;
    });
    g.log.forEach((l, i) => g.txt(l, 24, 428 + i * 15, { al: 'l', s: 1, c: i ? '3' : '5' }));
  },
});
