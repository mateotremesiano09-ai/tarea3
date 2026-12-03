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
    // grilla neón de 40x40: celdas violeta oscuro, líneas azules y cruces celestes en las esquinas
    grilla: Array.from({ length: 40 }, (_, y) => Array.from({ length: 40 }, (_, x) => (x % 20 === 0 && y % 20 === 0 ? 'c' : x === 0 || y === 0 ? 'b' : (x + y) % 2 === 0 && (x < 2 || y < 2) ? 'B' : '1')).join('')).join('\n'),
  },
};
