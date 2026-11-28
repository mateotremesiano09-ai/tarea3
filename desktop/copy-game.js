'use strict';
// Copia el juego web (index.html, style.css y js/) a desktop/app para empaquetarlo con Electron
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'js'), { recursive: true });
for (const f of ['index.html', 'style.css', 'fonts.css']) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(root, 'fonts', 'OFL.txt'), path.join(out, 'fonts', 'OFL.txt'));   // licencia de la fuente
const scripts = fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js'));
for (const f of scripts) fs.copyFileSync(path.join(root, 'js', f), path.join(out, 'js', f));
console.log(`Juego copiado en desktop/app (${scripts.length} scripts).`);
