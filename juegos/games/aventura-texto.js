// Aventura de Texto (Phaser, pixel art): parser simple de verbo + objeto. Escapá de la mansión.
// Cada sala tiene su ilustración pixel. Rejugable: el código de la caja cambia siempre y la linterna
// puede estar escondida en la alacena de la cocina o en el baúl del ático.
// Cadena del puzzle: linterna (cocina) → sótano oscuro → llave del estudio → libro con el código
// (biblioteca) → caja fuerte del estudio → llave dorada → puerta principal.
const SALAS = {
  hall: { n: 'Hall de entrada', d: 'Un hall polvoriento. Al norte está la puerta principal, cerrada con una cerradura dorada. Hay pasillos al este y al oeste, y una escalera que sube.', s: { este: 'biblioteca', oeste: 'cocina', arriba: 'atico', sur: 'jardin' } },
  biblioteca: { n: 'Biblioteca', d: 'Estantes hasta el techo. Un libro rojo sobresale de los demás. Al norte hay una puerta de roble.', s: { oeste: 'hall', norte: 'estudio' } },
  cocina: { n: 'Cocina', d: 'Huele a humedad. Hay una alacena y una escotilla en el piso que baja al sótano.', s: { este: 'hall', abajo: 'sotano' } },
  sotano: { n: 'Sótano', d: 'Hace frío. Entre cajas viejas brilla algo metálico.', oscuro: true, s: { arriba: 'cocina' } },
  estudio: { n: 'Estudio', d: 'Un escritorio enorme y, detrás, una caja fuerte con un teclado de 4 dígitos.', s: { sur: 'biblioteca' } },
  atico: { n: 'Ático', d: 'Telarañas por todos lados. Un baúl viejo y cerrado. Por la ventana se ve el jardín.', s: { abajo: 'hall' } },
  jardin: { n: 'Jardín', d: 'El jardín está rodeado por un muro altísimo. No hay salida por acá. Una estatua sostiene un cartel.', s: { norte: 'hall' } },
};
const OBJ = {
  linterna: { en: 'cocina', d: 'Una linterna vieja, pero funciona.', oculto: 'alacena' },
  'llave de hierro': { en: 'sotano', d: 'Una llave de hierro con una E grabada.' },
  libro: { en: 'biblioteca', d: 'Un libro rojo.', fijo: true },
  cartel: { en: 'jardin', d: 'El cartel dice: "La respuesta está entre las páginas del rojo".', fijo: true },
  'llave dorada': { en: null, d: 'Una llave dorada y pesada.' },
};
const ALIAS = { n: 'norte', s: 'sur', e: 'este', o: 'oeste', sube: 'arriba', subir: 'arriba', baja: 'abajo', bajar: 'abajo', agarrar: 'tomar', coger: 'tomar', agarro: 'tomar', tomo: 'tomar', miro: 'mirar', l: 'mirar', i: 'inventario', inv: 'inventario', examinar: 'mirar', revisar: 'mirar', leo: 'leer', abro: 'abrir', uso: 'usar' };

