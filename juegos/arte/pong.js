// Pong (px 2): paletas 5x35 (10x70 en pantalla), pelota 7x7, bloque obstáculo 8x24.
const paleta = (c, C, o) => ['.000.', '0C5c0', ...Array(31).fill(`0C${c}${o}0`), `0${o}${o}${o}0`, '.000.'].join('\n');
module.exports = {
  sprites: {
    paletaA: paleta('B', 'c', 'b').replace(/C/g, 'c'),
    paletaB: paleta('R', 'O', 'r').replace(/C/g, 'O'),
    pelota: `
      ..000..
      .05550.
      0555540
      0555540
      0555440
      .04440.
      ..000..`,
    bloque: ['.000000.', '0PMMMMp0', ...Array(20).fill('0PPPPPp0').map((f, i) => (i % 6 === 2 ? '0pPPPPp0' : f)), '0pppppp0', '.000000.'].join('\n'),
    // cancha de 160x100 (x4): fondo azul con cuadriculado tenue, bordes, línea media y círculo central
    cancha: Array.from({ length: 100 }, (_, y) => Array.from({ length: 160 }, (_, x) => {
      const d = Math.hypot(x - 79.5, y - 49.5);
      if (y < 2 || y > 97) return '5';
      if (y < 3 || y > 96) return '4';
      if ((x === 79 || x === 80) && y % 6 < 3) return '4';
      if (d > 17 && d < 18.4) return '4';
      if (d < 3) return 'C';
      if (x < 2 || x > 157) return 'b';
      return (x % 20 === 0 || y % 20 === 0) && (x + y) % 2 ? 'B' : 'b';
    }).join('')).join('\n'),
  },
};
