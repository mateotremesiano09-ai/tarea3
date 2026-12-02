// Arena Mágica (Phaser, pixel art): autómata celular en una grilla de 160x110 que se pinta en una textura de lienzo de Phaser.
// arena cae y se apila, agua fluye, fuego quema madera y aceite, el agua apaga el fuego y hace vapor.
// Rejugable: tres retos al azar por partida (quemar madera, juntar vapor, inundar el piso...) para jugar con un objetivo.
const GW = 160, GH = 110, S = 4, W = GW * S, H = GH * S + 40;
const E = { vacio: 0, arena: 1, agua: 2, piedra: 3, madera: 4, fuego: 5, vapor: 6, aceite: 7 };
const NOMBRES = ['Borrar', 'Arena', 'Agua', 'Piedra', 'Madera', 'Fuego', 'Vapor', 'Aceite'];
const RETOS = [
  ['Quemá toda la madera', g => g.cuenta[E.madera] === 0 && g.huboMadera],
  ['Juntá 400 celdas de vapor a la vez', g => g.cuenta[E.vapor] >= 400],
  ['Llená el mapa con 3000 celdas de agua', g => g.cuenta[E.agua] >= 3000],
  ['Tené 1500 celdas de arena', g => g.cuenta[E.arena] >= 1500],
  ['Prendé 300 celdas de fuego a la vez', g => g.cuenta[E.fuego] >= 300],
  ['Dejá el mapa sin agua', g => g.cuenta[E.agua] === 0],
];
const RGB = [[10, 12, 22], [226, 196, 120], [60, 130, 230], [120, 120, 130], [130, 85, 45], [255, 120, 30], [190, 200, 220], [90, 60, 30]];

Kit.game({
  w: W, h: H, px: 4, bg: '0', noScore: true,
  controls: 'Elegí un material abajo (o teclas 0-7) y pintá con el mouse · probá tirarle fuego a la madera con aceite · + y - cambian el pincel · C limpia todo',
  init(g) {
    g.c = new Uint8Array(GW * GH); g.life = new Uint8Array(GW * GH); g.sel = 1; g.brush = 3;
    g.lienzo = g.scene.textures.exists('arena') ? g.scene.textures.get('arena') : g.scene.textures.createCanvas('arena', GW, GH);
    g.img = g.lienzo.getContext().createImageData(GW, GH); g.cuenta = new Array(8).fill(0); g.huboMadera = true;
    g.retos = g.shuffle(RETOS.map((r, i) => i)).slice(0, 3).map(i => ({ i, ok: false }));
    for (let x = 0; x < GW; x++) for (let y = GH - 3; y < GH; y++) g.c[y * GW + x] = E.piedra;
    // escena de ejemplo para que no arranque vacío: montaña de arena, pileta con agua y una plataforma de madera con aceite
    const pon = (x, y, v) => { if (x >= 0 && y >= 0 && x < GW && y < GH) g.c[y * GW + x] = v; };
    for (let x = 10; x < 60; x++) for (let y = GH - 3 - Math.max(0, 22 - Math.abs(x - 35)); y < GH - 3; y++) pon(x, y, E.arena);
    for (let y = GH - 25; y < GH - 3; y++) { pon(80, y, E.piedra); pon(81, y, E.piedra); pon(118, y, E.piedra); pon(119, y, E.piedra); }
    for (let x = 82; x < 118; x++) for (let y = GH - 18; y < GH - 3; y++) pon(x, y, E.agua);
    for (let x = 125; x < 155; x++) { pon(x, GH - 40, E.madera); pon(x, GH - 41, E.madera); }
    for (let x = 128; x < 152; x++) for (let y = GH - 46; y < GH - 41; y++) pon(x, y, E.aceite);
    for (let y = GH - 39; y < GH - 3; y++) { pon(126, y, E.madera); pon(153, y, E.madera); }
  },
  update(g, dt) {
    for (let i = 0; i <= 7; i++) if (g.hit(String(i))) g.sel = i;
    if (g.hit('+', '=')) g.brush = Math.min(12, g.brush + 1);
    if (g.hit('-')) g.brush = Math.max(1, g.brush - 1);
    if (g.hit('c')) g.c.fill(0);
    if (g.mouse.click && g.mouse.y > GH * S) { const i = Math.floor(g.mouse.x / (W / 8)); if (i >= 0 && i < 8) g.sel = i; }
    else if (g.mouse.down && g.mouse.y < GH * S) {
      const cx = Math.floor(g.mouse.x / S), cy = Math.floor(g.mouse.y / S);
      for (let dy = -g.brush; dy <= g.brush; dy++) for (let dx = -g.brush; dx <= g.brush; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= GW || y >= GH || dx * dx + dy * dy > g.brush * g.brush) continue;
        if (g.sel === 0 || g.sel === 3 || g.sel === 4 || Math.random() < 0.35) { g.c[y * GW + x] = g.sel; g.life[y * GW + x] = g.sel === 5 ? 40 + Math.random() * 40 : g.sel === 6 ? 80 : 0; }
      }
    }
    paso(g);
    g.cuenta.fill(0); for (let i = 0; i < GW * GH; i++) g.cuenta[g.c[i]]++;
    for (const r of g.retos) if (!r.ok && RETOS[r.i][1](g)) { r.ok = true; g.sfx('win'); g.float('¡Reto cumplido!', W / 2, 60, 'Y'); }
  },
  draw(g) {
    const d = g.img.data;
    for (let i = 0; i < GW * GH; i++) {
      const v = g.c[i], [r, gg, b] = RGB[v], n = v === E.fuego ? Math.random() * 80 : v ? ((i * 2654435761) >>> 28) * 3 : 0;
      d[i * 4] = Math.min(255, r + n); d[i * 4 + 1] = Math.min(255, gg + (v === E.fuego ? n : n * 0.6)); d[i * 4 + 2] = b + (v === E.fuego ? 0 : n * 0.3); d[i * 4 + 3] = 255;
    }
    g.lienzo.getContext().putImageData(g.img, 0, 0); g.lienzo.refresh();
    g.spr('arena', 0, 0, { ox: 0, oy: 0, s: S });
    if (g.mouse.y < GH * S) g.circ(g.mouse.x, g.mouse.y, g.brush * S, '5', 0.15);
    g.retos.forEach((r, k) => { g.txt(RETOS[r.i][0], 26, 14 + k * 16, { al: 'l', s: 1, c: r.ok ? 'Y' : '5' }); g.spr('estrella', 12, 14 + k * 16, { s: 1.6, a: r.ok ? 1 : 0.25 }); });
    for (let i = 0; i < 8; i++) {
      const x = i * W / 8;
      g.rect(x + 2, GH * S + 4, W / 8 - 4, 32, i === g.sel ? '5' : '2');
      g.spr('mats', x + 16, GH * S + 20, { s: 2.4, f: i });
      g.txt(NOMBRES[i], x + W / 16 + 10, GH * S + 20, { s: 1, c: i === g.sel ? '0' : '5', sombra: false });
    }
  },
});

