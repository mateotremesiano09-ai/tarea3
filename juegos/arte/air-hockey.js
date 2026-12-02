// Air Hockey (px 4): mazo 13x13 (el de la CPU se tiñe), disco 8x8 y poste.
const mazo = `
      ....00000....
      ..00BBBBB00..
      .0BBcccccBB0.
      .0BccCCccbB0.
      0BBcC55CccbB0
      0BBcC5CCccbB0
      0BBcCCCcccbB0
      0BBccccccbbB0
      0bBBcccccbBb0
      .0bBBbbbBBb0.
      .0bbBBBBBbb0.
      ..00bbbbb00..
      ....00000....`;
module.exports = {
  sprites: {
    mazo,
    mazoRojo: mazo.replace(/B/g, 'R').replace(/b/g, 'r').replace(/c/g, 'O').replace(/C/g, 'Y'),
    disco: `
      ..0000..
      .022220.
      02333320
      02344320
      02344320
      02333320
      .022220.
      ..0000..`,
    poste: `
      ..0000..
      .0MMMM0.
      0M55MMm0
      0M5MMMm0
      0MMMMMm0
      0MMMmmm0
      .0mmmm0.
      ..0000..`,
  },
};
