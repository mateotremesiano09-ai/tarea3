// Minigolf (px 2): pelota, hoyo, banderín flameando, césped a franjas, madera, arena y agua animada.
module.exports = {
  sprites: {
    pelota: `
      .0000.
      055550
      055540
      055440
      044430
      .0000.`,
    hoyo: `
      ..000000..
      .00000000.
      0000000000
      0000000000
      .01000010.
      ..011110..`,
    bandera: [`
      .RRR....
      .RRRRR..
      .RRRRRRR
      .RRRRR..
      .RRR....
      .5......
      .5......
      .5......
      .5......
      .5......
      .5......
      .4......`, `
      .RRRR...
      .RRRRRR.
      .RRRRRR.
      .RRRR...
      .R......
      .5......
      .5......
      .5......
      .5......
      .5......
      .5......
      .4......`],
    cesped: `
      GGGGGGGGGGGGGGGG
      GGGGGGgGGGGGGGGG
      GGGGGGGGGGGGGGGG
      GGgGGGGGGGGGgGGG
      GGGGGGGGGGGGGGGG
      GGGGGGGGGGGGGGGG
      GGGGGGGGgGGGGGGG
      GGGGGGGGGGGGGGGG
      gggggggggggggggg
      gggggGggggggggGg
      gggggggggggggggg
      ggGggggggggggggg
      gggggggggGgggggg
      gggggggggggggggg
      ggggggggggggGggg
      gggggggggggggggg`,
    madera: `
      nnnnnnnnnnnnnnnn
      NkNNNNNNnNNNNkNN
      NNNNnNNNnNNNNNNN
      nnnnnnnnnnnnnnnn`,
    arena: `
      yyyyyyyy
      yyYyyyyy
      yyyyyyky
      yyyyyyyy
      ykyyyyyy
      yyyyyYyy
      yyyyyyyy
      yyyykyyy`,
    agua: [`
      bbbbbbbb
      bbcbbbbb
      bcCcbbbb
      bbbbbbbb
      bbbbbbcb
      bbbbbcCc
      bbbbbbbb
      bbbbbbbb`, `
      bbbbbbbb
      bbbbbbbb
      bbbcbbbb
      bbcCcbbb
      bbbbbbbb
      bbbbbbbb
      bcbbbbbb
      cCcbbbbb`],
  },
};
