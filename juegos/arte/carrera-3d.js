// Carrera Pseudo 3D (px 3): auto propio visto de atrás, rival (gris, el juego lo tiñe), pino de costado y nitro.
module.exports = {
  sprites: {
    auto: [`
      .......00000000000000000.......
      ......0RRRRRRRRRRRRRRRRR0......
      .....0RR000000000000000RR0.....
      .....0R0bbbbbbbbbbbbbbb0R0.....
      .....0R0bCbbbbbbbbbbbbb0R0.....
      ....0RR0bbbbbbbbbbbbbbb0RR0....
      ..00RRRR000000000000000RRRR00..
      .0RRRRRRRRRRRRRRRRRRRRRRRRRRR0.
      0RRYYYRRRRRRRRRRRRRRRRRRRYYYRR0
      0RRYYYRRRRRR0000000RRRRRRYYYRR0
      0rRRRRRRRRRR0333330RRRRRRRRRRr0
      0rrrrrrrrrrr0000000rrrrrrrrrrr0
      00000rrrrrrrrrrrrrrrrrrrrr00000
      0111100000000000000000000011110
      0111101.................1011110
      .0000.....................0000.`, `
      .......00000000000000000.......
      ......0RRRRRRRRRRRRRRRRR0......
      .....0RR000000000000000RR0.....
      .....0R0bbbbbbbbbbbbbbb0R0.....
      .....0R0bCbbbbbbbbbbbbb0R0.....
      ....0RR0bbbbbbbbbbbbbbb0RR0....
      ..00RRRR000000000000000RRRR00..
      .0RRRRRRRRRRRRRRRRRRRRRRRRRRR0.
      0RRYYYRRRRRRRRRRRRRRRRRRRYYYRR0
      0RRYYYRRRRRR0000000RRRRRRYYYRR0
      0rRRRRRRRRRR0333330RRRRRRRRRRr0
      0rrrrrrrrrrr0000000rrrrrrrrrrr0
      00000rrrrrrrrrrrrrrrrrrrrr00000
      0111100000000000000000000011110
      0111101.........OYO.....1011110
      .0000............O........0000.`],
    rival: `
      ....000000000000....
      ...05555555555550...
      ..0550000000000550..
      ..050bbbbbbbbbb050..
      .00500000000000500..
      0555555555555555550.
      0RR55555555555555RR0
      0RR55550000005555RR0
      0444444033330444440.
      00004444444444440000
      0110000000000000110.
      .00..............00.`,
    pino: `
      .....00.....
      ....0GG0....
      ....0GL0....
      ...0GGGG0...
      ...0GLGg0...
      ..0GGGGGG0..
      ...0GLGg0...
      ..0GGGGGG0..
      .0GGLGGGgg0.
      ..0GGGGGG0..
      .0GGGLGGGg0.
      0GGGGGGGGgg0
      .0000nn0000.
      .....nN.....
      .....nN.....
      .....00.....`,
    nitro: `
      ..0000..
      .0cccc0.
      0c5ccbc0
      0c5ccbc0
      0cYYYYc0
      0cY00Yc0
      0cYYYYc0
      0ccccbc0
      .0bbbb0.
      ..0000..`,
  },
};
