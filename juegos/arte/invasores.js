// Invasores (px 3): tres aliens de 10x8 con 2 cuadros, cañón, platillo, balas y bonus.
module.exports = {
  sprites: {
    alienA: [`
      ...0000...
      ..0mmmm0..
      .0mMmmMm0.
      0mm5mm5mm0
      0mmmmmmmm0
      .0m0mm0m0.
      .0m0..0m0.
      ..0....0..`, `
      ...0000...
      ..0mmmm0..
      .0mMmmMm0.
      0mm5mm5mm0
      0mmmmmmmm0
      .0m0mm0m0.
      0m0....0m0
      .0......0.`],
    alienB: [`
      ..0....0..
      ...0..0...
      ..0YYYY0..
      .0Y5YY5Y0.
      0YYYYYYYY0
      0Y0YYYY0Y0
      0Y0....0Y0
      ...0..0...`, `
      ..0....0..
      0..0..0..0
      0.0YYYY0.0
      0YY5YY5YY0
      0YYYYYYYY0
      .0YYYYYY0.
      ..0Y..Y0..
      .0Y0..0Y0.`],
    alienC: [`
      ...0000...
      .00GGGG00.
      0GGGGGGGG0
      0GG55GG55G
      0GGGGGGGG0
      ..0G00G0..
      .0G0GG0G0.
      0G0....0G0`, `
      ...0000...
      .00GGGG00.
      0GGGGGGGG0
      0GG55GG55G
      0GGGGGGGG0
      ..0G00G0..
      .0G0GG0G0.
      ..0G..G0..`],
    canon: `
      ......000......
      .....0cC0......
      .....0cC0......
      .000000c000000.
      0cCCCCCCCCCCCc0
      0cCC5CCCCCCCCc0
      0bbbbbbbbbbbbb0
      .0000000000000.`,
    platillo: `
      .....000000.....
      ...00MMMMMm00...
      ..0MM55MMMMmm0..
      .00000000000000.
      0RRYRRYRRYRRYRR0
      .0rrrrrrrrrrrr0.
      ..00........00..`,
    bala: `
      5
      5
      Y
      Y`,
    balaMala: `
      .O.
      O..
      .O.
      ..O
      .O.`,
    escudo: `
      LG
      Gg`,
  },
};
