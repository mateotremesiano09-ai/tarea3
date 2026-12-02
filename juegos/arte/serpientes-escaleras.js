// Serpientes y escaleras (px 4): casilla de pasto en dos tonos, peón (se tiñe por jugador), dado con sus seis caras,
// cabeza de serpiente y travesaño de escalera.
const cara = puntos => {
  const m = Array.from({ length: 12 }, (_, y) => Array.from({ length: 12 }, (_, x) => (x === 0 || y === 0 || x === 11 || y === 11 ? '0' : y === 10 || x === 10 ? '4' : '5')));
  for (const [px, py] of puntos) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) m[py + dy][px + dx] = '0';
  return m.map(r => r.join('')).join('\n');
};
const P = { a: [2, 2], b: [7, 2], c: [2, 5], d: [7, 5], e: [2, 8], f: [7, 8], m: [5, 5] };
module.exports = {
  sprites: {
    dado: [cara([P.m]), cara([P.a, P.f]), cara([P.a, P.m, P.f]), cara([P.a, P.b, P.e, P.f]), cara([P.a, P.b, P.m, P.e, P.f]), cara([P.a, P.b, P.c, P.d, P.e, P.f])],
    peon: `
      ...0000...
      ..055440..
      ..054440..
      ..044430..
      ...0440...
      ...0440...
      ..044430..
      .04444330.
      .03333330.
      ..000000..`,
    cabeza: `
      ..0000....
      .0GGGG00..
      0G5GG5GG0.
      0G0GG0GGG0
      0GGGGGGGG0
      .0GGGGGG0R
      ..0000000R
      ........R.`,
    escalon: `
      0kkkkkkkkkkkkkk0
      0NNNNNNNNNNNNNN0`,
  },
};
