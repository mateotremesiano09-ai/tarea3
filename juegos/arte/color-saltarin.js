// Color Saltarín (px 4): el anillo es una figura geométrica exacta, así que se arma por código píxel a píxel
// (cuatro cuartos de color con contorno). La bola y el cambiador son dibujos a mano.
const R = 22, GROSOR = 4, N = R * 2 + 2;
const COL = ['R', 'c', 'Y', 'P'];
const anillo = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => {
  const dx = x - N / 2 + 0.5, dy = y - N / 2 + 0.5, d = Math.hypot(dx, dy);
  if (d > R + 0.5 || d < R - GROSOR - 0.5) return '.';
  if (d > R - 0.5 || d < R - GROSOR + 0.5) return '0';
  const a = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2);
  return COL[Math.floor(a / (Math.PI / 2))];
}).join('')).join('\n');
module.exports = {
  sprites: {
    anillo,
    bola: `
      .0000.
      055550
      054550
      055550
      055550
      .0000.`,
    cambio: `
      ..0000..
      .0RRcc0.
      0RRRccc0
      0RRRccc0
      0PPPYYY0
      0PPPYYY0
      .0PPYY0.
      ..0000..`,
    barra: `
      0000000000
      0555555550
      0544444440
      0544444440
      0000000000`,
  },
};
