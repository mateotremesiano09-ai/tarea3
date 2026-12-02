// Serpiente: celdas de 12x12 píxeles de arte (se dibujan al doble).
const manzana = `
  ......0GG...
  .....0n0GG..
  ..0000n0000.
  .0RRRR0RRRR0
  0R5RRRRRRRr0
  0R5RRRRRRRr0
  0RRRRRRRRRr0
  0RRRRRRRRrr0
  .0RRRRRRrr0.
  .0rRRRRrrr0.
  ..0rr00rr0..
  ...00..00...`;
module.exports = {
  sprites: {
    // cabeza mirando a la derecha (el juego la rota); dos cuadros: boca cerrada / lengua afuera
    cabeza: [`
      ............
      .00000000...
      0GGGGGGGG0..
      0GLLGGG55G0.
      0GGGGGG50G0.
      0GGGGGGGGGG0
      0GGGGGGGGGG0
      0GGGGGG50G0.
      0gLLGGG55G0.
      0gggggggg0..
      .00000000...
      ............`, `
      ............
      .00000000...
      0GGGGGGGG0..
      0GLLGGG55G0.
      0GGGGGG50G0.
      0GGGGGGGGGG0
      0GGGGGGGGGGR
      0GGGGGG50G0R
      0gLLGGG55G0.
      0gggggggg0..
      .00000000...
      ............`],
    cuerpo: `
      ............
      ...000000...
      ..0GGGGGG0..
      .0GLLGGGGG0.
      .0GLGGGgGG0.
      .0GGGGGGGG0.
      .0GGgGGGGG0.
      .0GGGGGgGG0.
      .0gGGGGGGg0.
      ..0gggggg0..
      ...000000...
      ............`,
    cola: `
      ............
      ............
      ............
      ......0000..
      ....00GGGG0.
      ..00GGLGGGG0
      ..00GgGGGGg0
      ....00gggg0.
      ......0000..
      ............
      ............
      ............`,
    manzana,
    dorada: manzana.replace(/R/g, 'Y').replace(/r/g, 'y'),
    hielo: `
      .....00.....
      ....0CC0....
      ...0C55C0...
      ..0CC5CCC0..
      .0CCCCCCcC0.
      0C5CCCCCCcc0
      0CCCCCCCccc0
      .0CCCCCcccb0
      ..0CCccccb0.
      ...0ccccb0..
      ....0bbb0...
      .....000....`,
    roca: `
      ............
      ....0000....
      ...044330...
      ..04433330..
      .0443333320.
      .0433333320.
      043333332220
      043333322220
      033332222220
      .02222222210
      ..00000000..
      ............`,
    pasto: `
      gggggggggggg
      gggggggggggg
      ggggGggggggg
      gggGgGgggggg
      gggggggggggg
      gggggggggggg
      gggggggggggg
      gggggggggGgg
      ggggggggGgGg
      gggggggggggg
      gggggggggggg
      gggggggggggg`,
  },
};
