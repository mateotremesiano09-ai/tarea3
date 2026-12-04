// Granja (Phaser, pixel art): parcelas con estados (vacía → sembrada → creciendo → lista), riego necesario para crecer,
// plantas que se secan si no las regás, pedidos con recompensa y 3 días con meta de plata.
const W = 760, H = 520, COLS = 6, FILAS = 4, PS = 72, OX = 30, OY = 110;
const CULT = {
  zanahoria: { costo: 5, tiempo: 8, color: 0xff922b, precio: 12 },
  tomate: { costo: 10, tiempo: 14, color: 0xfa5252, precio: 26 },
  zapallo: { costo: 18, tiempo: 22, color: 0xfab005, precio: 50 },
};
const META = [120, 260, 450];

function pedido(g) {
  const tipos = Object.keys(CULT).slice(0, Math.min(3, 1 + g.dia));
  const items = {}; const n = Phaser.Math.Between(2, 3 + g.dia);
  for (let i = 0; i < n; i++) { const t = Phaser.Utils.Array.GetRandom(tipos); items[t] = (items[t] || 0) + 1; }
  const valor = Object.entries(items).reduce((s, [t, q]) => s + CULT[t].precio * q, 0);
  return { items, pago: Math.round(valor * 1.4), t: 45 };
}

Kit.game({
  medallas: [150, 300, 500],
  w: W, h: H, bg: '#6fbf4a',
  controls: 'Elegí herramienta (1 zanahoria, 2 tomate, 3 zapallo, 4 regar, 5 cosechar) y hacé clic en las parcelas. Cumplí pedidos.',
  scoreLabel: 'Plata',
  phaser: {
    create(g) {
      const sc = this;
      if (!g.siguiente) { g.dia = 1; g.plata = 40; g.inv = { zanahoria: 0, tomate: 0, zapallo: 0 }; } g.siguiente = false;
      g.parcelas = []; g.herr = 'zanahoria'; g.tiempo = 120; g.pedidos = [pedido(g), pedido(g)];
      sc.add.tileSprite(0, 0, W, H, 'gr-pasto').setOrigin(0).setTileScale(4);
      sc.add.rectangle(OX - 10, OY - 10, COLS * PS + 20, FILAS * PS + 20, 0x5a3510, 0.5).setOrigin(0).setStrokeStyle(4, 0x3a2a12);
      for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) {
        const x = OX + c * PS, y = OY + f * PS;
        const base = sc.add.image(x + PS / 2, y + PS / 2, 'gr-tierra').setScale((PS - 6) / 16).setInteractive({ useHandCursor: true });
        const p = { x, y, base, estado: 'vacia', cult: null, prog: 0, agua: 0, seca: 0, g: sc.add.graphics(), planta: sc.add.image(x + PS / 2, y + PS / 2, 'gr-planta').setScale(4).setVisible(false), gota: sc.add.image(x + PS - 16, y + 16, 'gr-gota').setScale(3).setVisible(false) };
        base.on('pointerdown', () => usar(g, p)); g.parcelas.push(p);
      }
      // herramientas
      // botón de texto pixel: rectángulo + texto en un contenedor (reenvía el clic y permite cambiar el color de fondo)
      const botonTxt = (x, y, txt, col) => {
        const t = g.texto(0, 0, txt, { s: 1.5 }).setOrigin(0, 0.5), w = t.width + 16;
        const r = sc.add.rectangle(-8, 0, w, 26, Phaser.Display.Color.HexStringToColor(col).color).setOrigin(0, 0.5).setStrokeStyle(2, 0x0e0b1a).setInteractive({ useHandCursor: true });
        const c = sc.add.container(x + 8, y + 13, [r, t]); c.width = w;
        r.on('pointerdown', () => c.emit('pointerdown'));
        c.setBackgroundColor = k => { r.setFillStyle(Phaser.Display.Color.HexStringToColor(k).color); return c; };
        return c;
      };
      g.botones = {}; let bx = OX;
      ['zanahoria', 'tomate', 'zapallo', 'regar', 'cosechar'].forEach((h, i) => {
        const b = botonTxt(bx, 60, `${i + 1} ${h}${CULT[h] ? ' $' + CULT[h].costo : ''}`, '#3a2a12');
        b.on('pointerdown', () => { g.herr = h; g.sfx('click'); }); g.botones[h] = b; bx += b.width + 8;
      });
      g.info = g.texto(OX, 18, '', { s: 2 }).setOrigin(0, 0.5);
      const PX = OX + COLS * PS + 30, txtInfo = (x, y) => g.texto(x, y, '', { s: 1.5 }).setOrigin(0, 0).setMaxWidth(270 / 1.5);
      g.panelInfo = txtInfo(PX, OY - 10);
      g.ped = [0, 1].map(i => txtInfo(PX, OY + 84 + i * 120));
      g.entregar = [0, 1].map(i => { const b = botonTxt(PX, OY + 134 + i * 120, 'Entregar', '#1971c2'); b.on('pointerdown', () => entregar(g, i)); return b; });
      g.vender = botonTxt(OX + COLS * PS + 30, H - 50, 'Vender todo al mercado (60%)', '#5f3dc4');
      g.vender.on('pointerdown', () => { let s = 0; for (const t in g.inv) { s += Math.round(CULT[t].precio * 0.6) * g.inv[t]; g.inv[t] = 0; } if (s) { g.plata += s; g.sfx('coin'); } });
    },
    update(g, dt) {
      ['zanahoria', 'tomate', 'zapallo', 'regar', 'cosechar'].forEach((h, i) => { if (g.hit(String(i + 1))) g.herr = h; g.botones[h].setBackgroundColor(g.herr === h ? '#e8590c' : '#3a2a12'); });
      for (const p of g.parcelas) {
        if (p.estado === 'creciendo') {
          if (p.agua > 0) { p.agua -= dt; p.prog += dt / CULT[p.cult].tiempo; p.seca = 0; if (p.prog >= 1) { p.estado = 'lista'; g.sfx('coin'); } }
          else if ((p.seca += dt) > 15) { p.estado = 'muerta'; g.sfx('bad'); }
        }
        dibujar(p, g);
      }
      g.pedidos.forEach((o, i) => { if (o && (o.t -= dt) <= 0) { g.pedidos[i] = null; g.sfx('bad'); } if (!g.pedidos[i] && Math.random() < dt * 0.15) g.pedidos[i] = pedido(g); });
      g.tiempo -= dt; g.score = g.plata;
      if (g.tiempo <= 0) {
        if (g.plata < META[g.dia - 1]) return g.over(`Día ${g.dia}: juntaste $${g.plata} y la meta era $${META[g.dia - 1]}`);
        g.sfx('win'); if (g.dia >= 3) return g.win(`Terminaste los 3 días con $${g.plata}`);
        g.dia++; g.siguiente = true; return this.scene.restart();
      }
      g.info.setText(`Día ${g.dia}/3 · $${g.plata} (meta $${META[g.dia - 1]}) · ${Math.ceil(g.tiempo)} s`);
      const inv = Object.entries(g.inv).map(([t, q]) => `${t}: ${q}`).join('   ');
      g.panelInfo.setText(`Cosecha:\n${inv}\n\nPedidos:`);
      g.pedidos.forEach((o, i) => {
        const b = g.entregar[i];
        if (!o) { g.ped[i].setText('(esperando cliente)'); b.setVisible(false); return; }
        g.ped[i].setText(`${Object.entries(o.items).map(([t, q]) => `${q} ${t}`).join(', ')}\nPaga $${o.pago} · ${Math.ceil(o.t)} s`);
        b.setVisible(true).setAlpha(Object.entries(o.items).every(([t, q]) => g.inv[t] >= q) ? 1 : 0.4);
      });
      g.hud(`Herramienta: ${g.herr}`);
    },
  },
});

