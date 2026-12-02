// Salto al cielo (a la mitad; el kit reescala x2): ranita saltarina 17x18, plataformas de 32x7 (normal, móvil,
// frágil, con resorte) y el resorte.
const plat = (o, m, c) => `
  .000000000000000000000000000000.
  0${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}0
  0${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}${m}0
  0${m}${m}${o}${m}${m}${m}${m}${m}${m}${o}${m}${m}${m}${m}${m}${m}${m}${o}${m}${m}${m}${m}${m}${m}${m}${o}${m}${m}${m}${m}0
  0${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}${o}0
  .000000000000000000000000000000.
  ................................`;
module.exports = {
  sprites: {
    'sc-p': `
      ...0000...0000...
      ..0G55G0.0G55G0..
      ..0G50G000G50G0..
      .0GGGGGGGGGGGGG0.
      0GGGGGGGGGGGGGGG0
      0GGGGGGGGGGGGGGG0
      0GG0GGGGGGGGG0GG0
      0GGG000000000GGG0
      0GGGGGGMMGGGGGGG0
      0LGGGGGGGGGGGGGL0
      .0LLLLLLLLLLLLL0.
      ..0GGG0LLL0GGG0..
      .0GG00.000.00GG0.
      .000.......0.000.
      .................
      .................
      .................
      .................`,
    'sc-n': plat('n', 'N', 'k'),
    'sc-m': plat('b', 'B', 'C'),
    'sc-f': plat('o', 'K', 'k'),
    'sc-r': plat('n', 'N', 'k'),
    'sc-res': `
      ..0000000..
      ..0w444w0..
      ..0w000w0..
      ..0w444w0..
      ..0w000w0..
      00000000000
      03333333330`,
  },
};
