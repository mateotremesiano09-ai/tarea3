// Catapulta: piedra 13x13, enemigo verde 16x16, veta de madera de 8x8 que el juego repite y el pasto del suelo.
module.exports = {
  sprites: {
    'ct-piedra': `
      ....00000....
      ..003444330..
      .03344433330.
      .03443333230.
      0344333333320
      0343333233320
      0333333333220
      0333323333220
      0323333332220
      .03333332220.
      .00233322200.
      ...0022220...
      .....00000...`,
    'ct-e': `
      .....000000.....
      ...00GGGGGG00...
      ..0GGLLGGGGGG0..
      .0GGL55GGGG55G0.
      .0GG5005GG5005G0
      0GGG5005GG5005G0
      0GGGG55GGGG55GG0
      0GGGGGGGGGGGGGG0
      0GGGGGG0000GGGG0
      0GGGGG0RRRR0GGG0
      0gGGGGG0000GGGg0
      .0gGGGGGGGGGGg0.
      .0ggGGGGGGGGgg0.
      ..00gggggggg00..
      ....00000000....
      ................`,
    'ct-madera': `
      kkkkkkkk
      KKKnKKKK
      KKKKKKKK
      nnnnnnnn
      kkkkKkkk
      KKKKKnKK
      KKKKKKKK
      nnnnnnnn`,
    'ct-pasto': `
      LLLLLLLL
      GLGGGLGG
      GGGGGGGG
      gGgggGgg
      gggggggg
      NgNNgNNg`,
  },
};
