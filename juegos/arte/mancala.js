// Mancala (px 4): tablero de madera, hoyo tallado de 20x20, depósito alto, y cuatro semillas de colores de 4x4.
module.exports = {
  sprites: {
    madera: `
      NNNNNNNNNNNNNNNN
      NNNnNNNNNNNNNNNN
      NNNNNNNNNNNNnNNN
      nnnnnnnnnnnnnnnn
      NNNNNNNNnNNNNNNN
      NNNNNNNNNNNNNNNN
      NnNNNNNNNNNNNNNN
      nnnnnnnnnnnnnnnn`,
    hoyo: `
      ......00000000......
      ....000nnnnnn000....
      ...0nnn000000nnn0...
      ..0nn00000000000n0..
      .0n000000000000000N.
      .0n00000000000000N0.
      0n0000000000000000N0
      0n0000000000000000N0
      0n0000000000000000N0
      0n0000000000000000N0
      0n0000000000000000N0
      0n0000000000000000N0
      0n000000000000000NN0
      0n000000000000000NN0
      .0n0000000000000NN0.
      .0nN00000000000NN0..
      ..0NNN0000000NNN0...
      ...00NNNNNNNNN00....
      .....000000000......
      ....................`,
    semilla: [`
      .00.
      0CC0
      0Cb0
      .00.`, `
      .00.
      0MR0
      0Rr0
      .00.`, `
      .00.
      0LG0
      0Gg0
      .00.`, `
      .00.
      05Y0
      0YO0
      .00.`],
  },
};
