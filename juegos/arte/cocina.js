// Cocina rápida (px 3): las ocho capas de la hamburguesa (pan de abajo/arriba se arma con el mismo dibujo),
// cliente (contento / apurado / enojado) con gorro de VIP opcional, mostrador y plato.
module.exports = {
  sprites: {
    capas: [`
      ....0000000000000000....
      ..00kkKKkkkKKkkkkKKk00..
      .0kkK5kkkkkkk5kkkkkkk0..
      0kkkkkkkkkkkkkkkkkkkkkk0
      0KKKKKKKKKKKKKKKKKKKKKK0
      .0000000000000000000000.`, `
      ........................
      .0000000000000000000000.
      0nNnnNnnnNnnNnnnNnnNnnn0
      0NnnNnnNnnnNnnNnnNnnnNn0
      .0000000000000000000000.
      ........................`, `
      ........................
      0000000000000000000000..
      0YYYYYYYYYYYYYYYYYYYYYY0
      .0YYY0YYYYYYY0YYYYYY00..
      ..00..0000000.000000....
      ........................`, `
      ........................
      .0..0..0..0..0..0..0..0.
      0G00G00G00G00G00G00G00G0
      0GGLGGGLGGGLGGGLGGGLGGG0
      .00000000000000000000000
      ........................`, `
      ........................
      ..000000000..000000000..
      .0RRRR5RRR0..0RRRR5RRR0.
      .0RRMMMMRR0..0RRMMMMRR0.
      ..000000000..000000000..
      ........................`, `
      ........................
      ....0000000000000000....
      ..0055555555555555500...
      .0555555YYYY5555555550..
      ..00555555555555555500..
      ....0000000000000000....`, `
      ........................
      .0000000000000000000000.
      0MMrMMMrMMMrMMMrMMMrMMM0
      0r5rr5rr5rr5rr5rr5rr5rr0
      .0000000000000000000000.
      ........................`, `
      ........................
      ..0000000..00000000.....
      .0m5mmmm0.0m5mmmmm0.....
      .0mmmmmm0.0mmmmmmm0.....
      ..0000000..00000000.....
      ........................`],
    cliente: [`
      ....000000....
      ...0nnnnnn0...
      ..0nkkkkkkn0..
      ..0k0kkk0kk0..
      ..0kkkkkkkk0..
      ..0kk0000kk0..
      ...0kk00kk0...
      ....0kkkk0....
      ..0044444400..
      .044444444440.
      .044444444440.
      .044444444440.`, `
      ....000000....
      ...0nnnnnn0...
      ..0nkkkkkkn0..
      ..0k0kkk0kk0..
      ..0kkkkkkkk0..
      ..0kk0000kk0..
      ...0kkkkkk0...
      ....0kkkk0....
      ..0044444400..
      .044444444440.
      .044444444440.
      .044444444440.`, `
      ....000000....
      ...0nnnnnn0...
      ..0nkkkkkkn0..
      ..0R0kkk0Rk0..
      ..0kkkkkkkk0..
      ..0kkk00kkk0..
      ...0k0kk0k0...
      ....0kkkk0....
      ..0044444400..
      .044444444440.
      .044444444440.
      .044444444440.`],
    gorro: `
      ....0000......
      ..00YYYY00....
      .0YY5YYYYY0...
      00000000000000`,
    mostrador: `
      nnnnnnnnnnnnnnnn
      kkkkkkkkkkkkkkkk
      NNNNNNNNNNNNNNNN
      NNnNNNNNNNNnNNNN
      NNNNNNNNNNNNNNNN
      NNNNNNnNNNNNNNNN`,
    plato: `
      ..000000000000000000000000..
      .05555555555555555555555550.
      0544444444444444444444444450
      .04444444444444444444444440.
      ..000000000000000000000000..`,
  },
};
