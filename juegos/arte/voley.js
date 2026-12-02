// Vóley playa (px 4): fondo de playa generado (cielo en bandas, mar, arena con piedritas y sol), red,
// jugador semicircular en grises (se tiñe azul o rosa) con ojos aparte, y pelota de vóley.
const playa = (() => {
  const f = [];
  for (let y = 0; y < 110; y++) {
    let r = '';
    for (let x = 0; x < 190; x++) {
      let c = y < 20 ? 'B' : y < 45 ? 'C' : y < 75 ? 'c' : 'k';
      if (y >= 75 && y < 80) c = (x + y) % 7 === 0 ? '5' : 'b';
      if (y >= 80) c = (x * 7 + y * 13) % 31 === 0 ? 'K' : (x * 3 + y * 5) % 47 === 0 ? 'n' : 'k';
      if (Math.hypot(x - 30, y - 18) < 9) c = Math.hypot(x - 30, y - 18) < 7 ? 'Y' : 'O';
      r += c;
    }
    f.push(r);
  }
  return f.join('\n');
})();
module.exports = {
  sprites: {
    'vo-playa': playa,
    'vo-red': `
      0550
      0400
      0550
      0400
      0550
      0400
      0550
      0400
      0550
      0400
      0550
      0400
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0330
      0000`,
    'vo-jug': `
      .......000000.......
      .....0055555500.....
      ....055444444440....
      ...05444444444440...
      ..0544444444444440..
      ..0444444444444440..
      .044444444444444430.
      .044444444444444430.
      .044444444444444330.
      .033333333333333330.
      ..0000000000000000..
      ...0110......0110...
      ...0110......0110...
      ...0000......0000...`,
    'vo-ojo': `
      .55.
      5500
      5500
      .55.`,
    'vo-pelota': `
      ..000..
      .05BB0.
      05B55B0
      055BB50
      05B55B0
      .0B550.
      ..000..`,
  },
};
