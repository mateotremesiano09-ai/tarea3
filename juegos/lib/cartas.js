// Cartas compartidas para Blackjack y Mayor o Menor (HTML + CSS, sin imágenes).
const Cartas = (() => {
  const PALOS = ['♠', '♥', '♦', '♣'], VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const css = document.createElement('style');
  css.textContent = `
  .carta{display:inline-flex;flex-direction:column;justify-content:space-between;width:74px;height:104px;border-radius:9px;background:#fbfbf7;color:#222;padding:6px 8px;margin:4px;box-shadow:0 4px 12px #0007;font:700 18px system-ui;animation:cartaIn .25s ease;vertical-align:top}
  .carta.roja{color:#d62839}.carta b{font-size:34px;text-align:center;line-height:1}
  .carta span:last-child{transform:rotate(180deg)}
  .carta.dorso{background:repeating-linear-gradient(45deg,#2b3a8a 0 6px,#3b4db0 6px 12px);border:4px solid #fbfbf7}
  .carta.dorso *{visibility:hidden}
  @keyframes cartaIn{from{transform:translateY(-20px) rotate(-6deg);opacity:0}}`;
  document.head.appendChild(css);
  function mazo(n = 1) {
    const m = [];
    for (let k = 0; k < n; k++) for (let p = 0; p < 4; p++) for (let v = 0; v < 13; v++) m.push({ p, v });
    return Kit.U.shuffle(m);
  }
  const html = (c, oculta) => {
    const roja = c.p === 1 || c.p === 2, t = VAL[c.v] + PALOS[c.p] + '︎';
    return `<div class="carta ${roja ? 'roja' : ''} ${oculta ? 'dorso' : ''}"><span>${t}</span><b>${PALOS[c.p]}︎</b><span>${t}</span></div>`;
  };
  return { mazo, html, VAL };
})();
