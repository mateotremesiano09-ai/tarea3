// Ahorcado (DOM + SVG): categorías como pista, teclado en pantalla y físico, racha de palabras.
const PARTES = [
  '<circle cx="140" cy="62" r="16"/>', '<line x1="140" y1="78" x2="140" y2="130"/>', '<line x1="140" y1="92" x2="118" y2="112"/>',
  '<line x1="140" y1="92" x2="162" y2="112"/>', '<line x1="140" y1="130" x2="122" y2="160"/>', '<line x1="140" y1="130" x2="158" y2="160"/>',
];
const css = document.createElement('style');
css.textContent = `.ah-p{font:800 34px ui-monospace,monospace;letter-spacing:10px;text-align:center;margin:10px 0}
.ah-k{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:520px;margin:0 auto}
.ah-k button{width:40px;height:44px}.ah-k .si{background:#1f4a35}.ah-k .no{background:#4a1f25}
.ah svg{display:block;margin:0 auto;stroke:#e6ebff;stroke-width:4;fill:none;stroke-linecap:round}`;
document.head.appendChild(css);
const LETRAS = 'abcdefghijklmnñopqrstuvwxyz'.split('');

function nueva(g) {
  g.cat = g.pick(Object.keys(PALABRAS)); g.pal = g.pick(PALABRAS[g.cat]); g.usadas = new Set(); g.err = 0;
  render(g);
}
function render(g, msg) {
  const oculta = [...g.pal].map(c => (g.usadas.has(c) ? c : '_')).join('');
  g.el.innerHTML = `<div class="ah"><svg width="220" height="190" viewBox="0 0 220 190">
    <line x1="20" y1="180" x2="120" y2="180"/><line x1="60" y1="180" x2="60" y2="20"/><line x1="60" y1="20" x2="140" y2="20"/><line x1="140" y1="20" x2="140" y2="46"/>
    ${PARTES.slice(0, g.err).join('')}</svg></div>
    <p class="ui-msg">Categoría: <b>${g.cat}</b> · Errores ${g.err}/6</p>
    <div class="ah-p">${oculta.toUpperCase()}</div><p class="ui-msg">${msg || ''}</p>
    <div class="ah-k">${LETRAS.map(l => `<button class="ui-btn ${g.usadas.has(l) ? (g.pal.includes(l) ? 'si' : 'no') : ''}" data-l="${l}" ${g.usadas.has(l) ? 'disabled' : ''}>${l.toUpperCase()}</button>`).join('')}</div>`;
  g.el.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => probar(g, b.dataset.l)));
}
function probar(g, l) {
  if (!g.playing || g.usadas.has(l) || g.pausa) return;
  g.usadas.add(l);
  if (g.pal.includes(l)) g.sfx('coin'); else { g.err++; g.sfx('bad'); }
  if ([...g.pal].every(c => g.usadas.has(c))) {
    g.add(10 + (6 - g.err) * 5); g.racha++; g.sfx('win'); render(g, `¡Bien! Era "${g.pal}"`);
    g.pausa = true; return setTimeout(() => { g.pausa = false; if (g.playing) nueva(g); }, 1300);
  }
  if (g.err >= 6) { render(g, `Era "${g.pal}"`); return g.over(`Adivinaste ${g.racha} palabras seguidas`); }
  render(g);
}

Kit.game({
  dom: true, w: 600,
  controls: 'Escribí letras con el teclado o tocá los botones. Seguís mientras adivines.',
  init(g) { g.racha = 0; g.pausa = false; nueva(g); },
  update(g) { for (const k of g.pressed) if (LETRAS.includes(k)) probar(g, k); g.hud(`Racha ${g.racha}`); },
});