function decir(g, t) { g.log.push(t); }
function describir(g) {
  const s = SALAS[g.sala];
  if (s.oscuro && !g.inv.includes('linterna')) return decir(g, `<b>${s.n}</b><br>Está completamente oscuro. No ves nada. Mejor volver arriba.`);
  const aca = Object.entries(OBJ).filter(([k, o]) => o.en === g.sala && !o.fijo && !o.oculto).map(([k]) => k);
  decir(g, `<b>${s.n}</b><br>${s.d}${aca.length ? '<br>Ves: ' + aca.join(', ') + '.' : ''}<br><small>Salidas: ${Object.keys(s.s).join(', ')}</small>`);
}
function comando(g, txt) {
  const pal = txt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\b(el|la|los|las|a|al|de|del|con|en|hacia|un|una)\b/g, ' ').split(/\s+/).filter(Boolean);
  if (!pal.length) return;
  g.turnos++; decir(g, `<span style="color:#7fb0ff">&gt; ${txt}</span>`);
  let [v, ...resto] = pal; v = ALIAS[v] || v; const obj = resto.join(' ');
  const dirs = ['norte', 'sur', 'este', 'oeste', 'arriba', 'abajo'];
  if (dirs.includes(v) || v === 'ir') {
    const d = dirs.includes(v) ? v : ALIAS[obj] || obj, s = SALAS[g.sala];
    if (g.sala === 'hall' && d === 'norte') return decir(g, g.abierta ? 'Salís por la puerta principal...' : 'La puerta principal está cerrada con una cerradura dorada.'), g.abierta && fin(g);
    if (g.sala === 'biblioteca' && d === 'norte' && !g.estudioAbierto) return decir(g, 'La puerta de roble está cerrada con llave. Tiene una E grabada.');
    if (!s.s[d]) return decir(g, 'No podés ir para ese lado.');
    g.sala = s.s[d]; g.sfx('click'); return describir(g);
  }
  if (v === 'mirar' && !obj) return describir(g);
  if (v === 'inventario') return decir(g, g.inv.length ? 'Llevás: ' + g.inv.join(', ') + '.' : 'No llevás nada.');
  if (v === 'ayuda') return decir(g, 'Probá: norte/sur/este/oeste/arriba/abajo, mirar, mirar [cosa], tomar [cosa], abrir [cosa], leer [cosa], usar [cosa], inventario.');
  // objeto nombrado: entre los que coinciden, preferir el que está acá o en el inventario
  const cand = Object.keys(OBJ).filter(k => obj && (k === obj || obj.includes(k.split(' ')[0])));
  const exacta = cand.filter(k => k.split(' ').filter(w => w !== 'de').every(w => obj.includes(w)));
  const pool = exacta.length ? exacta : cand;
  const clave = pool.find(k => g.inv.includes(k) || OBJ[k].en === g.sala) || pool[0];
  if (v === 'abrir' && /baul/.test(obj) && g.sala === 'atico') { if (OBJ.linterna.oculto === 'baul') { delete OBJ.linterna.oculto; g.sfx('coin'); return decir(g, 'Abrís el baúl: hay una linterna.'); } return decir(g, 'El baúl está vacío.'); }
  if (v === 'abrir' && /alacena/.test(obj) && g.sala === 'cocina' && OBJ.linterna.oculto !== 'alacena') return decir(g, 'La alacena está vacía.');
  if (v === 'abrir' && /alacena/.test(obj) && g.sala === 'cocina') { if (OBJ.linterna.oculto) { delete OBJ.linterna.oculto; g.sfx('coin'); return decir(g, 'Abrís la alacena: hay una linterna.'); } return decir(g, 'La alacena está vacía.'); }
  if (v === 'abrir' && /puerta/.test(obj) && g.sala === 'biblioteca') { if (g.inv.includes('llave de hierro')) { g.estudioAbierto = true; g.sfx('power'); return decir(g, 'La llave de hierro entra justo. La puerta de roble se abre.'); } return decir(g, 'Está cerrada con llave.'); }
  if (v === 'abrir' && /puerta/.test(obj) && g.sala === 'hall') { if (g.inv.includes('llave dorada')) { g.abierta = true; g.sfx('power'); return decir(g, '¡La cerradura dorada cede! La puerta principal está abierta. Ya podés ir al norte.'); } return decir(g, 'Necesitás una llave dorada.'); }
  if ((v === 'abrir' || v === 'usar') && /caja|fuerte|teclado/.test(obj) && g.sala === 'estudio') return decir(g, g.cajaAbierta ? 'La caja ya está abierta.' : 'Pide un código de 4 dígitos. Escribí: código 0000');
  if ((v === 'codigo' || v === 'clave' || v === 'escribir') && g.sala === 'estudio') {
    if (resto[0] === String(g.codigo)) { g.cajaAbierta = true; OBJ['llave dorada'].en = 'estudio'; g.sfx('win'); return decir(g, '¡Clic! La caja fuerte se abre. Adentro hay una llave dorada.'); }
    g.sfx('bad'); return decir(g, 'Código incorrecto. La caja emite un pitido.');
  }
  if (v === 'leer' || (v === 'mirar' && clave)) {
    if (clave === 'libro' && g.sala === 'biblioteca') return decir(g, `Abrís el libro rojo. En una página, alguien subrayó: "${g.codigo}".`);
    if (clave === 'cartel' && g.sala === 'jardin') return decir(g, OBJ.cartel.d);
    if (clave && (g.inv.includes(clave) || OBJ[clave].en === g.sala) && !OBJ[clave].oculto) return decir(g, OBJ[clave].d);
    return decir(g, 'No ves eso por acá.');
  }
  if (v === 'tomar') {
    if (!clave || OBJ[clave].en !== g.sala || OBJ[clave].oculto || (SALAS[g.sala].oscuro && !g.inv.includes('linterna'))) return decir(g, 'No hay eso para tomar.');
    if (OBJ[clave].fijo) return decir(g, 'No se puede llevar.');
    OBJ[clave].en = null; g.inv.push(clave); g.add(10); g.sfx('coin'); return decir(g, `Tomaste: ${clave}.`);
  }
  if (v === 'usar' && clave) return decir(g, g.inv.includes(clave) ? 'Probá "abrir" lo que quieras abrir.' : 'No tenés eso.');
  decir(g, 'No entendí. Escribí "ayuda".');
}
function fin(g) { g.score = Math.max(50, 400 - g.turnos * 5); g.win(`Escapaste de la mansión en ${g.turnos} turnos`); }
// pasa el registro (con etiquetas simples) a renglones de texto plano de hasta n caracteres
function renglonesLog(log, n) {
  const out = [];
  for (const l of log) {
    const orden = l.includes('&gt;');
    const limpio = l.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>');
    for (const parr of limpio.split('\n')) {
      let lin = '';
      for (const w of parr.split(' ')) { if ((lin + ' ' + w).trim().length > n) { out.push([lin.trim(), orden]); lin = w; } else lin += ' ' + w; }
      out.push([lin.trim(), orden]);
    }
    out.push(['', false]);
  }
  return out;
}

