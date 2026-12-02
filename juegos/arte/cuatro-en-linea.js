// Cuatro en línea (px 5, celdas de 14x14): ficha en grises (se tiñe roja, amarilla o gris para el bloque),
// celda del tablero con agujero redondo (se dibuja encima de las fichas) y flecha de columna.
module.exports = {
  sprites: {
    ficha: `
      ....000000....
      ..0055555400..
      .055444444440.
      .054444444430.
      05444333344430
      05443444434430
      05443444434430
      05443444434430
      05443444434430
      04444333344330
      .044444444330.
      .033444443330.
      ..0033333300..
      ....000000....`,
    // celda azul con agujero redondo: generada por distancia al centro (borde oscuro alrededor del agujero)
    celda: Array.from({ length: 14 }, (_, y) => Array.from({ length: 14 }, (_, x) => { const d = Math.hypot(x - 6.5, y - 6.5); return d < 5.4 ? '.' : d < 6.4 ? (y < 7 ? '0' : 'b') : (x === 0 || y === 0 ? 'C' : 'B'); }).join('')).join('\n'),
    flecha: `
      ..0000..
      ..0550..
      ..0450..
      00044000
      0544444.
      .05440..
      ..040...
      ...0....`,
  },
};
