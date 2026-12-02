// Células (px 2): cara (se dibuja encima de cada célula y escala con el tamaño), virus con púas y rayo de velocidad.
module.exports = {
  sprites: {
    cara: [`
      ............
      ..00....00..
      .0550..0550.
      .0500..0500.
      ..00....00..
      ............
      ....0000....
      .....00.....`, `
      ............
      ............
      .0000..0000.
      ............
      ............
      ............
      ....0000....
      .....00.....`],
    virus: `
      .......0..0.......
      ...0..0G00G0..0...
      ..0G00GGGGGG00G0..
      ...0GGGLLGGGGG0...
      .00GGLLGGGGGGGG00.
      0GGGLGGGGgGGGGGGG0
      .0GGGGGGgggGGGGG0.
      ..0GGGGGGgGGGGGG0.
      .0GGGgGGGGGGGgGG0.
      0GGGgggGGGGGgggGG0
      .0GGGgGGGGGGGgGG0.
      ..0GGGGGGGGGGGGG0.
      .0GGGGGGGgGGGGGG0.
      0GGGGGGGgggGGGGGG0
      .00GGGGGGgGGGGG00.
      ...0GGGGGGGGGG0...
      ..0G00GGGGGG00G0..
      ...0..0G00G0..0...
      .......0..0.......`,
    rayo: `
      ...0000
      ..0YY0.
      ..0Y0..
      .0YY000
      .0YYYY0
      000YY0.
      ..0Y0..
      .0Y0...
      .00....`,
  },
};
