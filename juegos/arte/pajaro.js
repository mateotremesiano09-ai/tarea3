// Pájaro Saltarín (px 3): pájaro 12x10 con 3 cuadros de aleteo, tubos de piedra, ciudad y nubes.
const cuerpo = ala => `
  ....00000...
  ...0RRRR550.
  ..0RRRRR5050
  ${ala[0]}
  ${ala[1]}
  ${ala[2]}
  0RRRRRRRrOO0
  .0RRRRRRr00.
  ..0rrrrrr0..
  ...000000...`;
module.exports = {
  sprites: {
    pajaro: [
      cuerpo(['.0MM0RRR5550', '0MMRRRRRR000', '0RRRRRRRROOO']),
      cuerpo(['.0RRRRRR5550', '0MMMRRRRR000', '0MMMRRRRROOO']),
      cuerpo(['.0RRRRRR5550', '0RRRRRRRR000', '0MMMMRRRROOO']),
    ],
    tubo: `
      0233344444333220
      0233344444333220
      0233344444333220
      0233344444333220`,
    tapa: `
      000000000000000000
      023334444443333220
      023334444443333220
      023334444443333220
      022222222222222220
      000000000000000000`,
    piso: `
      LLLLGGGGLLLLGGGG
      GGGGGGGGGGGGGGGG
      gggggggggggggggg
      NNNNNNNNNNNNNNNN
      NNnNNNNNNNNnNNNN
      NNNNNNNNNNNNNNNN
      NNNNNnNNNNNNNNNN
      NNNNNNNNNNNNNNNN`,
    ciudad: `
      ................................
      ................................
      .....222........................
      .....222..........2222..........
      .....2Y2..........2Y22..........
      .....222.....222..2222....222...
      ..2222Y2.....2Y2..22Y2....2Y2...
      ..22222222...222..2222..22222...
      ..2Y22222222.2Y2222222..2Y222222
      ..222222Y222.2222222Y2222222Y222
      2222Y22222222222Y222222222222222
      22222222222Y22222222222Y22222222`,
    nube: `
      .......5555.........
      .....55555555..55...
      ..5555555555555555..
      .555555555555555555.
      55555555555555555555
      .4444444444444444444`,
  },
};
