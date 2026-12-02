// Fábrica de galletas (px 4): galleta grande de 24x24 con chips, miga que salta y los seis edificios (12x12).
module.exports = {
  sprites: {
    galleta: `
      ........00000000........
      ......00kkkkkkkk00......
      ....00kkkkkkkkkkKK00....
      ...0kkkkNNkkkkkkkkKK0...
      ..0kkkkkNNkkkkkkkkkKK0..
      ..0kkkkkkkkkkkkNNkkkK0..
      .0kkkkkkkkkkkkkNNkkkKK0.
      .0kkNNkkkkkkkkkkkkkkkK0.
      0kkkNNkkkkkkkkkkkkkkkKK0
      0kkkkkkkkkkNNkkkkkkkkKK0
      0kkkkkkkkkkNNkkkkkkkkkK0
      0kkkkkkkkkkkkkkkkNNkkKK0
      0kkkkkNNkkkkkkkkkNNkkKK0
      0kkkkkNNkkkkkkkkkkkkkKK0
      0KkkkkkkkkkkkkkkkkkkKKK0
      0KkkkkkkkkkNNkkkkkkkKKK0
      .0KkkkkkkkkNNkkkkkkKKK0.
      .0KkkNNkkkkkkkkkkkKKKK0.
      ..0KkNNkkkkkkkkkkKKKK0..
      ..0KKkkkkkkkkkkKKKKKK0..
      ...0KKKkkkkkkKKKKKKK0...
      ....00KKKKKKKKKKKK00....
      ......00KKKKKKKK00......
      ........00000000........`,
    miga: `
      .00.
      0kK0
      0KN0
      .00.`,
    edif: [`
      ....0.......
      ....00......
      ....050.....
      ....0550....
      ....05550...
      ....055550..
      ....0555000.
      ....050.....
      ....00.050..
      ....0...050.
      ........00..
      ............`, `
      ...000000...
      ..05555550..
      ..0kkkkkk0..
      ..0k0kk0k0..
      ..0kkkkkk0..
      ..0k0000k0..
      ...0kkkk0...
      ..0MMMMMM0..
      .0MM5MM5MM0.
      .0MMMMMMMM0.
      .0kMMMMMMk0.
      ..00000000..`, `
      ..00000000..
      .0nnnnnnnn0.
      .0n000000n0.
      .0n0OYYO0n0.
      .0n0ORRO0n0.
      .0n000000n0.
      .0nnnnnnnn0.
      .0n4n4n4nn0.
      .0nnnnnnnn0.
      .0NNNNNNNN0.
      .0000000000.
      ............`, `
      ........00..
      ........0w0.
      .0...0..0w0.
      0w0.0w0.0w0.
      0w000w000w0.
      0222222222220
      0252252252250
      0222222222220
      0252252252250
      0222222222220
      0000000000000
      ............`, `
      .....00.....
      ....0550....
      ...055550...
      ..05555550..
      .0000000000.
      .0505050500.
      .0505050500.
      .0505050500.
      .0505050500.
      .0555555550.
      000000000000
      ............`, `
      ....0000....
      ....0LL0....
      ....0LL0....
      ...0LLLL0...
      ..0LL5LLL0..
      .0LLLLLLLL0.
      .0GLLL5LLL0.
      .0GGLLLLLG0.
      ..0GGGGGG0..
      ...000000...
      ............
      ............`],
  },
};
