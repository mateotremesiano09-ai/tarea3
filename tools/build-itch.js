'use strict';
/* =========================================================
   Arma el zip para subir a itch.io (proyecto HTML5).
   Uso:  node tools/build-itch.js          → dist/pizzeria-pixel-web.zip
         node tools/build-itch.js --demo   → dist/pizzeria-pixel-demo-web.zip (versión demo)
   El zip lleva index.html en la raíz, como pide itch.io. No necesita instalar nada.
   ========================================================= */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const DEMO = process.argv.includes('--demo');
const OUT = path.join(ROOT, 'dist');
const NAME = DEMO ? 'pizzeria-pixel-demo-web.zip' : 'pizzeria-pixel-web.zip';

// Archivos del juego: la página, los estilos, la fuente (con su licencia) y los scripts que carga index.html
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = ['index.html', 'style.css', 'fonts.css', 'fonts/OFL.txt', ...[...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1])];
for (const f of files) if (!fs.existsSync(path.join(ROOT, f))) throw new Error('Falta el archivo ' + f);

// CRC32 para el zip
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xFFFFFFFF; for (const b of buf) c = CRC[(c ^ b) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

const parts = [], central = [];
let offset = 0;
for (const f of files) {
  let data = fs.readFileSync(path.join(ROOT, f));
  if (DEMO && f === 'js/data.js') {
    const src = data.toString('utf8');
    if (!src.includes('const DEMO_BUILD = false;')) throw new Error('No encontré DEMO_BUILD en js/data.js');
    data = Buffer.from(src.replace('const DEMO_BUILD = false;', 'const DEMO_BUILD = true;'));
  }
  const comp = zlib.deflateRawSync(data, { level: 9 }), crc = crc32(data), name = Buffer.from(f, 'utf8');
  // cabecera local: versión 2.0, nombres en UTF-8, comprimido con deflate, fecha 1/1/1980
  const h = Buffer.alloc(30);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8);
  h.writeUInt16LE(0, 10); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc, 14);
  h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(name.length, 26); h.writeUInt16LE(0, 28);
  parts.push(h, name, comp);
  // entrada del directorio central
  const c = Buffer.alloc(46);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10);
  c.writeUInt16LE(0, 12); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(data.length, 24);
  c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
  central.push(c, name);
  offset += h.length + name.length + comp.length;
}
const dir = Buffer.concat(central), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);

fs.mkdirSync(OUT, { recursive: true });
const zip = Buffer.concat([...parts, dir, end]);
fs.writeFileSync(path.join(OUT, NAME), zip);
console.log(`Listo: dist/${NAME} (${files.length} archivos, ${Math.round(zip.length / 1024)} KB)${DEMO ? ' — versión DEMO' : ''}`);
if (!/const ITCH_URL = '\S+'/.test(fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8'))) {
  console.log('Aviso: ITCH_URL en js/data.js está vacío. Cuando tengas la página, poné el link para que aparezca en Opciones' + (DEMO ? ' y al final de la demo.' : '.'));
}
