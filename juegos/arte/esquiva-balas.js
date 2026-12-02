// Esquiva balas: tres balas de energía, navecita del jugador 12x14 y el jefe (ojo mecánico) 20x20 (x4).
module.exports = {
  sprites: {
    'eb-b1': `
      ..000..
      .0MMM0.
      0MM5MM0
      0M555M0
      0MM5MM0
      .0MMM0.
      ..000..`,
    'eb-b2': `
      .000.
      0C5C0
      05550
      0C5C0
      .000.`,
    'eb-b3': `
      ...000...
      ..0YYY0..
      .0YY5YY0.
      0YY555YY0
      0Y55555Y0
      0YY555YY0
      .0YY5YY0.
      ..0YYY0..
      ...000...`,
    'eb-yo': `
      .....00.....
      ....0mm0....
      ....0mm0....
      ...0m55m0...
      ...0mPPm0...
      ..0mPPPPm0..
      ..0mPPPPm0..
      .0mPPPPPPm0.
      .0mPPPPPPm0.
      0mPP0PP0PPm0
      0PP00PP00PP0
      0P0.0000.0P0
      00.0OYYO0.00
      ....0OO0....`,
    'eb-jefe': `
      .......000000.......
      .....00pPPPPp00.....
      ....0pPPmmmmPPp0....
      ...0pPmm0000mmPp0...
      ..0pPm00555500mPp0..
      ..0Pm0055555500mP0..
      .0pPm0555MM5550mPp0.
      .0Pm055MMRRMM550mP0.
      .0Pm05MMRRRRMM50mP0.
      .0Pm05MRR00RRM50mP0.
      .0Pm05MRR00RRM50mP0.
      .0Pm05MMRRRRMM50mP0.
      .0Pm055MMRRMM550mP0.
      .0pPm0555MM5550mPp0.
      ..0Pm0055555500mP0..
      ..0pPm00555500mPp0..
      ...0pPmm0000mmPp0...
      ....0pPPmmmmPPp0....
      .....00pPPPPp00.....
      .......000000.......`,
  },
};
