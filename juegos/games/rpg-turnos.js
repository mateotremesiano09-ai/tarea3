// Combate por Turnos (DOM): héroe con vida, maná, nivel y equipo; monstruos escalados por oleada,
// jefe cada 5, tienda cada 3. Defender reduce el daño a la mitad y recupera maná.
const MONS = [
  { n: 'Slime', hp: 18, atk: 4, def: 0, xp: 6, oro: 5, c: '#4ad991' }, { n: 'Murciélago', hp: 14, atk: 6, def: 1, xp: 7, oro: 6, c: '#9b5cff' },
  { n: 'Goblin', hp: 26, atk: 7, def: 2, xp: 10, oro: 10, c: '#7dd34a' }, { n: 'Lobo', hp: 30, atk: 9, def: 2, xp: 13, oro: 9, c: '#aab' },
  { n: 'Esqueleto', hp: 36, atk: 10, def: 4, xp: 16, oro: 14, c: '#eee' }, { n: 'Orco', hp: 50, atk: 12, def: 5, xp: 22, oro: 20, c: '#d95f5f' },
];
const JEFES = [{ n: 'Rey Slime', hp: 90, atk: 11, def: 3, xp: 60, oro: 60, c: '#2fbf71' }, { n: 'Caballero Oscuro', hp: 160, atk: 17, def: 8, xp: 120, oro: 120, c: '#556' }, { n: 'Dragón Rojo', hp: 260, atk: 24, def: 12, xp: 300, oro: 300, c: '#e03131' }];

