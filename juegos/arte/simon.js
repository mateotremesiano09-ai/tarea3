// Simón (px 4): cuarto de disco de 24x24 en grises (se tiñe y se espeja para los cuatro pads) y centro.
module.exports = {
  sprites: {
    // cuarto de corona (cuadrante superior izquierdo) generado por distancia al centro (24,24); se espeja para los demás
    pad: (() => {
      const filas = [];
      for (let y = 0; y < 24; y++) {
        let f = '';
        for (let x = 0; x < 24; x++) {
          const d = Math.hypot(23.5 - x, 23.5 - y), borde = x === 23 || y === 23;
          f += d > 23.5 || d < 7 ? '.' : d > 22.5 || d < 8 || borde ? '0' : d > 20.5 ? '5' : x > 20 || y > 20 || d < 10 ? '3' : '4';
        }
        filas.push(f);
      }
      return filas.join('\n');
    })(),
    centro: `
      ....00000000....
      ..001111111100..
      .01122222222110.
      .01222222222210.
      0122222222222210
      0122222222222210
      0122222222222210
      0122222222222210
      0122222222222210
      0122222222222210
      0122222222222210
      0122222222222210
      .01222222222210.
      .01122222222110.
      ..001111111100..
      ....00000000....`,
  },
};
