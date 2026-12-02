// Golpea al topo (px 4): topo (normal, golpeado), casco de minero, corona del topo dorado, montículo del hoyo,
// pasto y martillo.
module.exports = {
  sprites: {
    topo: [`
      ....00000000....
      ...0NNNNNNNN0...
      ..0NNNNNNNNNN0..
      .0NNNNNNNNNNNN0.
      .0NN00NNNN00NN0.
      .0NN05NNNN05NN0.
      .0NNNNNNNNNNNN0.
      .0NNNNkkkkNNNN0.
      .0NNNkkMMkkNNN0.
      .0NNNNk55kNNNN0.
      .0kkNNNNNNNNkk0.
      0kkk0NNNNNN0kkk0
      0kk0NNNNNNNN0kk0
      .00NNNNNNNNNN00.
      ..0NNNNNNNNNN0..
      ..0NNNNNNNNNN0..`, `
      ....00000000....
      ...0NNNNNNNN0...
      ..0NNNNNNNNNN0..
      .0NNNNNNNNNNNN0.
      .0N0N0NNNN0N0N0.
      .0NN0NNNNNN0NN0.
      .0N0N0NNNN0N0N0.
      .0NNNNkkkkNNNN0.
      .0NNNkkMMkkNNN0.
      .0NNNNkRRkNNNN0.
      .0kkNNNNNNNNkk0.
      0kkk0NNNNNN0kkk0
      0kk0NNNNNNNN0kk0
      .00NNNNNNNNNN00.
      ..0NNNNNNNNNN0..
      ..0NNNNNNNNNN0..`],
    casco: `
      ......0000......
      ....00YYYY00....
      ...0Y5Y55YYY0...
      ..0YYYYYYYYYY0..
      .0YYYYYYYYYYYY0.
      0000000000000000`,
    corona: `
      .0..0..0..0..0..
      0Y00Y00Y00Y00Y0.
      0YYYYYYYYYYYYY0.
      0YRYYYcYYYRYYY0.
      000000000000000.`,
    monticulo: `
      ......000000000000......
      ...000nnnnnnnnnnnn000...
      .00nnnnNNNNNNNNNNnnnn00.
      0nnnNN000000000000NNnnn0
      0nnN0000000000000000Nnn0
      0nnN0000000000000000Nnn0
      .0nnN00000000000000Nnn0.
      ..00nnnnnnnnnnnnnnnn00..`,
    frente: `
      0nnnNNNNNNNNNNNNNNNNnnn0
      .0nnnnnnnnnnnnnnnnnnnn0.
      ..0000000000000000000...`,
    pasto: `
      GGGGGGGGGGGGGGGG
      GGgGGGGGGGLGGGGG
      GGGGGGGGGGGGGGGG
      GGGGGGLGGGGGGgGG
      GGGGGGGGGGGGGGGG
      GLGGGGGGGgGGGGGG
      GGGGGGGGGGGGGGGG
      GGGGgGGGGGGGLGGG`,
    martillo: `
      .000000000..
      0wwwwww4440.
      0w444444440.
      0wwwwww4440.
      .0000n0000..
      .....0n0....
      .....0n0....
      .....0n0....
      .....0N0....
      .....0N0....
      .....0N0....
      ......0.....`,
  },
};
