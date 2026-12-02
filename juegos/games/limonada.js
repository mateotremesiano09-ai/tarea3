// Puesto de Limonada (Phaser, pixel art): 20 días. Comprás insumos, ajustás receta y precio según el pronóstico.
// La demanda depende del clima, la reputación, el precio y qué tan buena es la receta para ese día.
// Rejugable: clima y eventos al azar, precios de insumos que cambian cada día, y el día se ve pasar:
// la gente camina frente al puesto y compra (o sigue de largo) según cómo te fue.
const W = 680, H = 520;
const CLIMA = [
  { n: 'Soleado', base: 70, temp: [24, 30] }, { n: 'Caluroso', base: 95, temp: [31, 38] },
  { n: 'Nublado', base: 45, temp: [16, 23] }, { n: 'Lluvia', base: 18, temp: [12, 19] },
];
const PRECIO = { limones: [12, 2.4], azucar: [20, 1.6], vasos: [25, 1.0], hielo: [50, 1.5] }; // [cantidad por paquete, costo base]
const NOM = { limones: 'Limones', azucar: 'Azúcar', vasos: 'Vasos', hielo: 'Hielo' };
const plata = n => '$' + n.toFixed(2);

function nuevoDia(g) {
  g.dia++;
  g.clima = g.pick(g.dia < 3 ? CLIMA.slice(0, 2) : CLIMA); g.temp = g.ri(...g.clima.temp);
  g.precios = Object.fromEntries(Object.entries(PRECIO).map(([k, [q, c]]) => [k, +(c * g.rnd(0.85, 1.2)).toFixed(2)]));
  g.evento = Math.random() < 0.15 ? g.pick(['Hay un partido en el parque: más gente', 'Feria en el barrio: más gente', 'Obras en la calle: menos gente']) : '';
  g.inv.hielo = 0; // el hielo se derrite de un día para otro
}
function simular(g) {
  const r = g.receta, jarras = Math.min(Math.floor(g.inv.limones / r.limones), Math.floor(g.inv.azucar / r.azucar));
  const vasosPosibles = Math.min(jarras * 8, g.inv.vasos, r.hielo ? Math.floor(g.inv.hielo / r.hielo) : Infinity);
  // calidad: el ideal es 4 limones y 4 de azúcar por jarra; con calor se quiere más hielo
  const hieloIdeal = g.temp > 30 ? 4 : g.temp > 22 ? 3 : 1;
  const sabor = 1 - (Math.abs(r.limones - 4) + Math.abs(r.azucar - 4)) * 0.09 - Math.abs(r.hielo - hieloIdeal) * 0.08;
  const precioJusto = 0.5 + (g.temp - 10) * 0.05;
  const gente = Math.round(g.clima.base * (0.6 + g.rep / 100) * (g.evento.includes('menos') ? 0.6 : g.evento ? 1.5 : 1) * g.rnd(0.85, 1.15));
  let vendidos = 0, caro = 0, feos = 0;
  for (let i = 0; i < gente && vendidos < vasosPosibles; i++) {
    const quiere = Math.random() < Math.max(0.05, Math.min(0.97, 0.9 - (g.precio - precioJusto) * 0.9));
    if (!quiere) { caro++; continue; }
    if (Math.random() > Math.max(0.15, sabor)) { feos++; continue; }
    vendidos++;
  }
  const jarrasUsadas = Math.ceil(vendidos / 8);
  g.inv.limones -= jarrasUsadas * r.limones; g.inv.azucar -= jarrasUsadas * r.azucar; g.inv.vasos -= vendidos; g.inv.hielo -= vendidos * r.hielo;
  const ganancia = +(vendidos * g.precio).toFixed(2);
  g.plata = +(g.plata + ganancia).toFixed(2);
  const sinStock = vendidos >= vasosPosibles && gente > vendidos + caro + feos;
  g.rep = Math.max(0, Math.min(100, g.rep + (sabor > 0.8 ? 4 : sabor < 0.55 ? -6 : 0) + (caro > gente * 0.5 ? -3 : 1) - (sinStock ? 3 : 0)));
  const notas = [];
  if (caro > gente * 0.35) notas.push('Muchos dijeron que estaba cara.');
  if (feos > vendidos * 0.25) notas.push(r.limones > r.azucar + 1 ? 'Demasiado ácida.' : r.azucar > r.limones + 1 ? 'Demasiado dulce.' : Math.abs(r.hielo - hieloIdeal) > 1 ? (r.hielo < hieloIdeal ? 'Le faltaba hielo.' : 'Demasiado hielo.') : 'No convenció el sabor.');
  if (sinStock) notas.push('Te quedaste sin stock: hubo gente que se fue sin comprar.');
  if (!notas.length) notas.push('¡Clientes contentos!');
  g.reporte = `Día ${g.dia}: pasaron ${gente} personas, vendiste ${vendidos} vasos y ganaste ${plata(ganancia)}. ${notas.join(' ')}`;
  g.historial.push({ dia: g.dia, v: vendidos, gan: ganancia });
  // animación del día: una fila de peatones; la proporción que compra es la de la simulación
  const n = Math.min(40, gente), compran = Math.round(vendidos * n / Math.max(1, gente));
  g.peatones = Array.from({ length: n }, (_, i) => ({ x: -20 - i * 34, compra: i < compran, ropa: g.pick(['R', 'B', 'G', 'P', 'O', 'c']), paro: 0 }));
  g.animDia = 7; g.score = Math.round(g.plata); g.sfx('coin');
}
function cerrarDia(g) {
  if (g.dia >= 20) return g.win(`Terminaste los 20 días con ${plata(g.plata)} (empezaste con $20)`);
  if (g.plata < 1 && Object.values(g.inv).every(v => v < 1)) return g.over('Te fundiste');
  nuevoDia(g);
}
// corta un texto en renglones de hasta n caracteres
function renglones(t, n) { const out = []; for (const w of t.split(' ')) { if (!out.length || (out[out.length - 1] + ' ' + w).length > n) out.push(w); else out[out.length - 1] += ' ' + w; } return out; }

