// Roguelike (px 2): tiles de 8x8 dibujados a 2x (celda de 16): pared, piso, escalera, héroe, siete monstruos e ítems.
module.exports = {
  sprites: {
    pared: `
      22222222
      34443444
      34443444
      22222222
      44344434
      44344434
      22222222
      11111111`,
    piso: `
      11111111
      12222221
      12222221
      12222221
      12222221
      12222221
      12222221
      11111111`,
    escalera: `
      00000000
      0444...0
      0222...0
      0.04444.
      0.02222.
      0...0444
      0...0222
      00000000`,
    heroe: `
      ..0000..
      .0kkkk0.
      .0k0k00.
      ..0kk0..
      .0cccc0w
      0kcCCck5
      .0c00c0.
      .00..00.`,
    rata: `
      ........
      ........
      ....000.
      ..00NNN0
      .0NNNNR0
      0nNNNNN0
      0.0n0n0.
      ........`,
    kobold: `
      ..0..0..
      .0L00L0.
      .0LLLL0.
      .0R0LR0.
      ..0LL0..
      .0gLLg0.
      ..0gg0..
      .00..00.`,
    goblin: `
      0......0
      0G0000G0
      .0GGGG0.
      .0Y0GY0.
      ..0GG0..
      .0nGGn0w
      .0nnnn05
      .00..00.`,
    orco: `
      .000000.
      0rrrrrr0
      0r50r50r
      0rrrrrr0
      05rrrr50
      0nnnnnn0
      0rn00nr0
      000..000`,
    esqueleto: `
      ..0000..
      .055550.
      .050050.
      ..0550..
      .040040.
      .045540.
      ..0440..
      .04..40.`,
    troll: `
      .000000.
      0BBBBBB0
      0B5BB5B0
      0BBBBBB0
      0B0000B0
      0BBBBBBB
      0bBBBBb0
      00b00b00`,
    dragon: `
      M......M
      0M0..0M0
      0MMMMMM0
      0MY0MY00
      0MMMMMMm
      0mMMMMm0
      0mmMMm0M
      00m00m00`,
    pocion: `
      ...00...
      ...44...
      ..0440..
      .0MMMM0.
      0MM5MMM0
      0MMMMMM0
      .0MMMM0.
      ..0000..`,
    oro: `
      ........
      ........
      ...00...
      ..0YY0..
      .0YOYY0.
      0YYYYOY0
      0OYYYYO0
      .000000.`,
    espada: `
      ......05
      .....054
      ....054.
      .0.054..
      .0054...
      ..0n....
      .0n0....
      0n......`,
    armadura: `
      .00..00.
      0440044.
      04444440
      03444430
      03444430
      .034430.
      .033330.
      ..0000..`,
  },
};