const W = 720, H = 560, BOT = ['norte', 'sur', 'este', 'oeste', 'arriba', 'abajo', 'mirar', 'inventario', 'ayuda'];
Kit.game({
  w: W, h: H, px: 6, bg: '0', medallas: [150, 250, 320],
  controls: 'Escribí órdenes como "norte", "abrir alacena", "tomar linterna", "leer libro", "inventario" y Enter',
  init(g) {
    const escondite = g.pick(['alacena', 'baul']);
    for (const [k, o] of Object.entries({ linterna: escondite === 'baul' ? 'atico' : 'cocina', 'llave de hierro': 'sotano', libro: 'biblioteca', cartel: 'jardin', 'llave dorada': null })) OBJ[k].en = o;
    OBJ.linterna.oculto = escondite;
    g.sala = 'hall'; g.inv = []; g.turnos = 0; g.log = []; g.buf = ''; g.codigo = g.ri(1000, 9999); g.abierta = g.estudioAbierto = g.cajaAbierta = false;
    decir(g, 'Te despertás en una mansión desconocida. Tenés que encontrar la forma de salir. (Escribí "ayuda" si te trabás.)');
    describir(g);
  },
  update(g) {
    for (const k of g.pressed) {
      if (k === 'Enter') { const t = g.buf.trim(); g.buf = ''; if (t) comando(g, t); }
      else if (k === 'Backspace') g.buf = g.buf.slice(0, -1);
      else if (k.length === 1 && g.buf.length < 40) g.buf += k;
    }
    if (g.pide) { comando(g, g.pide); g.pide = null; }
    g.hud(`Turnos ${g.turnos}`);
  },
  draw(g) {
    const oscuro = SALAS[g.sala].oscuro && !g.inv.includes('linterna');
    g.spr(g.sala, 0, 0, { ox: 0, oy: 0, s: W / 32 * 0.5, t: oscuro ? '0' : null });
    g.rect(W / 2, 0, W / 2, 18 * W / 64, '1');
    g.txt(SALAS[g.sala].n, W * 0.75, 20, { s: 3, c: 'Y' });
    g.txt(`Llevás: ${g.inv.join(', ') || 'nada'}`, W / 2 + 10, 60, { al: 'l', s: 1, c: '4' });
    g.txt(`Salidas: ${Object.keys(SALAS[g.sala].s).join(', ')}`, W / 2 + 10, 80, { al: 'l', s: 1, c: '4' });
    BOT.forEach((b, i) => { if (g.boton(b, W / 2 + 10 + (i % 3) * 118, 100 + Math.floor(i / 3) * 22, 112, 20, { s: 1, desactivado: !g.playing })) g.pide = b; });
    const top = 18 * W / 64 + 8, lineas = renglonesLog(g.log.slice(-12), 70), max = Math.floor((H - top - 44) / 14);
    lineas.slice(-max).forEach(([l, orden], i) => g.txt(l, 12, top + 8 + i * 14, { al: 'l', s: 1.6, c: orden ? 'C' : '5', sombra: false }));
    g.rect(0, H - 34, W, 34, '2');
    g.txt('> ' + g.buf + (Math.floor(g.t * 2) % 2 ? '_' : ''), 12, H - 17, { al: 'l', s: 2, c: 'Y' });
  },
});
