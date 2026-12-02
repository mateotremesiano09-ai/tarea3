// Marca juegos como convertidos a Phaser en lista.js:  node tools/marcar.js pong invasores ...
// También sirve para ver el avance:                    node tools/marcar.js --estado
const fs = require('fs'), path = require('path');
const archivo = path.join(__dirname, '..', 'lista.js');
let s = fs.readFileSync(archivo, 'utf8');
const ids = process.argv.slice(2);
if (ids[0] === '--estado') {
  const todos = [...s.matchAll(/\['([a-z0-9-]+)', '[^']*', '[^']*', '([A-Za-z]+)'/g)];
  const arte = new Set(fs.readdirSync(path.join(__dirname, '..', 'arte')).map(f => f.replace('.js', '')));
  const faltan = todos.filter(([, id, motor]) => motor !== 'Phaser' || !arte.has(id)).map(([, id]) => id);
  console.log(`${todos.length - faltan.length}/${todos.length} convertidos. Faltan: ${faltan.join(' ')}`);
} else {
  for (const id of ids) {
    const re = new RegExp(`(\\['${id}', '[^']*', '[^']*', )'[A-Za-z]+'`);
    if (!re.test(s)) { console.error('No encontré', id); process.exitCode = 1; continue; }
    s = s.replace(re, `$1'Phaser'`);
  }
  fs.writeFileSync(archivo, s);
}
