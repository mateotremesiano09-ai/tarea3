// Zombis (vista desde arriba, a la mitad; el kit reescala x2): sobreviviente con arma mirando a la derecha,
// zombi, zombi grande, bala, caja, botiquín, munición y baldosa de piso.
module.exports = {
  sprites: {
    'zb-p': `
      ....00000......
      ...0BBBBB0.....
      ..0BBkkkBB0....
      .0BBkkkkkB00000
      .0Bkknnkkk0wwww
      .0Bkknnkkk0wwww
      .0BBkkkkkB00000
      ..0BBkkkBB0....
      ...0BBBBB0.....
      ....00000......
      ...............
      ...............
      ...............
      ...............
      ...............`,
    'zb-z': `
      ....00000......
      ...0ggggg0.....
      ..0gLLLLLg0000.
      .0gLLLLLLLgLLL0
      .0gLLRLLLLg000.
      .0gLLLLLLLg....
      .0gLLRLLLLg000.
      .0gLLLLLLLgLLL0
      ..0gLLLLLg0000.
      ...0ggggg0.....
      ....00000......
      ...............
      ...............
      ...............
      ...............`,
    'zb-zg': `
      ......0000000.........
      ....00ggggggg00.......
      ...0ggLLLLLLLgg0......
      ..0gLLLLLLLLLLLg000000
      .0gLLLLLLLLLLLLLgLLLL0
      .0gLLLLLLLRRLLLLg00000
      0gLLLLLLLLRRLLLLLg....
      0gLLLLLLLLLLLLLLLg....
      0gLLLLLLLLLLLLLLLg....
      0gLLLLLLLLRRLLLLLg....
      .0gLLLLLLLRRLLLLg00000
      .0gLLLLLLLLLLLLLgLLLL0
      ..0gLLLLLLLLLLLg000000
      ...0ggLLLLLLLgg0......
      ....00ggggggg00.......
      ......0000000.........
      ......................
      ......................
      ......................
      ......................
      ......................
      ......................`,
    'zb-b': `
      YYY5
      OOYY`,
    'zb-caja': `
      000000000000000000000000
      0kkkkkkkkkkkkkkkkkkkkkk0
      0kNNNNNNNNNNNNNNNNNNNNk0
      0kN0kkkkkkkkkkkkkkkk0Nk0
      0kNk0kkkkkkkkkkkkkk0kNk0
      0kNkk0kkkkkkkkkkkk0kkNk0
      0kNkkk0kkkkkkkkkk0kkkNk0
      0kNkkkk0kkkkkkkk0kkkkNk0
      0kNkkkkk0kkkkkk0kkkkkNk0
      0kNkkkkkk0kkkk0kkkkkkNk0
      0kNkkkkkkk0kk0kkkkkkkNk0
      0kNkkkkkkkk00kkkkkkkkNk0
      0kNkkkkkkkk00kkkkkkkkNk0
      0kNkkkkkkk0kk0kkkkkkkNk0
      0kNkkkkkk0kkkk0kkkkkkNk0
      0kNkkkkk0kkkkkk0kkkkkNk0
      0kNkkkk0kkkkkkkk0kkkkNk0
      0kNkkk0kkkkkkkkkk0kkkNk0
      0kNkk0kkkkkkkkkkkk0kkNk0
      0kNk0kkkkkkkkkkkkkk0kNk0
      0kN0kkkkkkkkkkkkkkkk0Nk0
      0kNNNNNNNNNNNNNNNNNNNNk0
      0kkkkkkkkkkkkkkkkkkkkkk0
      000000000000000000000000`,
    'zb-med': `
      .00000000.
      0555555550
      05555RR550
      05555RR550
      05RRRRRR50
      05RRRRRR50
      05555RR550
      05555RR550
      0444444440
      .00000000.`,
    'zb-amm': `
      0000000000
      0YY0YY0YY0
      0YY0YY0YY0
      0OO0OO0OO0
      0nn0nn0nn0
      0222222220
      0333333330
      0000000000`,
    'zb-piso': `
      2222222222222222
      2111111111111112
      2111111111111112
      2111111111121112
      2111111111111112
      2112111111111112
      2111111111111112
      2111111111111112
      2111111111111112
      2111111111111112
      2111111121111112
      2111111111111112
      2111111111111112
      2111211111111112
      2111111111111112
      2222222222222222`,
  },
};
