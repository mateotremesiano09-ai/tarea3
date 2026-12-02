// Reversi (px 4, casillas de 16x16): paño verde y ficha con tres cuadros de giro (negra, canto, blanca).
module.exports = {
  sprites: {
    pano: `
      gggggggggggggggg
      gGGGGGGGGGGGGGGg
      gGGGGGGGGGGGGGGg
      gGGGGGGGGgGGGGGg
      gGGGGGGGGGGGGGGg
      gGGgGGGGGGGGGGGg
      gGGGGGGGGGGGGGGg
      gGGGGGGGGGGGGGGg
      gGGGGGGGGGGGGGGg
      gGGGGGGGGGGGGgGg
      gGGGGGGGGGGGGGGg
      gGGGGGgGGGGGGGGg
      gGGGGGGGGGGGGGGg
      gGGGGGGGGGGGGGGg
      gGGGGGGGGGGGGGGg
      gggggggggggggggg`,
    disco: [`
      ................
      .....000000.....
      ...0022222200...
      ..021111111120..
      .02111111111120.
      .02111111111110.
      0211111111111110
      0211111111111110
      0111111111111110
      0111111111111110
      .01111111111110.
      .01111111111110.
      ..011111111110..
      ...0011111100...
      .....000000.....
      ................`, `
      ................
      ................
      ................
      ................
      ................
      ................
      .00000000000000.
      0555555555555550
      0111111111111110
      .00000000000000.
      ................
      ................
      ................
      ................
      ................
      ................`, `
      ................
      .....000000.....
      ...0055555500...
      ..055555555550..
      .05555555555540.
      .05555555555540.
      0555555555555440
      0555555555555440
      0555555555554440
      0455555555554440
      .04555555554440.
      .04455555544440.
      ..044444444440..
      ...0044444400...
      .....000000.....
      ................`],
  },
};