function usar(g, p) {
  if (!g.playing) return;
  const h = g.herr;
  if (CULT[h] && (p.estado === 'vacia' || p.estado === 'muerta')) {
    if (g.plata < CULT[h].costo) return g.sfx('bad');
    g.plata -= CULT[h].costo; Object.assign(p, { estado: 'creciendo', cult: h, prog: 0, agua: 0, seca: 0 }); g.sfx('click');
  } else if (h === 'regar' && p.estado === 'creciendo') { p.agua = 10; g.tone(700, 0.08, 'sine', 0.04); }
  else if (h === 'cosechar' && p.estado === 'lista') { g.inv[p.cult]++; Object.assign(p, { estado: 'vacia', cult: null }); g.sfx('coin'); }
  else if (h === 'cosechar' && p.estado === 'muerta') { Object.assign(p, { estado: 'vacia', cult: null }); g.sfx('click'); }
  else g.sfx('bad');
}
function entregar(g, i) {
  const o = g.pedidos[i]; if (!o || !g.playing) return;
  if (!Object.entries(o.items).every(([t, q]) => g.inv[t] >= q)) return g.sfx('bad');
  for (const [t, q] of Object.entries(o.items)) g.inv[t] -= q;
  g.plata += o.pago; g.pedidos[i] = null; g.sfx('win');
}
const FRUTO = { zanahoria: 2, tomate: 3, zapallo: 4 };
function dibujar(p, g) {
  const gr = p.g.clear();
  if (p.estado === 'creciendo' && p.agua > 0) p.base.setTint(0x8a6a50); else p.base.clearTint();
  const vis = p.estado === 'creciendo' || p.estado === 'lista' || p.estado === 'muerta';
  p.planta.setVisible(vis);
  if (p.estado === 'creciendo') p.planta.setFrame(p.prog < 0.5 ? 0 : 1).setScale(3 + p.prog);
  if (p.estado === 'lista') p.planta.setFrame(FRUTO[p.cult]).setScale(4 + Math.sin(g.scene.time.now / 200) * 0.15);
  if (p.estado === 'muerta') p.planta.setFrame(5).setScale(4);
  p.gota.setVisible(p.estado === 'creciendo' && p.agua <= 0);
  if (p.estado === 'creciendo') gr.fillStyle(0x000000, 0.4).fillRect(p.x + 8, p.y + PS - 14, PS - 16, 5).fillStyle(0xffd43b).fillRect(p.x + 8, p.y + PS - 14, (PS - 16) * p.prog, 5);
}
