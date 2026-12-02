// Carrera de caracoles (px 3): caracol de 22x16 con caparazón en grises (se tiñe) y dos cuadros de estirarse,
// tierra húmeda, lechuga y bandera de llegada.
module.exports = {
  sprites: {
    caracol: [`
      ......................
      ......................
      .......000000.........
      .....00444444000..0.0.
      ....0445555444440.0.0.
      ...044500004444430k.k.
      ...04450444044443.0k0.
      ..0445044440444430kk0.
      ..0444504404444330kk0.
      ..04444500044443300k0.
      ...0444444444433300k0.
      ....000444443330kkkk0.
      ..00kkk0000000kkkkkk0.
      .0kkkkkkkkkkkkkkkkkk0.
      0KKKKKKKKKKKKKKKKKKK0.
      .000000000000000000...`, `
      ......................
      ......................
      ........000000........
      ......00444444000...0.
      .....0445555444440.0..
      ....044500004444430k..
      ....04450444044443.0k.
      ...0445044440444430kk0
      ...0444504404444330kk0
      ...04444500044443300k0
      ....0444444444433300k0
      .....000444443330kkkk0
      .000kkk0000000kkkkkkk0
      0kkkkkkkkkkkkkkkkkkkk0
      0KKKKKKKKKKKKKKKKKKKK0
      .00000000000000000000.`],
    tierra: `
      NNNNNNNNNNNNNNNN
      NNNnNNNNNNNNNNNN
      NNNNNNNNNNkNNNNN
      NNNNNNNNNNNNNNNN
      NnNNNNNNNNNNNNNN
      NNNNNNNNNNNNNnNN
      NNNNNkNNNNNNNNNN
      NNNNNNNNNNNNNNNN`,
    lechuga: `
      ...0000...
      ..0LLGL0..
      .0LGLLGL0.
      0LLGLLLGL0
      0GLLGLGLL0
      0LGLLLLGL0
      .0LLGLGL0.
      ..0GGGG0..
      ...0000...`,
    meta: `
      5050505050
      0505050505
      5050505050
      0505050505`,
  },
};
