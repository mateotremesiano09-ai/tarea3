// Puntería (px 4): diana de 16x16, diana dorada, cartel de "no disparar" (rehén), mira y agujero de bala.
module.exports = {
  sprites: {
    escenario: `
      nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
      NNNNNNNNNNNNNNNkNNNNNNNNNNNNNNNN
      NNNNkNNNNNNNNNNNNNNNNNNNNNNkNNNN
      NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN
      NNNNNNNNN0NNNNNNNNNNNNNNNNNNNNNN
      NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN
      nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
      nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
      NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN
      NNNNNNNNNNNNNNNNNNNNNNNNkNNNNNNN
      NNNNNNNNNNkNNNNNNNNNNNNNNNNNNNNN
      NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN
      NNNNNNNNNNNNNNNNNNNNNNNNNNN0NNNN
      NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN
      nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
      nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn`,
    diana: `
      .....000000.....
      ...0055555500...
      ..05RRRRRRRR50..
      .05RR555555RR50.
      .0RR5RRRRRR5RR0.
      05R5RR5555RR5R50
      05R5R5RRRR5R5R50
      05R5R5R00R5R5R50
      05R5R5R00R5R5R50
      05R5R5RRRR5R5R50
      05R5RR5555RR5R50
      .0RR5RRRRRR5RR0.
      .05RR555555RR50.
      ..05RRRRRRRR50..
      ...0055555500...
      .....000000.....`,
    dorada: `
      .....000000.....
      ...00YYYYYY00...
      ..0YOOOOOOOOY0..
      .0YOOYYYYYYOOY0.
      .0OOYOOOOOOYOO0.
      0YOYOOYYYYOOYOY0
      0YOYOY5OOOYOYOY0
      0YOYOYO00OYOYOY0
      0YOYOYO00OYOYOY0
      0YOYOYOOOOYOYOY0
      0YOYOOYYYYOOYOY0
      .0OOYOOOOOOYOO0.
      .0YOOYYYYYYOOY0.
      ..0YOOOOOOOOY0..
      ...00YYYYYY00...
      .....000000.....`,
    rehen: `
      ..000000000000..
      .05555555555550.
      0555500000055550
      0555055555505550
      0550555005550550
      0505550550555050
      0505505555055050
      0505055555505050
      0505055555505050
      0505505555055050
      0505550550555050
      0550555005550550
      0555055555505550
      0555500000055550
      .05555555555550.
      ..000000000000..`,
    mira: `
      ......LL......
      ......LL......
      ..............
      ......00......
      .....0..0.....
      ....0....0....
      LL.0..LL..0.LL
      LL.0..LL..0.LL
      ....0....0....
      .....0..0.....
      ......00......
      ..............
      ......LL......
      ......LL......`,
    agujero: `
      .00.
      0110
      0110
      .00.`,
  },
};
