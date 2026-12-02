// Lanza Cuchillos (px 5): tronco 32x32 (simétrico: se espeja en x y en y), cuchillo 5x15 y manzana 7x7.
const arriba = [
  '...........00000',
  '........000NNNNN',
  '......00NNNNNNNN',
  '.....0NNNkkkkkkk',
  '....0NNkkkkkkkkk',
  '...0NNkkkkkkkkkk',
  '..0NNkkkKKKKKKKK',
  '..0NkkkkkkkkkkkK',
  '.0NNkkKkkkkkkkkk',
  '.0NkkKkkNNNNNNNN',
  '.0NkkkkNNkkkkkkk',
  '0NNkKkNkkkkkkkkk',
  '0NkkKkNkkKKKKKKK',
  '0NkkkkNkKkkkkkkk',
  '0NkKkkNkKkkNNNNN',
  '0NkKkkNkKkNNkkkk',
];
module.exports = {
  sprites: {
    tronco: { espejo: true, cuadros: [...arriba, ...[...arriba].reverse()].join('\n') },
    cuchillo: `
      ..0..
      .050.
      .054.
      .054.
      .054.
      .054.
      .054.
      00000
      0yYy0
      .0N0.
      .0N0.
      .0n0.
      .0N0.
      .0n0.
      .000.`,
    manzana: `
      ...0G..
      .00n00.
      0R5RRR0
      0R5RRr0
      0RRRRr0
      .0Rrr0.
      ..000..`,
  },
};
