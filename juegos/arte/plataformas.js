// Plataformas: arte a la mitad del tamaño que pide el juego (el kit lo reescala justo al doble):
// tierra y pasto 16x16, plataforma de madera, héroe con gorra, bicho violeta, moneda, pinchos, bandera y nube.
module.exports = {
  sprites: {
    tierra: `
      NNNNNNNNNNNNNNNN
      NNnNNNNNNNNNkNNN
      NNNNNNNNNNNNNNNN
      NNNNNkNNNNNNNNnN
      NNNNNNNNNNNNNNNN
      NnNNNNNNNnNNNNNN
      NNNNNNNNNNNNNNNN
      NNNNNNNNNNNNNkNN
      NNNkNNNNNNNNNNNN
      NNNNNNNNNNnNNNNN
      NNNNNNNNNNNNNNNN
      NNNNNNNnNNNNNNNN
      NnNNNNNNNNNNNNNN
      NNNNNNNNNNNNNNkN
      NNNNNkNNNNNNNNNN
      nnnnnnnnnnnnnnnn`,
    pasto: `
      LLLLLLLLLLLLLLLL
      LGLLLLGLLLLGLLLG
      GGGGGGGGGGGGGGGG
      GgGGGgGGGGgGGGgG
      gNgggNggNggggNgg
      NNNNNNNNNNNNNNNN
      NNnNNNNNNNNNkNNN
      NNNNNNNNNNNNNNNN
      NNNNNkNNNNNNNNnN
      NNNNNNNNNNNNNNNN
      NnNNNNNNNnNNNNNN
      NNNNNNNNNNNNNNNN
      NNNkNNNNNNNNNkNN
      NNNNNNNNNNnNNNNN
      NNNNNNNNNNNNNNNN
      nnnnnnnnnnnnnnnn`,
    plat: `
      kkkkkkkkkkkkkkkk
      kKKKkKKKKkKKKKkK
      NNNNNNNNNNNNNNNN
      NnNNNNNnNNNNNnNN
      nnnnnnnnnnnnnnnn
      .0..........0...`,
    heroe: `
      ..00000000..
      .0RRRRRRRR0.
      0RRRRRRRRRR0
      .0kkkkkk00..
      .0kkk0kk0...
      .0kkkkkkk0..
      ..0kkkk00...
      .0BBBBBBB0..
      0kBBBYBBBk0.
      0k0BBBBB0k0.
      ..0BBBBB0...
      ..0bb0bb0...
      ..0bb0bb0...
      .0nnn0nnn0..
      .000000000..`,
    enemigo: `
      ..0000000000..
      .0PPPPPPPPPP0.
      0PP55PPPP55PP0
      0PP50PPPP50PP0
      0PPPPPPPPPPPP0
      0PPP0PPPP0PPP0
      0PPPP0000PPPP0
      0PPPPPPPPPPPP0
      .0pPPPPPPPPp0.
      ..0p0pppp0p0..
      ..00.0000.00..
      ..............`,
    'pl-moneda': `
      ..0000..
      .0YYYY0.
      0YY5YYO0
      0Y5YYYO0
      0YYYYYO0
      0YYYYOO0
      .0OOOO0.
      ..0000..`,
    pincho: `
      ...0.......0....
      ..050.....050...
      .04440...04440..
      .03440...03440..
      0334440.0334440.
      0333440033334400
      0000000000000000
      ................`,
    bandera: `
      050.......
      0500......
      05RR0.....
      05RRR0....
      05RRRR0...
      05RR5RR0..
      05RRRRRR0.
      05RRRRR0..
      05RRRR0...
      05RRR0....
      05RR0.....
      0500......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      050.......
      000.......`,
    nube: `
      ......5555........
      ...5555555555..55.
      ..5555555555555555
      .55555555555555555
      555555555555555554
      555555555555555544
      .4444444444444444.
      ..................`,
  },
};
