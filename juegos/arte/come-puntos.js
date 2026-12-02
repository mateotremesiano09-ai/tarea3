// Come Puntos (px 2): celdas de 12x12. Slime del jugador (2 cuadros), virus (2 cuadros, el juego lo tiñe),
// virus asustado, ojos sueltos, pared, punto, píldora y fruta bonus.
module.exports = {
  sprites: {
    slime: [`
      ............
      ....0000....
      ..00LLLL00..
      .0LL55LLLL0.
      .0L5LLLLLL0.
      0LLL0LL0LLL0
      0LLL0LL0LLL0
      0LLLLLLLLLG0
      0LLGLLLLLGG0
      .0GGGGGGGG0.
      ..00000000..
      ............`, `
      ............
      ............
      ...000000...
      .00LL55LL00.
      0LL5LLLLLLL0
      0LLL0LL0LLL0
      0LLL0LL0LLL0
      0LLLLLLLLLG0
      0LGGLLLLLGG0
      0GGGGGGGGGG0
      .0000000000.
      ............`],
    virus: [`
      .0..0..0..0.
      ..05555550..
      .0555555550.
      05555555555.
      .5550555055.
      05550550555.
      .5555555550.
      05544545540.
      .0555555550.
      ..05555550..
      .0..0..0..0.
      ............`, `
      ..0..0..0...
      0.05555550.0
      .0555555550.
      .5555555555.
      05550555055.
      .5550550555.
      05555555550.
      .5545454450.
      .0555555550.
      0.05555550.0
      ..0..0..0...
      ............`],
    asustado: [`
      .0..0..0..0.
      ..0BBBBBB0..
      .0BBBBBBBB0.
      0BBBBBBBBBB.
      .BB55BB55BB.
      0BB55BB55BB.
      .BBBBBBBBB0.
      0B5B5B5B5B0.
      .05B5B5B5B0.
      ..0BBBBBB0..
      .0..0..0..0.
      ............`, `
      .0..0..0..0.
      ..055555550.
      .0555555550.
      05555555555.
      .55RR55RR55.
      055RR55RR55.
      .5555555550.
      05R5R5R5R50.
      .0R5R5R5R50.
      ..05555550..
      .0..0..0..0.
      ............`],
    ojos: `
      ............
      ............
      ............
      ..000..000..
      .05550.05550
      .05B50.05B50
      .05550.05550
      ..000..000..
      ............
      ............
      ............
      ............`,
    pared: `
      000000000000
      0bBBBBBBBBb0
      0BcBBBBBBBB0
      0BBBBBBBBBB0
      0BBBBBBBBBB0
      0BBBBBBBBBB0
      0BBBBBBBBBB0
      0BBBBBBBBBB0
      0BBBBBBBBBB0
      0BBBBBBBBBb0
      0bBBBBBBBbb0
      000000000000`,
    pildora: `
      ..0000..
      .0MMMM0.
      0M55MMm0
      0M5MMMm0
      0MMMMMm0
      0MMMmmm0
      .0mmmm0.
      ..0000..`,
    cereza: `
      ......0gg...
      .....0g0....
      ....0g.0....
      ...0g...0...
      ..0g.....0..
      .0000..0000.
      0RR5R00R5RR0
      0R5RRR0R5RR0
      0RRRRr0RRRr0
      0RRRrr0RRrr0
      .0rrr0.0rr0.
      ..000...00..`,
  },
};
