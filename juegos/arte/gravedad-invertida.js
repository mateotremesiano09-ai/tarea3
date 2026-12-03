// Gravedad invertida (a la mitad): cubo con ojo 13x13, pinchos 16x10, bloque 20x20 y cristal 9x12.
module.exports = {
  sprites: {
    escenario: `
      1111111111111111
      1000000000000001
      1000000000000001
      1000000c00000001
      1000000000000001
      1000000000000001
      1000000000000001
      1111111111111111
      0000000100000000
      0000000100000000
      000p000100000000
      0000000100000000
      0000000100000c00
      0000000100000000
      0000000100000000
      1111111111111111`,
    'gi-p': `
      0000000000000
      0cccccccccCC0
      0c55ccccccCC0
      0c5cccccccCC0
      0ccccc000cCC0
      0ccccc050cCC0
      0ccccc000cCC0
      0cccccccccCC0
      0cccccccccCC0
      0ccbbbbbbbCC0
      0cccccccccCC0
      0bbbbbbbbbbb0
      0000000000000`,
    'gi-pincho': `
      ....0.......0...
      ...0M0.....0M0..
      ...0M0.....0M0..
      ..0MRR0...0MRR0.
      ..0MRR0...0MRR0.
      .0MRRRR0.0MRRRR0
      .0MRRRR0.0MRRRR0
      0MRRRRrr0MRRRRrr
      0RRRRRrr0RRRRRrr
      0000000000000000`,
    'gi-bloque': `
      pppppppppppppppppppp
      pmmmmmmmmmmmmmmmmmPp
      pmPPPPPPPPPPPPPPPPPp
      pmPPPPPPPPPPPPPPPPPp
      pmPPmmmmmmmmmmmmPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPmPPPPPPPPPPpPPPp
      pmPPpppppppppppppPPp
      pmPPPPPPPPPPPPPPPPPp
      pmPPPPPPPPPPPPPPPPPp
      pPPPPPPPPPPPPPPPPPPp
      pppppppppppppppppppp`,
    'gi-cristal': `
      ....0....
      ...0Y0...
      ..0Y5Y0..
      ..0Y5YO0.
      .0YY5YYO0
      0YY5YYYO0
      0YYYYYOO0
      .0YYYYO0.
      ..0YYYO0.
      ..0YYO0..
      ...0O0...
      ....0....`,
  },
};
