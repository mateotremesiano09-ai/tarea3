// Motos de Luz (px 1): la moto es una luz blanca que el juego tiñe con el color de cada jugador.
module.exports = {
  sprites: {
    moto: `
      ..0000..
      .045540.
      04555540
      05555550
      05555550
      04555540
      .045540.
      ..0000..`,
    bloque: `
      00000000
      03444430
      04322340
      04233240
      04233240
      04322340
      03444430
      00000000`,
    // baldosa de 40x40 (5 celdas): línea tenue arriba e izquierda, punto en cada cruce de celda
    grilla: Array.from({ length: 40 }, (_, y) => Array.from({ length: 40 }, (_, x) => (x === 0 || y === 0 ? '1' : x % 8 === 0 && y % 8 === 0 ? '2' : '0')).join('')).join('\n'),
  },
};
