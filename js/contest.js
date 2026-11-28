'use strict';
/* =========================================================
   Concurso de pizzas del barrio (modo libre: domingos desde el día 7).
   Presentás una pizza del menú antes de abrir; la prueban tres jurados
   (cada uno es un tipo de cliente) y competís contra Don Pepino y La Esquina.
   ========================================================= */

const CONTEST_THEMES = [
  { id: 'familias', n: 'La favorita de las familias', judges: ['familia', 'jubilado', 'familia'], tip: 'Juzgan familias y jubilados: fijate en la tira de gustos.' },
  { id: 'hinchada', n: 'La pizza de la hinchada', judges: ['hincha', 'estudiante', 'hincha'], tip: 'Juzgan hinchas y estudiantes: les gusta lo contundente.' },
  { id: 'gourmet', n: 'Pizza gourmet', judges: ['oficinista', 'turista', 'turista'], bonus: { roquefort: 1.2, rucula: 1, palmitos: 1 }, tip: 'Suman puntos el roquefort, la rúcula y los palmitos.' },
  { id: 'original', n: 'La más original', judges: ['turista', 'estudiante', 'oficinista'], original: true, tip: 'Premian recetas propias con 2 o 3 ingredientes.' },
  { id: 'temporada', n: 'Sabor de la temporada', judges: ['familia', 'oficinista', 'jubilado'], seasonal: true, tip: 'Suma mucho el ingrediente de la estación.' },
];
const CONTEST_PRIZE = [300, 100, 0];
const JUDGES = {
  familia: ['Mamá Graciela', 'Papá Walter'], jubilado: ['Don Rubén', 'Doña Elsa'], hincha: ['Pato, de la tribuna', 'Gringo, el de la bandera'],
  estudiante: ['Fede', 'Sofi'], oficinista: ['La contadora Inés', 'El gerente Raúl'], turista: ['Chef Marcel', 'Anna, la bloguera'],
};
const contestTheme = () => (S && S.contest ? CONTEST_THEMES.find(t => t.id === S.contest.theme) : null);
// ¿Hay concurso hoy? (se llama al empezar cada día). En el desafío, el último día con el tema del plan.
function contestToday() {
  if (S.mode === 'challenge' && S.challenge) return S.day === CHAL_DAYS ? { theme: S.challenge.theme, result: null } : null;
  return S.mode === 'free' && S.day >= 7 && S.day % 7 === 0 ? { theme: pick(CONTEST_THEMES).id, result: null } : null;
}
function judgeNames(theme) {
  const used = {};
  return theme.judges.map(t => { used[t] = (used[t] || 0) + 1; return JUDGES[t][(used[t] - 1) % JUDGES[t].length]; });
}
// Puntaje de un jurado (1 a 10): cuánto le gusta a su tipo de cliente + lo que premia el tema + horno a leña y local lindo
function contestJudge(rec, theme, type) {
  const tops = recTops(rec);
  let s = 5.2 + appeal(rec, type) * 1.6 + (S.wood ? 0.6 : 0) + S.decor * 0.15 + rnd(-0.7, 0.7);
  if (theme.bonus) s += tops.reduce((a, k) => a + (theme.bonus[k] || 0), 0);
  if (theme.original) s += (rec.classic ? -0.8 : 0.8) + Math.min(tops.length, 3) * 0.35 - (tops.length ? 0 : 1);
  if (theme.seasonal) { const se = curSeason(); s += se && rec.ing[se.ing] ? 1.8 : -0.6; }
  return clamp(Math.round(s * 10) / 10, 1, 10);
}
const avg1 = v => Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10;
function presentContest(id) {
  const theme = contestTheme(), rec = S.menu.find(m => m.id === id);
  if (!theme || !rec || S.contest.result || phase !== 'morning') return;
  if (!hasStock(id)) { toast(tr('No tenés insumos para hacer esa pizza.')); SFX.bad(); return; }
  consume(id);
  const names = judgeNames(theme), scores = theme.judges.map(t => contestJudge(rec, theme, t)), you = avg1(scores);
  const pepino = clamp(Math.round((6.2 + ((S.rival ? S.rival.rep : 3) - 3) * 1.1 + rnd(-0.8, 0.8)) * 10) / 10, 1, 9.8);
  const esquina = clamp(Math.round(rnd(5.4, 7.8) * 10) / 10, 1, 9.8);
  const place = [pepino, esquina].filter(x => x > you).length;   // 0 = primer puesto (en un empate ganás vos)
  const prize = CONTEST_PRIZE[place] || 0;
  S.cash += prize;
  if (place === 0) { S.contestWins++; bumpRep(0.2); if (S.rival) S.rival.rep = clamp(S.rival.rep - 0.1, 0, 5); SFX.fanfare(); confettiT0 = performance.now(); }
  else if (place === 1) { bumpRep(0.05); SFX.coin(); } else SFX.bad();
  S.contest.result = { place, you, pepino, esquina, pz: recName(rec).slice(0, 30), prize };
  checkAch();
  save();
  const rank = [{ n: tr('Vos ({pz})', { pz: esc(recName(rec)) }), v: you, me: true }, { n: 'Don Pepino', v: pepino }, { n: tr('Pizzería La Esquina'), v: esquina }]
    .sort((a, b) => b.v - a.v || (a.me ? -1 : b.me ? 1 : 0));
  openModal({
    title: tr('Concurso: {t}', { t: tr(theme.n) }),
    html: `<p>${names.map((n, i) => `${esc(tr(n))}: <b class="gold">${scores[i].toFixed(1)}</b>`).join(' · ')}</p>
      <table class="rep">${rank.map((x, i) => `<tr><td>${i + 1}.° ${x.me ? `<b>${x.n}</b>` : x.n}</td><td class="${x.me ? 'gold' : ''}">${x.v.toFixed(1)}</td></tr>`).join('')}</table>
      <p class="${place === 0 ? 'good' : place === 1 ? '' : 'muted'}">${[tr('¡Ganaste el concurso! Premio de {p} y sube la reputación.', { p: fmt(prize) }), tr('Segundo puesto: premio de {p}.', { p: fmt(prize) }), tr('Esta vez no hubo premio. La próxima, otra receta.')][place]}</p>`,
    buttons: [{ label: place === 0 ? tr('¡Campeones!') : tr('Seguir') }],
  });
}
// Tarjeta de la pestaña Hoy (solo los días de concurso)
function contestCard() {
  const theme = contestTheme();
  if (!theme) return '';
  const r = S.contest.result;
  if (r) {
    return `<div class="card"><b>${tr('Concurso: {t}', { t: tr(theme.n) })}</b><br>
      ${tr('Presentaste {pz}: puesto {p} con {s} puntos.', { pz: esc(r.pz), p: r.place + 1, s: r.you.toFixed(1) })}${r.prize ? ` <span class="good">${tr('Premio: {p}', { p: fmt(r.prize) })}</span>` : ''}</div>`;
  }
  return `<div class="card"><b class="gold">${tr('Hoy hay concurso de pizzas: {t}', { t: tr(theme.n) })}</b><br>
    <span class="muted">${tr('Jurado: {j}. Premios: 1.° {a} · 2.° {b}. Presentás una pizza del menú antes de abrir (usa sus insumos).', { j: judgeNames(theme).map(n => tr(n)).join(', '), a: fmt(CONTEST_PRIZE[0]), b: fmt(CONTEST_PRIZE[1]) })}</span><br>
    <span class="muted">${tr(theme.tip)}${theme.seasonal && curSeason() ? ' ' + tr('Ahora: {i}.', { i: tr(ING[curSeason().ing].n) }) : ''}</span>
    ${S.menu.map(m => `<div class="row"><div class="grow"><b>${esc(recName(m))}</b><br>${faces(m)}</div>${btn('contest', m.id, tr('Presentar'), !hasStock(m.id), '', hasStock(m.id) ? '' : tr('No tenés insumos para hacer esa pizza.'))}</div>`).join('')}</div>`;
}
// Validación al cargar una partida guardada
function cleanContest(c) {
  if (!c || typeof c !== 'object' || !CONTEST_THEMES.some(t => t.id === c.theme)) return null;
  const x = c.result;
  const result = x && typeof x === 'object' ? {
    place: clamp(Math.floor(finite(x.place, 2)), 0, 2), you: finite(x.you, 0), pepino: finite(x.pepino, 0), esquina: finite(x.esquina, 0),
    pz: cleanName(x.pz) || 'Pizza', prize: Math.max(0, finite(x.prize, 0)),
  } : null;
  return { theme: c.theme, result };
}
