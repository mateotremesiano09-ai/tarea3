// Torre de Hanoi (px 4): disco de madera pintada en grises de 40x6 (se tiñe y se escala a lo ancho),
// varilla, base de madera y estrellita.
module.exports = {
  sprites: {
    disco: `
      ..000000000000000000000000000000000000..
      .05555555555555555555555555555555555550.
      0544444444444444444444444444444444444440
      0444444444444444444444444444444444444430
      .03333333333333333333333333333333333330.
      ..000000000000000000000000000000000000..`,
    varilla: `
      0kn0`,
    base: `
      000000000000000000000000000000000000000000000000
      0kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk0
      0NNNNnNNNNNNNNNNNnNNNNNNNNNNNNNNNNNNnNNNNNNNNNN0
      0NNNNNNNNNNnNNNNNNNNNNNNNNnNNNNNNNNNNNNNNNNnNNN0
      0nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn0
      000000000000000000000000000000000000000000000000`,
    estrella: `
      ...0...
      ..0Y0..
      00YYY00
      0YY5YY0
      .0YYY0.
      .0Y0Y0.
      .00.00.`,
  },
};
