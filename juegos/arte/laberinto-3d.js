// Laberinto 3D (px 1): texturas de 16x16 que el raycaster corta en tajadas de 1 píxel; gema como sprite en 3D.
module.exports = {
  sprites: {
    pared: `
      NNNNNNNnkNNNNNNN
      NkkNNNNnkkNNNNNN
      NNNNNNNnNNNNNNkN
      nnnnnnnnnnnnnnnn
      NNNnkNNNNNNNnkNN
      NNNnNNNNkNNNnNNN
      NNNnNNNNNNNNnNNN
      nnnnnnnnnnnnnnnn
      NNNNNNNnkNNNNNNN
      NNkNNNNnNNNNNkNN
      NNNNNNNnNNNNNNNN
      nnnnnnnnnnnnnnnn
      NNNnkNNNNNNNnkNN
      NkNnNNNNNNkNnNNN
      NNNnNNNNNNNNnNNN
      nnnnnnnnnnnnnnnn`,
    puerta: `
      gggggggggggggggg
      gGGGGGGggGGGGGGg
      gGLLLLGggGLLLLGg
      gGLGGGGggGLGGGGg
      gGLGGGGggGLGGGGg
      gGGGGGGggGGGGGGg
      gGGGGGGggGGGGGGg
      gGGGGGYggYGGGGGg
      gGGGGGYggYGGGGGg
      gGGGGGGggGGGGGGg
      gGLLLLGggGLLLLGg
      gGLGGGGggGLGGGGg
      gGLGGGGggGLGGGGg
      gGGGGGGggGGGGGGg
      gGGGGGGggGGGGGGg
      gggggggggggggggg`,
    gema: `
      ...0000...
      ..0cCCc0..
      .0cC55Cc0.
      0cCCCCCCc0
      0bccCCccb0
      .0bccccb0.
      ..0bccb0..
      ...0bb0...
      ....00....`,
  },
};