function paso(g) {
  const c = g.c, L = g.life, idx = (x, y) => y * GW + x, mov = new Uint8Array(GW * GH);
  const swap = (a, b) => { const t = c[a]; c[a] = c[b]; c[b] = t; const l = L[a]; L[a] = L[b]; L[b] = l; mov[b] = 1; };
  const vacio = i => c[i] === E.vacio, liquido = i => c[i] === E.agua || c[i] === E.aceite;
  for (let y = GH - 1; y >= 0; y--) {
    const izq = Math.random() < 0.5;
    for (let xi = 0; xi < GW; xi++) {
      const x = izq ? xi : GW - 1 - xi, i = idx(x, y), v = c[i];
      if (!v || mov[i] || v === E.piedra || v === E.madera) continue;
      const abajo = y < GH - 1 ? idx(x, y + 1) : -1, d = Math.random() < 0.5 ? 1 : -1;
      const lado = (dx, dy) => { const nx = x + dx, ny = y + dy; return nx >= 0 && nx < GW && ny >= 0 && ny < GH ? idx(nx, ny) : -1; };
      if (v === E.arena) {
        if (abajo >= 0 && (vacio(abajo) || liquido(abajo))) swap(i, abajo);
        else { const a = lado(d, 1), b = lado(-d, 1); if (a >= 0 && (vacio(a) || liquido(a))) swap(i, a); else if (b >= 0 && (vacio(b) || liquido(b))) swap(i, b); }
      } else if (v === E.agua || v === E.aceite) {
        // el aceite flota sobre el agua
        if (abajo >= 0 && (vacio(abajo) || (v === E.agua && c[abajo] === E.aceite))) swap(i, abajo);
        else { const a = lado(d, 1), b = lado(d, 0), e2 = lado(-d, 0); if (a >= 0 && vacio(a)) swap(i, a); else if (b >= 0 && vacio(b)) swap(i, b); else if (e2 >= 0 && vacio(e2)) swap(i, e2); }
      } else if (v === E.fuego) {
        if (--L[i] <= 0) { c[i] = Math.random() < 0.3 ? E.vapor : E.vacio; L[i] = 60; continue; }
        for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
          const n = lado(dx, dy); if (n < 0) continue;
          if ((c[n] === E.madera && Math.random() < 0.04) || (c[n] === E.aceite && Math.random() < 0.3)) { c[n] = E.fuego; L[n] = 50 + Math.random() * 60; }
          if (c[n] === E.agua) { c[n] = E.vapor; L[n] = 80; c[i] = E.vacio; break; }
        }
        const up = lado(g.ri(-1, 1), -1); if (c[i] === E.fuego && up >= 0 && vacio(up) && Math.random() < 0.5) swap(i, up);
      } else if (v === E.vapor) {
        if (--L[i] <= 0) { c[i] = Math.random() < 0.15 ? E.agua : E.vacio; continue; }
        const up = lado(g.ri(-1, 1), -1); if (up >= 0 && vacio(up)) swap(i, up);
      }
    }
  }
}
