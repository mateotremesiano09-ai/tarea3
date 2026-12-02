// Blackjack: cartas compartidas (arte/_cartas.js), paño de la mesa y fichas de apuesta (se tiñen por valor).
module.exports = {
  sprites: {
    ...require('./_cartas.js'),
    pano: `
      gggggggggggggggg
      gggggggGgggggggg
      gggggggggggggggg
      ggGggggggggggggg
      gggggggggggggGgg
      gggggggggggggggg
      gggggGgggggggggg
      gggggggggggggggg
      gggggggggggGgggg
      gggggggggggggggg
      gGgggggggggggggg
      gggggggggggggggg
      ggggggggGggggggg
      gggggggggggggggg
      gggggggggggggggG
      gggggggggggggggg`,
    ficha: `
      ....000000....
      ..0055555500..
      .055444444550.
      .054455554450.
      05445400454450
      05445000054450
      05450444405450
      05450444405450
      05445000054450
      05445400454450
      .054455554430.
      .044444444430.
      ..0033333300..
      ....000000....`,
  },
};
