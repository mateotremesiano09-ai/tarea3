// Trivia (DOM): 15 preguntas al azar de un banco de 45, 15 s por pregunta, 3 vidas. Más rápido = más puntos.
const BANCO = [
  ['Ciencia', '¿Cuál es el planeta más grande del sistema solar?', ['Júpiter', 'Saturno', 'Neptuno', 'Tierra']],
  ['Ciencia', '¿Qué gas absorben las plantas para hacer fotosíntesis?', ['Dióxido de carbono', 'Oxígeno', 'Nitrógeno', 'Helio']],
  ['Ciencia', '¿Cuántos huesos tiene aproximadamente un adulto?', ['206', '150', '312', '98']],
  ['Ciencia', '¿Cuál es el símbolo químico del oro?', ['Au', 'Ag', 'Or', 'Go']],
  ['Ciencia', '¿A qué temperatura hierve el agua a nivel del mar?', ['100 °C', '90 °C', '120 °C', '80 °C']],
  ['Ciencia', '¿Qué parte de la célula contiene el ADN?', ['El núcleo', 'La membrana', 'El citoplasma', 'La pared']],
  ['Ciencia', '¿Cuál es la velocidad de la luz aproximada?', ['300.000 km/s', '30.000 km/s', '3.000 km/s', '1.000.000 km/s']],
  ['Ciencia', '¿Qué planeta es conocido como el planeta rojo?', ['Marte', 'Venus', 'Mercurio', 'Júpiter']],
  ['Informática', '¿Qué significa HTML?', ['HyperText Markup Language', 'High Transfer Machine Language', 'Home Tool Markup Language', 'Hyperlink Text Mode Language']],
  ['Informática', '¿Cuántos bits tiene un byte?', ['8', '4', '16', '10']],
  ['Informática', '¿Qué protocolo usa normalmente el puerto 443?', ['HTTPS', 'FTP', 'SSH', 'SMTP']],
  ['Informática', 'En SQL, ¿qué comando se usa para leer datos?', ['SELECT', 'GET', 'READ', 'FETCH']],
  ['Informática', '¿Qué estructura de datos funciona como "último en entrar, primero en salir"?', ['Pila', 'Cola', 'Árbol', 'Grafo']],
  ['Informática', '¿Cuál de estos es un sistema de control de versiones?', ['Git', 'Docker', 'Nginx', 'Node']],
  ['Informática', '¿Qué número es 1010 en binario?', ['10', '12', '8', '5']],
  ['Informática', '¿Qué hace el comando "ls" en Linux?', ['Lista archivos', 'Borra archivos', 'Cambia de carpeta', 'Copia archivos']],
  ['Informática', '¿Qué capa del modelo OSI maneja las direcciones IP?', ['Red', 'Transporte', 'Enlace', 'Aplicación']],
  ['Informática', 'En JavaScript, ¿qué devuelve typeof []?', ['"object"', '"array"', '"list"', '"undefined"']],
  ['Informática', '¿Qué es una dirección como 192.168.1.1?', ['Una IP privada', 'Una MAC', 'Un dominio', 'Una IP pública de Google']],
  ['Informática', '¿Qué significa CPU?', ['Unidad Central de Procesamiento', 'Control de Programas Unificado', 'Computadora Personal Universal', 'Central de Puertos USB']],
  ['Geografía', '¿Cuál es la capital de Uruguay?', ['Montevideo', 'Salto', 'Punta del Este', 'Colonia']],
  ['Geografía', '¿Qué río separa Uruguay de Argentina?', ['Río Uruguay', 'Río Negro', 'Río Paraná', 'Río Santa Lucía']],
  ['Geografía', '¿Cuántos departamentos tiene Uruguay?', ['19', '17', '21', '23']],
  ['Geografía', '¿Cuál es el océano más grande?', ['Pacífico', 'Atlántico', 'Índico', 'Ártico']],
  ['Geografía', '¿En qué continente está Egipto?', ['África', 'Asia', 'Europa', 'Oceanía']],
  ['Geografía', '¿Cuál es el país más grande de Sudamérica?', ['Brasil', 'Argentina', 'Perú', 'Colombia']],
  ['Geografía', '¿Cuál es la capital de Japón?', ['Tokio', 'Osaka', 'Kioto', 'Seúl']],
  ['Geografía', '¿Cuál es el río más caudaloso del mundo?', ['Amazonas', 'Nilo', 'Misisipi', 'Yangtsé']],
  ['Historia', '¿En qué año llegó Colón a América?', ['1492', '1810', '1500', '1453']],
  ['Historia', '¿Quién es considerado el prócer de Uruguay?', ['José Artigas', 'San Martín', 'Bolívar', 'Lavalleja']],
  ['Historia', '¿En qué año se jugó el primer Mundial de fútbol?', ['1930', '1950', '1920', '1934']],
  ['Historia', '¿Qué civilización construyó Machu Picchu?', ['Inca', 'Maya', 'Azteca', 'Olmeca']],
  ['Historia', '¿En qué año cayó el Muro de Berlín?', ['1989', '1991', '1975', '2001']],
  ['Historia', '¿Quién pintó la Mona Lisa?', ['Leonardo da Vinci', 'Miguel Ángel', 'Picasso', 'Van Gogh']],
  ['Matemática', '¿Cuánto es 7 × 8?', ['56', '54', '48', '64']],
  ['Matemática', '¿Cuál es la raíz cuadrada de 144?', ['12', '14', '11', '16']],
  ['Matemática', '¿Cuántos grados suman los ángulos de un triángulo?', ['180', '360', '90', '270']],
  ['Matemática', '¿Cuál es el valor aproximado de π?', ['3,1416', '2,7182', '1,6180', '3,0000']],
  ['Matemática', '¿Cuánto es 2 elevado a la 10?', ['1024', '1000', '512', '2048']],
  ['Matemática', '¿Cuál de estos es un número primo?', ['17', '21', '27', '33']],
  ['Deportes', '¿Cuántos jugadores tiene un equipo de fútbol en cancha?', ['11', '10', '9', '12']],
  ['Deportes', '¿Cuántas veces ganó Uruguay la Copa del Mundo?', ['2', '1', '3', '4']],
  ['Deportes', '¿En qué deporte se usa un "birdie"?', ['Golf', 'Tenis', 'Básquet', 'Rugby']],
  ['Deportes', '¿Cada cuántos años se hacen los Juegos Olímpicos de verano?', ['4', '2', '5', '3']],
  ['Deportes', '¿Cuántos puntos vale un triple en básquet?', ['3', '2', '4', '1']],
];

