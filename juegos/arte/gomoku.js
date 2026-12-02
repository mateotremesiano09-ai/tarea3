// Gomoku (px 3, intersección de 12x12): tablero de madera con cruz de líneas, piedra negra y blanca y marca de la última.
module.exports = {
  sprites: {
    cruce: `
      kkkkkNkkkkkk
      kkkkkNkkkkkk
      kkKkkNkkkkkk
      kkkkkNkkkkKk
      kkkkkNkkkkkk
      NNNNNNNNNNNN
      kkkkkNkkkkkk
      kkkkkNkkKkkk
      kkkkkNkkkkkk
      kKkkkNkkkkkk
      kkkkkNkkkkkk
      kkkkkNkkkkkk`,
    negra: `
      ....0000....
      ..00111100..
      .0122111110.
      .0121111110.
      012111111110
      011111111110
      011111111110
      011111111100
      .0111111100.
      .0011111000.
      ..00000000..
      ....0000....`,
    blanca: `
      ....0000....
      ..00555500..
      .0555555540.
      .0555555540.
      055555555440
      055555555440
      055555555440
      045555554440
      .0455554440.
      .0444444430.
      ..00333300..
      ....0000....`,
    marca: `
      .RR.
      RMMR
      RMMR
      .RR.`,
  },
};
