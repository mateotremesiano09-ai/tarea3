// Tráfico (a la mitad; el kit reescala x2): auto visto desde arriba de 20x35 en cinco colores, la ruta (generada:
// pasto, banquinas, carriles y árboles) y el bidón de nafta.
const auto = (o, m, c) => `
  ...00000000000000...
  ..0${c}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${c}0..
  .0${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}0.
  .0${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}0.
  000${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}000
  000${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}000
  000${m}000000000000${m}000
  000${m}0CCCCCCCCCC0${m}000
  .0${m}${m}0CbbbbbbbbC0${m}${m}0.
  .0${m}${m}0bbbbbbbbbb0${m}${m}0.
  .0${m}${m}${m}0000000000${m}${m}${m}0.
  .0${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}0.
  .0${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${m}${m}${m}0000000000${m}${m}${m}0.
  .0${m}${m}0bbbbbbbbbb0${m}${m}0.
  000${m}0CbbbbbbbbC0${m}000
  000${m}000000000000${m}000
  000${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}000
  000${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}000
  .0${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}0.
  .0${o}${o}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${o}${o}0.
  .0RR${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}RR0.
  .0RR${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}RR0.
  ..0000000000000000..
  ...00000000000000...
  ....................`;
// ruta de 210x40 (el juego la pide de 420x80): pasto, banquina blanca, asfalto, líneas y dos arbolitos
const ruta = (() => {
  const f = [];
  for (let y = 0; y < 40; y++) {
    let r = '';
    for (let x = 0; x < 210; x++) {
      let c = (x * 7 + y * 13) % 23 === 0 ? 'g' : 'G';
      if (x >= 25 && x < 185) c = (x * 5 + y * 11) % 29 === 0 ? '3' : '2';
      if (x === 25 || x === 26 || x === 183 || x === 184) c = '5';
      if ((x === 103 || x === 106) ) c = 'Y';
      if ((x === 64 || x === 144) && y < 20) c = '5';
      const a1 = Math.hypot(x - 10, y - 10), a2 = Math.hypot(x - 200, y - 30);
      if (a1 < 6 || a2 < 6) c = a1 < 2 || a2 < 2 ? 'L' : 'g';
      r += c;
    }
    f.push(r);
  }
  return f.join('\n');
})();
module.exports = {
  sprites: {
    'tr-yo': auto('r', 'R', 'M'),
    'tr-a': auto('b', 'B', 'C'),
    'tr-b': auto('O', 'Y', '5'),
    'tr-c': auto('3', '5', '5'),
    'tr-d': auto('p', 'P', 'm'),
    'tr-ruta': ruta,
    'tr-bidon': `
      ....0000....
      ....0220....
      .0000220000.
      0RRRRRRRRRR0
      0RMMRRRRRRR0
      0RMRRRRRRRR0
      0RR555555RR0
      0RR5RRRR5RR0
      0RR555555RR0
      0RRRRRRRRRR0
      0RRRRRRRRRR0
      0rRRRRRRRRr0
      0rrrrrrrrrr0
      .0000000000.
      ............`,
  },
};
