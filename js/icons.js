'use strict';
/* =========================================================
   Íconos pixel art de la interfaz (reemplazan a los emojis).
   Cada ícono es una grilla de 9x9: cada letra es un color de ICON_PAL y el punto es transparente.
   Al cargar se dibujan en un canvas y quedan como clases CSS: <i class="ic ic-sol"></i>
   ========================================================= */
const ICON_PAL = {
  w: '#fbefd5', y: '#f7c548', o: '#ff9f43', r: '#e74c3c', b: '#74b9ff', c: '#dfe6e9',
  g: '#c8b6c6', n: '#8d6e63', l: '#d7a86e', s: '#2ecc71', S: '#1e8449', d: '#5c4a5e', k: '#120a16', m: '#a0522d',
};
const ICON_SRC = {
  pause: ['.........', '..ww.ww..', '..ww.ww..', '..ww.ww..', '..ww.ww..', '..ww.ww..', '..ww.ww..', '..ww.ww..', '.........'],
  play:  ['.........', '..w......', '..ww.....', '..www....', '..wwww...', '..www....', '..ww.....', '..w......', '.........'],
  turbo: ['....r....', '...ro....', '...roo.r.', '..roooor.', '..rooyor.', '.rooyyoor', '.royyyyor', '..ryyyyr.', '...rrrr..'],
  crate: ['.........', '.nnnnnnn.', '.nllllln.', '.nlnnnln.', '.nllllln.', '.nlnnnln.', '.nllllln.', '.nnnnnnn.', '.........'],
  gear:  ['....g....', '.g.ggg.g.', '..ggggg..', '.ggg.ggg.', 'ggg...ggg', '.ggg.ggg.', '..ggggg..', '.g.ggg.g.', '....g....'],
  note:  ['.....ww..', '.....www.', '.....w.ww', '.....w..w', '.....w...', '..www....', '.wwww....', '.wwww....', '..ww.....'],
  sound: ['.........', '...w.....', '..ww..w..', 'wwww...w.', 'wwww.w.w.', 'wwww...w.', '..ww..w..', '...w.....', '.........'],
  mute:  ['.........', '...w.....', '..ww.....', 'wwww.r.r.', 'wwww..r..', 'wwww.r.r.', '..ww.....', '...w.....', '.........'],
  sol:   ['....y....', '.y.....y.', '...yyy...', '..yyyyy..', 'y.yyyyy.y', '..yyyyy..', '...yyy...', '.y.....y.', '....y....'],
  nube:  ['.........', '......y..', '...cc.yy.', '..cccc...', '.cccccc..', 'ccccccccc', 'ccccccccc', '.ccccccc.', '.........'],
  lluvia: ['...ccc...', '..ccccc..', '.ccccccc.', 'ccccccccc', '.ccccccc.', '.........', '.b..b..b.', 'b..b..b..', '.........'],
  calor: ['....o....', '.o.....o.', '...rrr...', '..rrrrr..', 'o.rrrrr.o', '..rrrrr..', '...rrr...', '.o.....o.', '....o....'],
  frio:  ['....b....', '.b..b..b.', '..b.b.b..', '...bbb...', 'bbbbbbbbb', '...bbb...', '..b.b.b..', '.b..b..b.', '....b....'],
  box:   ['.........', '.ggggggg.', '.g.....g.', '.g.....g.', '.g.....g.', '.g.....g.', '.g.....g.', '.ggggggg.', '.........'],
  done:  ['.........', '.SSSSSSS.', '.SSSSSwS.', '.SSSSwwS.', '.SwSwwSS.', '.SwwwSSS.', '.SSwSSSS.', '.SSSSSSS.', '.........'],
  star:  ['....y....', '....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '..yy.yy..', '.yy...yy.', '.y.....y.'],
  star0: ['....d....', '....d....', '...ddd...', 'ddddddddd', '.ddddddd.', '..ddddd..', '..dd.dd..', '.dd...dd.', '.d.....d.'],
  pizza: ['..lllll..', '.lyyyyyl.', 'lyyryyryl', 'lyyyyyyyl', 'lyryyyyyl', 'lyyyyryyl', 'lyyyyyyyl', '.lyyyyyl.', '..lllll..'],
  house: ['....r....', '...rrr...', '..rrrrr..', '.rrrrrrr.', 'rrrrrrrrr', '.lllllll.', '.lcl.lcl.', '.lll.lll.', '.lll.lll.'],
  chef:  ['..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'wwwwwwwww', '.wwwwwww.', '..wwwww..', '..wwwww..', '..ggggg..', '.........'],
  mega:  ['.......r.', '.....rrr.', 'ww.rrrrr.', 'wwrrrrrr.', 'wwrrrrrr.', 'ww.rrrrr.', '.....rrr.', '.......r.', '.........'],
  coin:  ['..ooooo..', '.oyyyyyo.', 'oyywyyyyo', 'oyyyyyyyo', 'oyyyyyyyo', 'oyyyyyyyo', 'oyyyyyyyo', '.oyyyyyo.', '..ooooo..'],
  chart: ['.........', '.......s.', '.......s.', '....b..s.', '....b..s.', '.r..b..s.', '.r..b..s.', '.r..b..s.', 'ggggggggg'],
  trophy: ['yyyyyyyyy', 'y.yyyyy.y', 'y.yyyyy.y', '.yyyyyyy.', '..yyyyy..', '...yyy...', '....y....', '..yyyyy..', '..ooooo..'],
  lock:  ['...ggg...', '..g...g..', '..g...g..', '.ggggggg.', '.glllllg.', '.gll.llg.', '.glllllg.', '.ggggggg.', '.........'],
};
(function buildIcons() {
  let css = '';
  for (const [name, rows] of Object.entries(ICON_SRC)) {
    if (rows.length !== 9 || rows.some(row => row.length !== 9)) throw new Error('Ícono mal armado: ' + name);
    const c = document.createElement('canvas');
    c.width = c.height = 9;
    const g = c.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ICON_PAL[ch]) { g.fillStyle = ICON_PAL[ch]; g.fillRect(x, y, 1, 1); } }));
    css += `.ic-${name}{background-image:url(${c.toDataURL()})}`;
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
