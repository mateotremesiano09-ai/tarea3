// Mascota Virtual (DOM + SVG): necesidades que bajan en tiempo real (también con el juego cerrado, más lento),
// etapas de crecimiento, monedas que se ganan jugando y salud que cae si la descuidás.
const NACE = 20; // segundos que tarda el huevo (antes 2 minutos: arranque demasiado lento)
const ETAPAS = [[0, 'Huevo'], [NACE / 60, 'Bebé'], [10, 'Joven'], [30, 'Adulto'], [90, 'Anciano sabio']]; // minutos de vida
const css = document.createElement('style');
css.textContent = `.ms{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:600px){.ms{grid-template-columns:1fr}}
.ms-b{display:grid;grid-template-columns:90px 1fr 36px;gap:6px;align-items:center;margin:6px 0;font-size:14px}
.ms-b div{height:12px;background:#26304d;border-radius:6px;overflow:hidden}.ms-b span{display:block;height:100%}
.ms-pet{background:radial-gradient(#22305a,#121830);border-radius:16px;height:260px;display:flex;align-items:center;justify-content:center;position:relative}
.ms-a{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}`;
document.head.appendChild(css);

function petSVG(g) {
  const s = g.s, etapa = ETAPAS.filter(e => s.edad / 60 >= e[0]).pop()[1];
  if (etapa === 'Huevo') return `<svg width="140" height="170" viewBox="0 0 140 170" style="transform-origin:50% 90%;animation:msh 1.2s ease-in-out infinite"><style>@keyframes msh{25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}</style><ellipse cx="70" cy="95" rx="52" ry="68" fill="#f4ecd8"/><path d="M30 90l15-10 15 10 15-10 15 10 15-10 15 10" stroke="#c9b48a" stroke-width="4" fill="none"/></svg>`;
  const tam = { 'Bebé': 0.7, 'Joven': 0.85, 'Adulto': 1, 'Anciano sabio': 1 }[etapa];
  const feliz = s.felicidad > 60 && s.hambre > 40, triste = s.felicidad < 30 || s.salud < 50;
  const color = s.salud < 40 ? '#9bbf7a' : '#7dd3fc';
  const boca = feliz ? 'M55 105 Q70 122 85 105' : triste ? 'M55 115 Q70 100 85 115' : 'M58 110 L82 110';
  const ojos = s.durmiendo ? '<path d="M45 85h16M79 85h16" stroke="#123" stroke-width="4"/>' : `<circle cx="53" cy="85" r="7" fill="#123"/><circle cx="87" cy="85" r="7" fill="#123"/><circle cx="55" cy="82" r="2.5" fill="#fff"/><circle cx="89" cy="82" r="2.5" fill="#fff"/>`;
  const sucio = s.higiene < 35 ? '<circle cx="40" cy="120" r="6" fill="#7a5a3a" opacity=".7"/><circle cx="100" cy="70" r="5" fill="#7a5a3a" opacity=".7"/><circle cx="95" cy="125" r="4" fill="#7a5a3a" opacity=".7"/>' : '';
  const barba = etapa === 'Anciano sabio' ? '<path d="M50 118 Q70 160 90 118" fill="#eee"/>' : '';
  return `<svg width="${170 * tam}" height="${170 * tam}" viewBox="0 0 140 150" style="animation:${s.durmiendo ? 'none' : 'msb 1.6s ease-in-out infinite'}">
    <style>@keyframes msb{50%{transform:translateY(-6px)}}</style>
    <ellipse cx="70" cy="142" rx="40" ry="6" fill="#0005"/>
    <path d="M20 95 Q20 30 70 30 Q120 30 120 95 Q120 140 70 140 Q20 140 20 95Z" fill="${color}"/>
    <path d="M40 40 L30 12 L58 32Z M100 40 L110 12 L82 32Z" fill="${color}"/>
    ${ojos}<path d="${boca}" stroke="#123" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="102" r="7" fill="#ff9aa9" opacity=".6"/><circle cx="100" cy="102" r="7" fill="#ff9aa9" opacity=".6"/>${sucio}${barba}
    ${s.durmiendo ? '<text x="105" y="35" fill="#fff" font-size="20" font-weight="800">z z</text>' : ''}</svg>`;
}
function barra(n, v, c) { return `<div class="ms-b"><b>${n}</b><div><span style="width:${v}%;background:${v < 25 ? '#ff5d5d' : c}"></span></div><span>${Math.round(v)}</span></div>`; }
function render(g) {
  const s = g.s, etapa = ETAPAS.filter(e => s.edad / 60 >= e[0]).pop()[1];
  g.el.innerHTML = `<div class="ms"><div><div class="ms-pet">${petSVG(g)}</div>
    <p class="ui-msg"><b>${s.nombre}</b> · ${etapa} · ${Math.floor(s.edad / 60)} min de vida · ${s.monedas} monedas</p></div>
    <div>${barra('Hambre', s.hambre, '#ffb020')}${barra('Felicidad', s.felicidad, '#ff6bd6')}${barra('Energía', s.energia, '#5b8cff')}${barra('Higiene', s.higiene, '#4ad991')}${barra('Salud', s.salud, '#e6ebff')}
    <div class="ms-a">
      <button class="ui-btn" data-a="comer" ${s.monedas < 5 || s.durmiendo ? 'disabled' : ''}>Comida (5 monedas)</button>
      <button class="ui-btn" data-a="snack" ${s.monedas < 2 || s.durmiendo ? 'disabled' : ''}>Golosina (2)</button>
      <button class="ui-btn" data-a="jugar" ${s.durmiendo || s.energia < 10 ? 'disabled' : ''}>Jugar (+3 monedas)</button>
      <button class="ui-btn" data-a="bañar" ${s.durmiendo ? 'disabled' : ''}>Bañar</button>
      <button class="ui-btn" data-a="dormir">${s.durmiendo ? 'Despertar' : 'Dormir'}</button>
      <button class="ui-btn" data-a="remedio" ${s.monedas < 15 || s.salud > 80 ? 'disabled' : ''}>Remedio (15)</button>
    </div><p class="ui-msg">${g.msg || ''}</p></div></div>`;
  g.el.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => accion(g, b.dataset.a)));
}
function accion(g, a) {
  const s = g.s, c = (k, v) => (s[k] = Math.max(0, Math.min(100, s[k] + v)));
  if (s.edad < NACE) { g.msg = 'Todavía es un huevo: esperá a que nazca.'; return render(g); }
  if (a === 'comer') { s.monedas -= 5; c('hambre', 35); c('salud', 3); g.msg = '¡Ñam!'; }
  if (a === 'snack') { s.monedas -= 2; c('hambre', 10); c('felicidad', 10); c('salud', -2); g.msg = 'Le encantó, pero no abuses.'; }
  if (a === 'jugar') { c('felicidad', 20); c('energia', -12); c('hambre', -6); c('higiene', -5); s.monedas += 3; g.msg = '¡Qué divertido! +3 monedas'; }
  if (a === 'bañar') { c('higiene', 50); c('felicidad', -5); g.msg = 'Limpito.'; }
  if (a === 'dormir') { s.durmiendo = !s.durmiendo; g.msg = s.durmiendo ? 'Buenas noches...' : '¡Buen día!'; }
  if (a === 'remedio') { s.monedas -= 15; c('salud', 40); g.msg = 'Se siente mejor.'; }
  g.sfx('click'); g.save('mascota', s); render(g);
}
function pasar(g, seg) { // simula el paso del tiempo
  const s = g.s, c = (k, v) => (s[k] = Math.max(0, Math.min(100, s[k] + v)));
  s.edad += seg;
  if (s.edad < NACE) return;
  c('hambre', -seg * 0.12); c('higiene', -seg * 0.07);
  c('felicidad', -seg * (s.durmiendo ? 0.02 : 0.09));
  c('energia', s.durmiendo ? seg * 0.4 : -seg * 0.05);
  if (s.durmiendo && s.energia >= 100) s.durmiendo = false;
  const mal = ['hambre', 'felicidad', 'higiene', 'energia'].filter(k => s[k] < 15).length;
  c('salud', mal ? -seg * 0.12 * mal : seg * 0.03);
}

