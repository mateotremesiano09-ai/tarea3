'use strict';
/* =========================================================
   Íconos pixel art de la interfaz (reemplazan a los emojis).
   Cada ícono es de 16x16: una grilla de letras (cada letra es un color de ICON_PAL, el punto es transparente)
   o una función que dibuja. Se les agrega contorno, se agrandan x8 y quedan como clases CSS:
   <i class="ic ic-sol"></i>. El navegador los achica parejo a cualquier tamaño.
   ========================================================= */
const ICON_PAL = {
  W: '#ffffff', w: '#fbefd5', c: '#dfe6e9', g: '#a4b0be', G: '#636e72',
  y: '#f7c548', Y: '#ffe58a', o: '#e8932c', O: '#c0661a',
  r: '#e74c3c', R: '#a93226', p: '#ff9f9a',
  b: '#74b9ff', B: '#3a78c2', i: '#c8e6ff',
  s: '#2ecc71', S: '#1e8449', e: '#a8e6a0',
  n: '#8d6e63', N: '#5d4037', l: '#d7a86e', L: '#f0c890',
  d: '#5c4a5e', D: '#46384a', q: '#7a6680', k: '#2a1b22',
};
const STAR = [
  '................', '.......Yy.......', '......YYyy......', '......Yyyo......', '.....YYyyyo.....', '.YYYYYyyyyyyyoo.',
  '..YYYyyyyyyyoo..', '...YYyyyyyyoo...', '....Yyyyyyyo....', '....Yyyyyyoo....', '...YYyy..yyoo...', '...Yyy....yyo...',
  '..YYy......yoo..', '..Yy........yo..', '................', '................',
];
const ICON_SRC = {
  pause: () => { for (const x of [3, 10]) { r(x, 2, 3, 12, '#fbefd5'); r(x + 2, 2, 1, 12, '#dfe6e9'); } },
  play: () => { for (let j = 0; j < 12; j++) { const w = 1 + 2 * Math.min(j, 11 - j); r(4, 2 + j, w, 1, '#fbefd5'); if (j > 5) r(3 + w, 2 + j, 1, 1, '#dfe6e9'); } },
  turbo: [
    '................', '........r.......', '........rr......', '.......rrr......', '.......rorr.....', '......rroor.....',
    '.....rrooorr....', '....rrooyoorr...', '....rooyyyoor...', '...rrooyyyyoor..', '...rooyyYYyyor..', '...rooyYYYYyor..',
    '...rrooyYYyoor..', '....rrooyyoorr..', '.....rrrooorr...', '................',
  ],
  crate: [
    '................', '....s...........', '...rrr....yy....', '..rprrr..yYyy...', '..rrrrr.yyyyoy..', '.NNNNNNNNNNNNNN.',
    '.NLLLLLLLLLLLLN.', '.NllllllllllllN.', '.NnnnnnnnnnnnnN.', '.NLLLLLLLLLLLLN.', '.NllllllllllllN.', '.NnnnnnnnnnnnnN.',
    '.NLLLLLLLLLLLLN.', '.NllllllllllllN.', '.NNNNNNNNNNNNNN.', '................',
  ],
  gear: () => {
    const C = '#dfe6e9', D = '#a4b0be';
    r(6, 1, 4, 2, C); r(6, 13, 4, 2, D); r(1, 6, 2, 4, C); r(13, 6, 2, 4, D);
    r(2, 2, 3, 3, C); r(11, 2, 3, 3, C); r(2, 11, 3, 3, D); r(11, 11, 3, 3, D);
    ell(2, 2, 12, 12, D); ell(2, 2, 11, 11, C);
    ell(5, 5, 6, 6, '#5c4a5e'); r(6, 6, 2, 1, '#46384a');
  },
  note: [
    '................', '................', '.........WWW....', '.........Wwww...', '.........W..ww..', '.........W...w..',
    '.........W......', '.........W......', '.........W......', '.........W......', '.....wwwwW......', '....wwwwwW......',
    '....wwwwwc......', '....wwwwcc......', '.....wccc.......', '................',
  ],
  sound: [
    '................', '................', '.......w........', '......ww.....w..', '.....www..w...w.', '.wwwwwww...w..w.',
    '.wcccwww...w..w.', '.wcccwww...w..w.', '.wcccwww...w..w.', '.wwwwwww...w..w.', '.....www..w...w.', '......ww.....w..',
    '.......w........', '................', '................', '................',
  ],
  mute: [
    '................', '................', '.......w........', '......ww........', '.....www........', '.wwwwwww.rr..rr.',
    '.wcccwww..rrrr..', '.wcccwww...rr...', '.wcccwww..rrrr..', '.wwwwwww.rr..rr.', '.....www........', '......ww........',
    '.......w........', '................', '................', '................',
  ],
  sol: () => {
    const Y = '#f7c548';
    r(7, 1, 2, 2, Y); r(7, 13, 2, 2, Y); r(1, 7, 2, 2, Y); r(13, 7, 2, 2, Y);
    r(3, 3, 2, 2, Y); r(11, 3, 2, 2, Y); r(3, 11, 2, 2, Y); r(11, 11, 2, 2, Y);
    ell(4, 4, 8, 8, '#e8932c'); ell(4, 4, 7, 7, Y); r(6, 6, 2, 2, '#ffe58a');
  },
  nube: () => {
    ell(7, 1, 8, 8, '#f7c548'); r(9, 3, 2, 2, '#ffe58a');
    ell(1, 6, 8, 7, '#dfe6e9'); ell(4, 4, 8, 8, '#ffffff'); ell(8, 7, 7, 6, '#ffffff'); r(2, 9, 12, 4, '#ffffff'); r(2, 12, 12, 1, '#dfe6e9');
  },
  lluvia: () => {
    ell(1, 3, 8, 7, '#a4b0be'); ell(4, 1, 8, 8, '#c8d1d6'); ell(8, 4, 7, 6, '#c8d1d6'); r(2, 6, 12, 4, '#c8d1d6'); r(2, 9, 12, 1, '#a4b0be');
    for (const [x, y] of [[3, 11], [7, 12], [11, 11]]) { r(x, y, 2, 3, '#74b9ff'); r(x, y, 1, 1, '#c8e6ff'); }
  },
  calor: () => {
    r(7, 1, 2, 1, '#dfe6e9'); r(6, 2, 4, 8, '#dfe6e9'); r(6, 2, 1, 8, '#ffffff');
    r(7, 4, 2, 7, '#e74c3c'); ell(4, 9, 8, 6, '#e74c3c'); r(5, 10, 2, 2, '#ff9f9a');
    for (const y of [3, 5, 7]) r(10, y, 2, 1, '#a4b0be');
  },
  frio: [
    '................', '.......ii.......', '.....i.ii.i.....', '......iiii......', '..i....ii....i..', '...ii..ii..ii...',
    '....iibiibii....', '.iiiiiibbiiiiii.', '.iiiiiibbiiiiii.', '....iibiibii....', '...ii..ii..ii...', '..i....ii....i..',
    '......iiii......', '.....i.ii.i.....', '.......ii.......', '................',
  ],
  box: [
    '................', '.gggggggggggggg.', '.gDDDDDDDDDDDDg.', '.gDdddddddddddg.', '.gDdddddddddddg.', '.gDdddddddddddg.',
    '.gDdddddddddddg.', '.gDdddddddddddg.', '.gDdddddddddddg.', '.gDdddddddddddg.', '.gDdddddddddddg.', '.gDdddddddddddg.',
    '.gDdddddddddddg.', '.gDdddddddddddg.', '.gggggggggggggg.', '................',
  ],
  done: [
    '................', '.eeeeeeeeeeeeeS.', '.essssssssssssS.', '.essssssssssssS.', '.esssssssssWWsS.', '.essssssssWWssS.',
    '.esssssssWWsssS.', '.esWWsssWWssssS.', '.essWWsWWsssssS.', '.esssWWWssssssS.', '.essssWsssssssS.', '.essssssssssssS.',
    '.essssssssssssS.', '.essssssssssssS.', '.SSSSSSSSSSSSSS.', '................',
  ],
  star: STAR,
  star0: STAR.map(row => row.replace(/Y/g, 'q').replace(/y/g, 'd').replace(/o/g, 'D')),
  pizza: [
    '................', '.LLLLLLLLLLLLLL.', '.lllllllllllllN.', '..Yyyyyyyyyyyo..', '..Yrrryyyyyyyo..', '...rpryyyyyyo...',
    '...rrryyyrrro...', '....Yyyyyrpr....', '....Yyyyyrrr....', '.....Yyyyyo.....', '.....Yrrryo.....', '......rpro......',
    '......rrro......', '.......yo.......', '.......o........', '................',
  ],
  house: [
    '................', '.......RR...NN..', '......RrrR..NN..', '.....RrrrrR.NN..', '....RrrrrrrRNN..', '...RrrrrrrrrRN..',
    '..RrrrrrrrrrrR..', '.RRRRRRRRRRRRRR.', '..wwwwwwwwwwwc..', '..wbbwwwwNNNwc..', '..wbbwwwwNnNwc..', '..wwwwwwwNnNwc..',
    '..wwwwwwwNyNwc..', '..wwwwwwwNnNwc..', '..cccccccccccc..', '................',
  ],
  chef: [
    '................', '.....WWWWWW.....', '...WWWWWWWWWW...', '..WWWWWWWWWWWc..', '.WWWWWWWWWWWWcc.', '.WWWWWWcWWWWWcc.',
    '.WWWWWWcWWWWccc.', '..WWWWWcWWWWcc..', '...WWWWcWWWcc...', '...WWWWWWWWcc...', '...gggggggggg...', '...WWWWWWWWWW...',
    '...WWWWWWWWWc...', '...gggggggggg...', '................', '................',
  ],
  mega: [
    '................', '................', '..........R.....', '........rrR.....', '......rrrrR..w..', '..gg.rrrrrR...w.',
    '.ggggrrrrrR...w.', '.ggggrrrrrR...w.', '..gg.rrrrrR...w.', '......rrrrR..w..', '......NNrrR.....', '......NN..R.....',
    '......NN........', '................', '................', '................',
  ],
  coin: () => {
    ell(1, 1, 14, 14, '#c0661a'); ell(1, 1, 13, 13, '#f7c548'); ell(3, 3, 9, 9, '#e8b730');
    const D = '#a8641a';
    r(7, 3, 2, 10, D); r(5, 4, 5, 2, D); r(5, 6, 2, 1, D); r(5, 7, 6, 2, D); r(9, 9, 2, 1, D); r(5, 10, 5, 2, D);
    r(3, 3, 2, 2, '#ffe58a');
  },
  chart: () => {
    r(1, 13, 14, 1, '#a4b0be');
    for (const [x, h, c, l] of [[2, 4, '#e74c3c', '#ff7b6b'], [5, 7, '#f7c548', '#ffe58a'], [8, 5, '#74b9ff', '#c8e6ff'], [11, 10, '#2ecc71', '#a8e6a0']]) { r(x, 13 - h, 3, h, c); r(x, 13 - h, 1, h, l); }
  },
  trophy: [
    '................', '..YYYYYYYYYYoo..', '.yyYWyyyyyyyoyo.', '.y.YWyyyyyyyo.o.', '.y.Yyyyyyyyyo.o.', '..yYyyyyyyyyoo..',
    '...Yyyyyyyyyo...', '....Yyyyyyyo....', '.....Yyyyyo.....', '......Yyoo......', '.......yo.......', '.......yo.......',
    '.....YYyyoo.....', '....nnnnnnnn....', '....NNNNNNNN....', '................',
  ],
  lock: [
    '................', '................', '.....gggggg.....', '....gg....gg....', '....g......g....', '....g......g....',
    '...YYYYYYYYYY...', '...YyyyyyyyyO...', '...YyyyyyyyyO...', '...YyyyNNyyyO...', '...YyyyNNyyyO...', '...YyyyNNyyyO...',
    '...YyyyyyyyyO...', '...OOOOOOOOOO...', '................', '................',
  ],
};
(function buildIcons() {
  let css = '';
  for (const [name, src] of Object.entries(ICON_SRC)) {
    if (Array.isArray(src) && (src.length !== 16 || src.some(row => row.length !== 16))) throw new Error('Ícono mal armado: ' + name);
    const c = outlined(16, 16, () => {
      if (typeof src === 'function') src();
      else src.forEach((row, y) => [...row].forEach((ch, x) => { if (ICON_PAL[ch]) r(x, y, 1, 1, ICON_PAL[ch]); }));
    });
    css += `.ic-${name}{background-image:url(${upscale(c, 8).toDataURL()})}`;
  }
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();
// Cursores pixel: flecha y mano (12x12, al doble de tamaño)
const CURSORS = {
  arrow: ['k...........', 'kk..........', 'kwk.........', 'kwwk........', 'kwwwk.......', 'kwwwwk......', 'kwwwwwk.....', 'kwwwwwwk....', 'kwwwwkkk....', 'kwkwwk......', 'kk.kwwk.....', '....kk......'],
  hand:  ['...kk.......', '..kwwk......', '..kwwk......', '..kwwkkkk...', '..kwwkwwkkk.', 'kkkwwkwwkwwk', 'kwkwwwwwwwwk', 'kwwwwwwwwwwk', '.kwwwwwwwwwk', '..kwwwwwwwk.', '...kwwwwwk..', '....kkkkk...'],
};
(function buildCursors() {
  for (const [name, rows] of Object.entries(CURSORS)) {
    const c = document.createElement('canvas'), sc = 2;
    c.width = rows[0].length * sc; c.height = rows.length * sc;
    const g = c.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ICON_PAL[ch]) { g.fillStyle = ICON_PAL[ch]; g.fillRect(x * sc, y * sc, sc, sc); } }));
    const hot = name === 'hand' ? '7 1' : '1 1';
    document.documentElement.style.setProperty('--cur-' + name, `url(${c.toDataURL()}) ${hot}`);
  }
})();
const ic = (name, title = '') => `<i class="ic ic-${name}"${title ? ` title="${esc(title)}"` : ''} aria-hidden="true"></i>`;
// Estrellas de reputación como íconos (la fuente pixel no tiene ★)
const starIcons = (n, of = 5) => `<span class="stars">${ic('star').repeat(n)}${ic('star0').repeat(of - n)}</span>`;
// Barrita de nivel (reemplaza a ▮▯)
const meter = (n, of) => `<span class="meter">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(of - n)}</span>`;
