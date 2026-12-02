// Alunizaje (px 2): módulo lunar 14x14 (sin fuego / con fuego), tanque de combustible, planeta de fondo.
const modulo = f => `
  .....0000.....
  ....04440.....
  ...0455440....
  ...04c5c40....
  ...0444440....
  ..00000000000.
  ..0wwwwwwwww0.
  ..0w3333333w0.
  ...000000000..
  ...0.0...0.0..
  ..0..0...0..0.
  .0...${f[0]}...0..
  00...${f[1]}...00.
  .....${f[2]}......`;
module.exports = {
  sprites: {
    modulo: [modulo(['...', '...', '...']), modulo(['OYO', '.O.', '.o.'])],
    tanque: `
      ..0000..
      .0RRRR0.
      0R5RRRr0
      0R5RRRr0
      0RRYYRr0
      0RRYYRr0
      0RRRRrr0
      .000000.`,
    planeta: `
      ......00000000......
      ....00PPPPPPPP00....
      ...0PPMPPPPPPPpp0...
      ..0PMMPPPPPPPPPpp0..
      .0PPMPPPPpPPPPPPpp0.
      .0PPPPPPpppPPPPPpp0.
      0PPPPPPPPpPPPPPPPpp0
      0PPPPPPPPPPPPPPPppp0
      0PPPPPPPPPPPPPPpppp0
      0PPPpPPPPPPPPPPpppp0
      0PPpppPPPPPPPPppppp0
      .0PPpPPPPPPPPpppp0..
      .0PPPPPPPPPPPpppp0..
      ..0PPPPPPPPppppp0...
      ...0ppPPPPpppp0.....
      ....00pppppp00......
      ......00000000......`,
  },
};