Kit.game({
  dom: true, w: 760, scoreLabel: 'Minutos de vida',
  controls: 'Cuidá sus necesidades. Jugar da monedas para comprar comida. Se guarda solo y sigue viviendo (más despacio) aunque cierres el juego.',
  init(g) {
    g.s = g.load('mascota', null);
    if (!g.s || g.s.salud <= 0) g.s = { nombre: g.pick(['Pipo', 'Luna', 'Toto', 'Kiwi', 'Nube']), edad: 0, hambre: 80, felicidad: 80, energia: 80, higiene: 80, salud: 100, monedas: 20, durmiendo: false, t: Date.now() };
    const fuera = Math.min(6 * 3600, (Date.now() - (g.s.t || Date.now())) / 1000);
    if (fuera > 60) { pasar(g, fuera * 0.25); g.msg = `Estuviste ${Math.round(fuera / 60)} min afuera.`; }
    g.acc = 0; render(g);
  },
  update(g, dt) {
    pasar(g, dt); g.acc += dt;
    if (g.acc > 3 && !g.mouse.down) { g.acc = 0; // se redibuja cada 3 s (las acciones redibujan al instante)
      g.s.t = Date.now(); g.save('mascota', g.s); render(g); }
    g.score = Math.floor(g.s.edad / 60);
    if (g.s.salud <= 0) { g.save('mascota', null); return g.over(`${g.s.nombre} se enfermó demasiado y se fue al hospital de mascotas. Vivió ${Math.floor(g.s.edad / 60)} minutos.`); }
    g.hud(g.s.edad < NACE ? `Nace en ${Math.ceil(NACE - g.s.edad)} s` : '');
  },
});
