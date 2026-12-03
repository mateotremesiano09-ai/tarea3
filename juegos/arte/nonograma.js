// Nonograma: diez dibujos hechos a mano que son la solución de cada tablero (5x5, 7x7 y 10x10).
// Cada casilla no vacía del dibujo es una casilla a pintar; al resolverlo, el dibujo aparece en color.
const D = {
  corazon: `
    .R.R.
    RRRRR
    RMRRR
    .RRR.
    ..R..`,
  casa: `
    ..R..
    .RRR.
    RRRRR
    .N5N.
    .NnN.`,
  copa: `
    YYYYY
    YOYYY
    .YYY.
    ..Y..
    .YYY.`,
  hongo: `
    ..RRR..
    .R5RRR.
    RRRR5RR
    R5RRRRR
    ..k0k..
    ..kkk..
    ..kkk..`,
  gato: `
    O.....O
    OO...OO
    OOOOOOO
    O0OOO0O
    OOOMOOO
    .OO5OO.
    ..OOO..`,
  llave: `
    .YYY...
    Y...Y..
    Y...Y..
    .YYYO..
    ...YO..
    ...YYY.
    ...YO..`,
  barco: `
    ....5.....
    ....55....
    ....555...
    ....5555..
    ....55555.
    ....5.....
    .NNNNNNNN.
    ..NNNNNN..
    BBBBBBBBBB
    .B..B..B..`,
  arbol: `
    ...GGGG...
    ..GGLGGG..
    .GGGGGGLG.
    GLGGGGGGGG
    GGGGGLGGGG
    .GGGGGGGG.
    ..GGNNGG..
    ....NN....
    ....NN....
    ..nnNNnn..`,
  pez: `
    ..........
    ....cc....
    ...cCCC..c
    ..cCCCCCcc
    .c0CCCCCCc
    .cCCCCCCcc
    ..cCCCC..c
    ...cc.....
    ..........
    ..........`,
  cohete: `
    ....55....
    ...5555...
    ...5RR5...
    ...5555...
    ...5cc5...
    ..R5555R..
    .RR5555RR.
    .R.5555.R.
    ....OO....
    ...O..O...`,
};
module.exports = {
  sprites: { ...D,
    escenario: `
      kkkkkkkk
      kkkkkkkk
      kkkkkkkk
      kkkkkkkK
      kkkkkkkk
      kkkkkkkk
      kkkkkkkk
      kkkKkkkk`,
  },
  extra: { dibujos: Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v.trim().split('\n').map(r => r.trim().split('').map(c => (c === '.' ? 0 : 1)))])) },
};
