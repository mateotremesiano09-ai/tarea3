// Sprites compartidos por varios juegos (vidas, monedas, explosiones...). Dibujados a mano.
module.exports = {
  sprites: {
    moneda: [`
      ..0000..
      .0YYYY0.
      0YY5YYy0
      0Y5YYYy0
      0YYYYYy0
      0YYYyyy0
      .0yyyy0.
      ..0000..`, `
      ...00...
      ..0YY0..
      ..05Y0..
      ..0YY0..
      ..0YY0..
      ..0Yy0..
      ..0yy0..
      ...00...`, `
      ...00...
      ...0y0..
      ...0y0..
      ...0y0..
      ...0y0..
      ...0y0..
      ...0y0..
      ...00...`, `
      ...00...
      ..0YY0..
      ..0Y50..
      ..0YY0..
      ..0YY0..
      ..0yY0..
      ..0yy0..
      ...00...`],
    corazon: `
      .00..00.
      0RR00RR0
      0R5RRRR0
      0RRRRRr0
      .0RRRr0.
      ..0Rr0..
      ...00...`,
    corazonVacio: `
      .00..00.
      02200220
      02....20
      02....20
      .02..20.
      ..0220..
      ...00...`,
    estrella: { espejo: true, cuadros: `
      ....0
      ...0Y
      ...0Y
      0000Y
      0YYY5
      .0YYY
      ..0YY
      .0YY0
      .00..` },
    explosion: { espejo: true, cuadros: [`
      ........
      ........
      ........
      ........
      ........
      ........
      ......OO
      .....OYY
      .....OYY
      ......OO
      ........
      ........
      ........
      ........
      ........
      ........`, `
      ........
      ........
      ........
      .....O..
      ....OOO.
      ...OYYOO
      ...OY55Y
      ..OOY55Y
      ..OOY55Y
      ...OY55Y
      ...OYYOO
      ....OOO.
      .....O..
      ........
      ........
      ........`, `
      ........
      ...R..o.
      ....oOOo
      ...oOOYO
      ..oOYYYY
      .RoOY55Y
      ..oY5555
      .oOY5555
      .oOY5555
      ..oY5555
      .RoOY55Y
      ..oOYYYY
      ...oOOYO
      ....oOOo
      ...R..o.
      ........`, `
      ........
      ..3.....
      .....33.
      ...3.333
      ..33.2.3
      .333..2.
      ..3....2
      .3......
      .3......
      ..3....2
      .333..2.
      ..33.2.3
      ...3.333
      .....33.
      ..3.....
      ........`] },
  },
};
