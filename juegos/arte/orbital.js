// Orbital (px 2): sonda con llama, tres tipos de planeta de 16x16 (se escalan según el radio), portal de meta y estrellita.
module.exports = {
  sprites: {
    sonda: [`
      ...00...
      ..0cC0..
      .0c55C0.
      0wwCCww0
      0w0cc0w0
      ..0bb0..
      ...00...
      ........`, `
      ...00...
      ..0cC0..
      .0c55C0.
      0wwCCww0
      0w0cc0w0
      ..0bb0..
      ...YO...
      ....O...`],
    rocoso: `
      .....000000.....
      ...00NNNNNN00...
      ..0NkkNNNNNnN0..
      .0NkkkNNnNNNnn0.
      .0NkNNNnnnNNNn0.
      0NNNNNNnnNNNNNn0
      0NNnNNNNNNNkNNn0
      0NnnnNNNNNkkNnn0
      0NNnNNNNNNNNNnn0
      0NNNNNNnNNNNnnn0
      0NNNNNnnnNNNNnn0
      .0NNNNNnNNNNnn0.
      .0nNNNNNNNNnnn0.
      ..0nnNNNNNnnn0..
      ...00nnnnnn00...
      .....000000.....`,
    gaseoso: `
      .....000000.....
      ...00OOOOOO00...
      ..0YYYYYYYYOO0..
      .0OOOOOOOOOOOo0.
      .0nnnnnnnnnnnn0.
      0YYYYYYYYYYYOOo0
      0OOOOOOOOOOOOoo0
      0nnnOOOnnnnnnnn0
      0YYYYYYYYYYYYOo0
      0OOOOOrrOOOOOoo0
      0nnnnnrrnnnnnnn0
      .0OOOOOOOOOOOo0.
      .0YYYYYYYYYYOo0.
      ..0nnnnnnnnnn0..
      ...00OOOOoo00...
      .....000000.....`,
    helado: `
      .....000000.....
      ...00555555000..
      ..05555CCCCCc0..
      .055CCCCCCCCcc0.
      .05CCC55CCCCCc0.
      0CCCC5555CCCCcb0
      0CCCCC55CCCCccb0
      0CCCCCCCCCCcccb0
      0cCCCCCCC55Cccb0
      0ccCCCCC5555ccb0
      0cccCCCCC55cccb0
      .0bccCCCCCcccb0.
      .0bbcccccccbbb0.
      ..0bbbbbbbbbb0..
      ...00bbbbbb00...
      .....000000.....`,
    portal: [`
      ....000000....
      ..00gGGGGg00..
      .0gG000000Gg0.
      .0G0......0G0.
      0g0........0g0
      0G0........0G0
      0G0........0G0
      0G0........0G0
      0G0........0G0
      0g0........0g0
      .0G0......0G0.
      .0gG000000Gg0.
      ..00gGGGGg00..
      ....000000....`, `
      ....000000....
      ..00GLLLLG00..
      .0GL000000LG0.
      .0L0......0L0.
      0G0........0G0
      0L0........0L0
      0L0........0L0
      0L0........0L0
      0L0........0L0
      0G0........0G0
      .0L0......0L0.
      .0GL000000LG0.
      ..00GLLLLG00..
      ....000000....`],
    estrellita: `
      ...0...
      ..0Y0..
      00YYY00
      0YY5YY0
      .0YYY0.
      .0Y0Y0.
      .00.00.`,
  },
};
