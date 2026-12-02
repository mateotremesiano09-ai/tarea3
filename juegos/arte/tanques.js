// Tanques (px 2): tanque 16x9 (azul y rojo derivado), bala, tierra con piedras, pasto y nube.
const tanque = c => `
  .....0000.......
  ....0${c}${c}${c}${c}0......
  ...0${c}${c}55${c}${c}0.....
  .00${c}${c}${c}${c}${c}${c}${c}000..
  0${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}0.
  0${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}${c}0
  00000000000000.0
  02w2w2w2w2w2w20.
  .000000000000...`;
module.exports = {
  sprites: {
    tanqueAzul: tanque('c'),
    tanqueRojo: tanque('R'),
    bala: `
      .00.
      0220
      0230
      .00.`,
    tierra: `
      NNNNNNNN
      NNnNNNNN
      NNNNNNkN
      NNNNNNNN
      nNNNN2NN
      NNNNN3NN
      NNNNNNNN
      NNNnNNNN`,
    pasto: [`
      .g...g..
      gGg.gGg.
      GLGgGLGg
      GGGGGGGG`],
    nube: `
      ......0000......
      ....00555500....
      ...0555555550...
      .0005555555550..
      0555555555555500
      0555555555555550
      .04444444444440.
      ..000000000000..`,
  },
};
