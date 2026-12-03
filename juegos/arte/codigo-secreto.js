// Código secreto (px 3): ficha de 10x10 en grises (se tiñe), hueco vacío, pistas negra y blanca, candado.
module.exports = {
  sprites: {
    escenario: `
      NNNNNNNNNNNNNNNN
      NNNnNNNNNNNNNNNN
      NNNNNNNNNNnNNNNN
      nnnnnnnnnnnnnnnn
      NNNNNNNNNNNNNNNN
      NNNNNNnNNNNNNNNN
      NNNNNNNNNNNNNkNN
      nnnnnnnnnnnnnnnn`,
    ficha: `
      ...0000...
      .00555400.
      .05544440.
      0554444440
      0544444440
      0444444430
      0444444330
      .04443330.
      .00333300.
      ...0000...`,
    hueco: `
      ...1111...
      .11000011.
      .10000001.
      1000000001
      1000000001
      1000000001
      1000000001
      .10000001.
      .11000011.
      ...1111...`,
    negra: `
      .00.
      0220
      0110
      .00.`,
    blanca: `
      .00.
      0550
      0540
      .00.`,
    vacia: `
      ....
      .11.
      .11.
      ....`,
    candado: `
      ..0000..
      .0.44.0.
      .0.00.0.
      .0....0.
      00000000
      0YYYYYY0
      0YOO0YY0
      0YYO0YY0
      0YYYYYY0
      00000000`,
  },
};
