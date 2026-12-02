// Mayor o menor: cartas compartidas (arte/_cartas.js) y flechas de mayor/menor.
module.exports = {
  sprites: {
    ...require('./_cartas.js'),
    flecha: `
      ...00...
      ..0LL0..
      .0LLLL0.
      0LLLLLL0
      000LL000
      ..0LL0..
      ..0LL0..
      ..0000..`,
    corazon: `
      .00.00.
      0RR0RR0
      0RRRRR0
      .0RRR0.
      ..0R0..
      ...0...`,
  },
};