function pregunta(g) {
  if (g.idx >= g.qs.length) { g.add(g.vidas * 50); return g.win(`${g.ok} de ${g.qs.length} correctas`); }
  const [cat, q, ops] = g.qs[g.idx];
  g.orden = g.shuffle([0, 1, 2, 3]); g.tq = 15; g.resp = false;
  g.el.innerHTML = `<p class="ui-msg">Pregunta ${g.idx + 1} de ${g.qs.length} · <b>${cat}</b> · Vidas ${'● '.repeat(g.vidas)}</p>
    <div class="ui-big" style="font-size:22px;margin:16px 0;min-height:60px">${q}</div>
    <div style="display:grid;gap:8px">${g.orden.map((o, i) => `<button class="ui-btn" style="text-align:left;padding:12px" data-i="${i}">${i + 1}. ${ops[o]}</button>`).join('')}</div>
    <div style="height:8px;background:#26304d;border-radius:4px;margin-top:12px;overflow:hidden"><div id="tv-t" style="height:100%;background:#5b8cff"></div></div>`;
  g.el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => responder(g, +b.dataset.i)));
}
function responder(g, i) {
  if (!g.playing || g.resp) return;
  g.resp = true;
  const btns = g.el.querySelectorAll('[data-i]'), bien = g.orden.indexOf(0);
  btns[bien].style.background = '#1f6a45';
  if (i === bien) { g.ok++; g.add(10 + Math.ceil(g.tq) * 2); g.sfx('coin'); }
  else { if (i >= 0) btns[i].style.background = '#7a2530'; g.vidas--; g.sfx('bad'); }
  if (g.vidas <= 0) return setTimeout(() => g.over(`${g.ok} correctas`), 900);
  g.idx++; setTimeout(() => g.playing && pregunta(g), 1100);
}

Kit.game({
  dom: true, w: 600,
  controls: 'Clic o teclas 1-4. Cuanto más rápido respondas, más puntos.',
  init(g) { g.qs = g.shuffle([...BANCO]).slice(0, 15); g.idx = 0; g.vidas = 3; g.ok = 0; pregunta(g); },
  update(g, dt) {
    for (let i = 0; i < 4; i++) if (g.hit(String(i + 1))) responder(g, i);
    if (!g.resp) { g.tq -= dt; if (g.tq <= 0) responder(g, -1); }
    const bar = document.getElementById('tv-t'); if (bar) bar.style.width = Math.max(0, g.tq / 15 * 100) + '%';
    g.hud(`Correctas ${g.ok}`);
  },
});
