// Genera los PNG de pixel art a partir de los dibujos en juegos/arte/*.js
//   node juegos/tools/arte.js            (todos)
//   node juegos/tools/arte.js serpiente  (solo uno)
// Cada dibujo es una grilla de caracteres: 1 carácter = 1 píxel con el color de arte/_paleta.js.
// Salida por archivo de arte:
//   assets/<archivo>/<sprite>.png  → los PNG reales (tiras horizontales si tiene varios cuadros)
//   assets/<archivo>.js            → los mismos PNG embebidos, para que el juego abra con doble clic
//                                     (Chrome no deja leer PNG sueltos desde file://)
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const RAIZ = path.join(__dirname, '..'), ARTE = path.join(RAIZ, 'arte'), SALIDA = path.join(RAIZ, 'assets');
const PALETA = require(path.join(ARTE, '_paleta.js'));

// ---------- PNG (RGBA 8 bits) ----------
const TABLA = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = TABLA[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(tipo, datos) {
  const largo = Buffer.alloc(4); largo.writeUInt32BE(datos.length);
  const td = Buffer.concat([Buffer.from(tipo), datos]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([largo, td, c]);
}
function png(w, h, rgba) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const crudo = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) rgba.copy(crudo, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(crudo, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---------- dibujos ----------
// un cuadro es un string multilínea; "espejo: true" completa la mitad derecha reflejando la izquierda
function filas(texto, espejo, donde) {
  const f = texto.split('\n').map(l => l.trim()).filter(Boolean);
  if (!f.length) throw new Error(`${donde}: dibujo vacío`);
  return f;
}
function normalizar(def, donde) {
  const d = typeof def === 'string' || Array.isArray(def) ? { cuadros: def } : def;
  let cuadros = (Array.isArray(d.cuadros) ? d.cuadros : [d.cuadros]).map((c, i) => filas(c, d.espejo, `${donde} cuadro ${i}`));
  // filas cortas: se completan con transparente a la derecha hasta el ancho máximo de todos los cuadros
  const max = Math.max(...cuadros.flat().map(l => l.length));
  cuadros = cuadros.map(c => c.map(l => l.padEnd(max, '.')));
  if (d.espejo) cuadros = cuadros.map(c => c.map(l => l + [...l].reverse().join('')));
  const alto = cuadros[0].length, ancho = cuadros[0][0].length;
  cuadros.forEach((c, i) => {
    if (c.length !== alto) throw new Error(`${donde} cuadro ${i}: tiene ${c.length} filas y el primero ${alto}`);
    c.forEach((fila, y) => { if (fila.length !== ancho) throw new Error(`${donde} cuadro ${i} fila ${y}: ancho ${fila.length}, se esperaba ${ancho}\n  "${fila}"`); });
  });
  return { cuadros, ancho, alto };
}
function rasterizar({ cuadros, ancho, alto }, paleta, donde) {
  const W = ancho * cuadros.length, buf = Buffer.alloc(W * alto * 4);
  cuadros.forEach((c, i) => c.forEach((fila, y) => [...fila].forEach((ch, x) => {
    if (!(ch in paleta)) throw new Error(`${donde} cuadro ${i} fila ${y} col ${x}: color "${ch}" no está en la paleta`);
    const col = paleta[ch]; if (!col) return;
    const [r, g, b] = hex(col), o = (y * W + i * ancho + x) * 4;
    buf[o] = r; buf[o + 1] = g; buf[o + 2] = b; buf[o + 3] = 255;
  })));
  return png(W, alto, buf);
}

function construir(nombre) {
  const mod = require(path.join(ARTE, nombre + '.js'));
  const paleta = Object.assign({}, PALETA, mod.paleta || {});
  const dir = path.join(SALIDA, nombre); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.png')) fs.unlinkSync(path.join(dir, f)); // sin restos de sprites borrados
  const paquete = {};
  for (const [clave, def] of Object.entries(mod.sprites)) {
    const n = normalizar(def, `${nombre}/${clave}`);
    const datos = rasterizar(n, paleta, `${nombre}/${clave}`);
    fs.writeFileSync(path.join(dir, clave + '.png'), datos);
    paquete[clave] = ['data:image/png;base64,' + datos.toString('base64'), n.ancho, n.alto, n.cuadros.length];
  }
  const extra = mod.extra ? `;window.ARTE['${nombre}'].__extra=${JSON.stringify(mod.extra)}` : '';
  fs.writeFileSync(path.join(SALIDA, nombre + '.js'), `// generado por tools/arte.js desde arte/${nombre}.js — no editar a mano\n(window.ARTE = window.ARTE || {})['${nombre}'] = ${JSON.stringify(paquete)}${extra};\n`);
  return Object.keys(paquete).length;
}

// la paleta también va al navegador, para que los juegos usen los mismos colores en rect/txt
fs.mkdirSync(SALIDA, { recursive: true });
fs.writeFileSync(path.join(SALIDA, '_paleta.js'), `// generado por tools/arte.js\nwindow.PALETA = ${JSON.stringify(Object.fromEntries(Object.entries(PALETA).filter(([, v]) => v)))};\n`);

const pedidos = process.argv.slice(2);
const todos = fs.readdirSync(ARTE).filter(f => f.endsWith('.js') && !f.startsWith('_')).map(f => f.slice(0, -3));
let total = 0, errores = 0;
for (const n of pedidos.length ? pedidos : todos) {
  try { total += construir(n); } catch (e) { errores++; console.error('ERROR', e.message); }
}
console.log(`${total} sprites generados${errores ? `, ${errores} archivos con errores` : ''}`);
process.exitCode = errores ? 1 : 0;
module.exports = { png };