function monstruo(g) {
  const jefe = g.ola % 5 === 0, esc = 1 + (g.ola - 1) * 0.12;
  const b = jefe ? JEFES[Math.min(2, g.ola / 5 - 1)] : g.pick(MONS.slice(0, Math.min(MONS.length, 2 + Math.floor(g.ola / 2))));
  return { ...b, hp: Math.round(b.hp * (jefe ? 1 : esc)), max: Math.round(b.hp * (jefe ? 1 : esc)), atk: Math.round(b.atk * (jefe ? 1 : esc)), jefe };
}
const log = (g, t) => { g.log.unshift(t); g.log.length = Math.min(g.log.length, 6); };
function render(g) {
  const h = g.h, m = g.m;
  const barra = (v, max, c) => `<div style="height:12px;background:#26304d;border-radius:6px;overflow:hidden"><div style="width:${Math.max(0, v / max * 100)}%;height:100%;background:${c};transition:width .3s"></div></div>`;
  if (g.fase === 'tienda') {
    const items = [['Poción (+40 vida)', 25, () => h.pociones++], ['Éter (+20 maná)', 30, () => h.eter++], [`Espada nivel ${h.arma + 1} (+3 ataque)`, 60 * (h.arma + 1), () => { h.arma++; h.atk += 3; }], [`Armadura nivel ${h.arm + 1} (+2 defensa)`, 50 * (h.arm + 1), () => { h.arm++; h.def += 2; }]];
    g.el.innerHTML = `<p class="ui-big">Tienda del pueblo</p><p class="ui-msg">Oro: <b>${h.oro}</b> · Vida ${h.hp}/${h.max} · Maná ${h.mp}/${h.mmp}</p>
      <div style="display:grid;gap:8px">${items.map(([n, c], i) => `<button class="ui-btn" data-i="${i}" ${h.oro < c ? 'disabled' : ''}>${n} — ${c} oro</button>`).join('')}
      <button class="ui-btn" data-d="1" ${h.oro < 15 ? 'disabled' : ''}>Descansar en la posada (vida y maná llenos) — 15 oro</button>
      <button class="ui-btn pri" data-s="1">Seguir a la oleada ${g.ola}</button></div>`;
    g.el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => { const [, c, f] = items[+b.dataset.i]; if (h.oro >= c) { h.oro -= c; f(); g.sfx('coin'); render(g); } }));
    g.el.querySelector('[data-d]').onclick = () => { h.oro -= 15; h.hp = h.max; h.mp = h.mmp; g.sfx('power'); render(g); };
    g.el.querySelector('[data-s]').onclick = () => { g.fase = 'pelea'; g.m = monstruo(g); log(g, `¡Aparece ${g.m.n}!`); render(g); };
    return;
  }
  g.el.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
    <div class="ui-card"><b>Héroe</b> · Nivel ${h.lvl}<br><small>Vida ${h.hp}/${h.max}</small>${barra(h.hp, h.max, '#4ad991')}<small>Maná ${h.mp}/${h.mmp}</small>${barra(h.mp, h.mmp, '#5b8cff')}<small>Exp. ${h.xp}/${h.next}</small>${barra(h.xp, h.next, '#ffd23d')}
      <small>Ataque ${h.atk} · Defensa ${h.def} · Oro ${h.oro}</small></div>
    <div class="ui-card" style="text-align:center"><b>${m.n}</b>${m.jefe ? ' (jefe)' : ''}<svg width="120" height="90" viewBox="0 0 120 90" style="display:block;margin:6px auto"><ellipse cx="60" cy="55" rx="${m.jefe ? 50 : 38}" ry="${m.jefe ? 34 : 28}" fill="${m.c}"/><circle cx="45" cy="48" r="6" fill="#111"/><circle cx="75" cy="48" r="6" fill="#111"/><path d="M45 66 L52 60 L60 66 L68 60 L75 66" stroke="#111" stroke-width="3" fill="none"/></svg>
      <small>Vida ${Math.max(0, m.hp)}/${m.max}</small>${barra(m.hp, m.max, '#ff5d5d')}</div></div>
    <div class="ui-row"><button class="ui-btn pri" data-a="atacar">Atacar (1)</button><button class="ui-btn" data-a="fuego" ${h.mp < 8 ? 'disabled' : ''}>Fuego 8 MP (2)</button><button class="ui-btn" data-a="curar" ${h.mp < 6 ? 'disabled' : ''}>Curar 6 MP (3)</button>
    <button class="ui-btn" data-a="defender">Defender (4)</button><button class="ui-btn" data-a="pocion" ${!h.pociones ? 'disabled' : ''}>Poción ×${h.pociones} (5)</button><button class="ui-btn" data-a="eter" ${!h.eter ? 'disabled' : ''}>Éter ×${h.eter} (6)</button></div>
    <div class="ui-log">${g.log.map((l, i) => `<div style="opacity:${1 - i * 0.14}">${l}</div>`).join('')}</div>`;
  g.el.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => turno(g, b.dataset.a)));
}
function turno(g, a) {
  if (!g.playing || g.fase !== 'pelea' || g.espera) return;
  const h = g.h, m = g.m;
  const dano = (atk, def) => Math.max(1, Math.round(atk * g.rnd(0.85, 1.15) - def * 0.6));
  let defiende = false;
  if (a === 'atacar') { const crit = Math.random() < 0.1, d = dano(h.atk, m.def) * (crit ? 2 : 1); m.hp -= d; log(g, `${crit ? '¡Crítico! ' : ''}Le hacés ${d} de daño a ${m.n}.`); g.sfx('hit'); }
  else if (a === 'fuego' && h.mp >= 8) { h.mp -= 8; const d = Math.round(h.atk * 1.8 + h.lvl * 2); m.hp -= d; log(g, `Lanzás fuego: ${d} de daño.`); g.sfx('boom'); }
  else if (a === 'curar' && h.mp >= 6) { h.mp -= 6; const c = 20 + h.lvl * 5; h.hp = Math.min(h.max, h.hp + c); log(g, `Te curás ${c}.`); g.sfx('power'); }
  else if (a === 'defender') { defiende = true; h.mp = Math.min(h.mmp, h.mp + 3); log(g, 'Te cubrís con el escudo (+3 maná).'); g.sfx('click'); }
  else if (a === 'pocion' && h.pociones) { h.pociones--; h.hp = Math.min(h.max, h.hp + 40); log(g, 'Tomás una poción (+40).'); g.sfx('power'); }
  else if (a === 'eter' && h.eter) { h.eter--; h.mp = Math.min(h.mmp, h.mp + 20); log(g, 'Tomás éter (+20 maná).'); g.sfx('power'); }
  else return;
  if (m.hp <= 0) {
    h.xp += m.xp; h.oro += m.oro; g.add(m.xp); g.vencidos++;
    log(g, `Derrotaste a ${m.n}: +${m.xp} exp, +${m.oro} oro.`); g.sfx('coin');
    while (h.xp >= h.next) { h.xp -= h.next; h.lvl++; h.next = Math.round(h.next * 1.5); h.max += 12; h.mmp += 5; h.atk += 2; h.def += 1; h.hp = h.max; h.mp = h.mmp; log(g, `¡Subiste a nivel ${h.lvl}!`); g.sfx('win'); }
    if (m.jefe && g.ola >= 15) { render(g); return g.win(`Derrotaste al Dragón Rojo con nivel ${h.lvl}`); }
    g.ola++;
    if ((g.ola - 1) % 3 === 0) g.fase = 'tienda'; else { g.m = monstruo(g); log(g, `Oleada ${g.ola}: ¡aparece ${g.m.n}!`); }
    return render(g);
  }
  render(g); g.espera = true;
  setTimeout(() => {
    g.espera = false; if (!g.playing) return;
    const fuerte = m.jefe && Math.random() < 0.25, d = Math.round(dano(m.atk * (fuerte ? 1.6 : 1), h.def) * (defiende ? 0.5 : 1));
    h.hp -= d; log(g, `${m.n} ${fuerte ? 'usa un ataque especial y ' : ''}te hace ${d}.`); g.sfx('bad'); g.shake(4);
    if (h.hp <= 0) { render(g); return g.over(`Caíste en la oleada ${g.ola} (nivel ${h.lvl})`); }
    render(g);
  }, 450);
}

Kit.game({
  dom: true, w: 680,
  controls: 'Elegí acciones con botones o teclas 1-6. Cada 3 oleadas pasás por la tienda. Jefes en 5, 10 y 15.',
  init(g) {
    g.h = { hp: 60, max: 60, mp: 20, mmp: 20, atk: 9, def: 3, lvl: 1, xp: 0, next: 20, oro: 20, pociones: 2, eter: 0, arma: 0, arm: 0 };
    g.ola = 1; g.vencidos = 0; g.fase = 'pelea'; g.log = []; g.espera = false; g.m = monstruo(g); log(g, `¡Aparece ${g.m.n}!`); render(g);
  },
  update(g) {
    ['atacar', 'fuego', 'curar', 'defender', 'pocion', 'eter'].forEach((a, i) => { if (g.hit(String(i + 1))) turno(g, a); });
    g.hud(`Oleada ${g.ola} · Vencidos ${g.vencidos}`);
  },
});