Kit.game({
  w: W, h: H, px: 3, bg: 'C', scoreLabel: 'Plata', medallas: [60, 150, 300],
  controls: 'Mirá el pronóstico, comprá insumos, ajustá receta y precio y abrí el puesto · leé lo que dicen los clientes',
  init(g) {
    g.dia = 0; g.plata = 20; g.rep = 20; g.inv = { limones: 0, azucar: 0, vasos: 0, hielo: 0 };
    g.receta = { limones: 4, azucar: 4, hielo: 2 }; g.precio = 1; g.reporte = ''; g.historial = []; g.animDia = 0; g.peatones = [];
    nuevoDia(g); g.score = 20;
  },
  update(g, dt) {
    if (g.animDia > 0) {
      for (const p of g.peatones) {
        if (p.paro > 0) { p.paro -= dt; if (p.paro <= 0) { g.tone(800, 0.05, 'square', 0.03); p.listo = true; } continue; }
        p.x += 180 * dt;
        if (p.compra && !p.listo && p.x >= 300) { p.x = 300; p.paro = 0.2; }
      }
      if ((g.animDia -= dt) <= 0 || g.peatones.every(p => p.x > W + 20) || g.hit(' ')) { g.animDia = 0; g.peatones = []; cerrarDia(g); }
      return;
    }
    const a = g.pide; g.pide = null; if (!a) return;
    if (a.c && g.plata >= g.precios[a.c]) { g.plata = +(g.plata - g.precios[a.c]).toFixed(2); g.inv[a.c] += PRECIO[a.c][0]; g.sfx('coin'); }
    if (a.r) { g.receta[a.r] = Math.max(a.r === 'hielo' ? 0 : 1, Math.min(8, g.receta[a.r] + a.d)); g.sfx('click'); }
    if (a.p) { g.precio = Math.max(0.1, Math.min(5, +(g.precio + a.p).toFixed(2))); g.sfx('click'); }
    if (a.abrir) simular(g);
  },
  draw(g) {
    // escena: cielo según el clima, vereda y el puesto
    const lluvia = g.clima.n === 'Lluvia', nublado = g.clima.n === 'Nublado' || lluvia;
    g.sky(nublado ? '3' : 'B', nublado ? '4' : 'C');
    if (!nublado) g.spr('sol', 600, 50, { s: 4, r: g.t * 0.3 });
    else for (let i = 0; i < 4; i++) g.spr('nube', (i * 190 + g.t * 15) % (W + 80) - 40, 30 + (i % 2) * 30, { s: 4 });
    if (lluvia) for (let i = 0; i < 30; i++) g.spr('gota', (i * 73 + g.t * 40) % W, (i * 47 + g.t * 300) % 200, { s: 3 });
    g.rect(0, 200, W, 30, '3'); g.rect(0, 200, W, 3, '4');
    g.spr('puesto', 300, 200, { oy: 1, s: 3 });
    g.spr('jarra', 280, 160, { s: 3 }); g.spr('limon', 330, 162, { s: 3 });
    for (const p of g.peatones) if (p.x > -20 && p.x < W + 20) {
      g.spr('cliente', p.x, 214, { oy: 1, s: 3, f: p.paro > 0 ? 0 : Math.floor(g.t * 8 + p.x) % 2 });
      if (p.listo) g.spr('limon', p.x + 10, 184, { s: 2 });
    }
    // panel de gestión
    g.rect(0, 230, W, H - 230, '1');
    g.txt(`Día ${g.dia} de 20 · ${plata(g.plata)} · Reputación ${g.rep}`, 12, 246, { al: 'l', s: 2, c: 'Y' });
    g.txt(`Pronóstico: ${g.clima.n}, ${g.temp} °C${g.evento ? ' · ' + g.evento : ''}`, 12, 268, { al: 'l', s: 1, c: '5' });
    if (g.animDia > 0) { g.txt('Pasa el día... (Espacio para saltar)', W / 2, 380, { s: 2, c: '4' }); return; }
    renglones(g.reporte, 105).slice(0, 2).forEach((r, i) => g.txt(r, 12, 286 + i * 12, { al: 'l', s: 1, c: 'L' }));
    Object.entries(PRECIO).forEach(([k, [q]], i) => {
      const y = 318 + i * 34;
      g.txt(`${NOM[k]}: ${g.inv[k]}`, 12, y + 14, { al: 'l', s: 2 });
      if (g.boton(`+${q} por ${plata(g.precios[k])}`, 160, y, 170, 28, { s: 1, desactivado: g.plata < g.precios[k] || !g.playing })) g.pide = { c: k };
    });
    [['limones', 'Limones/jarra'], ['azucar', 'Azúcar/jarra'], ['hielo', 'Hielo/vaso']].forEach(([k, n], i) => {
      const y = 318 + i * 34;
      g.txt(n, 360, y + 14, { al: 'l', s: 1 });
      if (g.boton('-', 470, y, 28, 28, { s: 2 })) g.pide = { r: k, d: -1 };
      g.txt(g.receta[k], 516, y + 14, { s: 2, c: 'Y' });
      if (g.boton('+', 534, y, 28, 28, { s: 2 })) g.pide = { r: k, d: 1 };
    });
    g.txt('Precio', 360, 434, { al: 'l', s: 1 });
    if (g.boton('-', 470, 420, 28, 28, { s: 2 })) g.pide = { p: -0.05 };
    g.txt(plata(g.precio), 530, 434, { s: 2, c: 'Y' });
    if (g.boton('+', 572, 420, 28, 28, { s: 2 })) g.pide = { p: 0.05 };
    if (g.boton('Abrir el puesto', W / 2 - 110, H - 50, 220, 38, { s: 2, c: 'g', desactivado: !g.playing })) g.pide = { abrir: true };
    g.txt('Una jarra rinde 8 vasos · el hielo se derrite cada noche', 12, H - 8, { al: 'l', s: 1, c: '3' });
  },
});
