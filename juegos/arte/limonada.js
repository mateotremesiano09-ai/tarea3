// Puesto de limonada (px 3): puesto con toldo a rayas, jarra, limón, cliente caminando (2 cuadros, se tiñe la ropa),
// sol, nube, gota de lluvia y moneda.
module.exports = {
  sprites: {
    puesto: `
      0000000000000000000000000000
      0RR55RR55RR55RR55RR55RR55RR0
      0RR55RR55RR55RR55RR55RR55RR0
      0RR55RR55RR55RR55RR55RR55RR0
      .0R00R00R00R00R00R00R00R00..
      ..n........................n
      ..n........................n
      ..n........................n
      ..n........................n
      ..n........................n
      0000000000000000000000000000
      0kkkkkkkkkkkkkkkkkkkkkkkkkk0
      0kNNNNNNNNNNNNNNNNNNNNNNNNk0
      0kNYYYYYYYYYYYYYYYYYYYYYYNk0
      0kNY0YY0YYY00YY0YY000Y0YYNk0
      0kNY0YY0YY0YY0Y0YY0YY0Y0YNk0
      0kNY0YY0YY0YY0Y0YY000YYYYNk0
      0kNY00Y00YY00YY00Y0YY0Y0YNk0
      0kNYYYYYYYYYYYYYYYYYYYYYYNk0
      0kNNNNNNNNNNNNNNNNNNNNNNNNk0
      0kkkkkkkkkkkkkkkkkkkkkkkkkk0
      0NNNNNNNNNNNNNNNNNNNNNNNNNN0
      0n0....................0n0..
      0n0....................0n0..
      000....................000..`,
    jarra: `
      .000000..
      0555555000
      0Y5YYYY0.0
      0YYYYYY0.0
      0YYY5YY0.0
      0YYYYYY000
      0YYYYYY0..
      .000000...`,
    limon: `
      ..0000..
      .0YYYY0g
      0Y5YYYY0
      0YYYYYYO
      .0YYYYO0
      ..0000..`,
    cliente: [`
      ..0000..
      .0nnnn0.
      .0kkkk0.
      .0k0k00.
      ..0kk0..
      .044440.
      0k4444k0
      .044440.
      ..0bb0..
      ..0b0b..
      ..00.00.`, `
      ..0000..
      .0nnnn0.
      .0kkkk0.
      .0k0k00.
      ..0kk0..
      .044440.
      .k4444k.
      .044440.
      ..0bb0..
      ..b00b..
      .00..00.`],
    sol: `
      ....Y....
      .Y..Y..Y.
      ..00000..
      ..0YYY0..
      YY0Y5Y0YY
      ..0YYY0..
      ..00000..
      .Y..Y..Y.
      ....Y....`,
    nube: `
      ....0000....
      ..00555500..
      .0555555550.
      055555555550
      044444444440
      .0000000000.`,
    gota: `
      .0.
      0C0
      0b0
      .0.`,
  },
};
