// Trivia (Phaser, pixel art): 15 preguntas al azar de un banco de 85, 15 s por pregunta, 3 vidas. Más rápido = más puntos.
// Rejugable: tres comodines por partida (50:50, +10 segundos y saltar), preguntas y respuestas mezcladas
// cada vez y la presentadora que festeja tus aciertos.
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
  ['Informática', '¿Qué puerto usa por defecto SSH?', ['22', '21', '80', '3306']],
  ['Informática', '¿Qué puerto usa por defecto MySQL / MariaDB?', ['3306', '5432', '8080', '27017']],
  ['Informática', '¿Qué comando de Git sube tus commits al repositorio remoto?', ['git push', 'git pull', 'git commit', 'git fetch']],
  ['Informática', '¿Qué comando de Git crea una rama nueva y se cambia a ella?', ['git checkout -b', 'git branch -d', 'git merge', 'git stash']],
  ['Informática', 'En CSS, ¿qué propiedad cambia el color del texto?', ['color', 'font-color', 'text-color', 'background']],
  ['Informática', '¿Qué etiqueta HTML se usa para un enlace?', ['<a>', '<link>', '<href>', '<url>']],
  ['Informática', 'En JavaScript, ¿cuál declara una constante?', ['const', 'let', 'var', 'static']],
  ['Informática', 'En SQL, ¿qué cláusula filtra filas?', ['WHERE', 'ORDER BY', 'GROUP BY', 'HAVING']],
  ['Informática', 'En SQL, ¿qué une filas de dos tablas por una columna en común?', ['JOIN', 'UNION', 'MERGE', 'LINK']],
  ['Informática', '¿Qué es una clave primaria?', ['Un identificador único de cada fila', 'Una contraseña de la base', 'La primera columna siempre', 'Un índice opcional']],
  ['Informática', '¿Qué protocolo traduce nombres de dominio a direcciones IP?', ['DNS', 'DHCP', 'HTTP', 'ARP']],
  ['Informática', '¿Qué protocolo asigna direcciones IP automáticamente?', ['DHCP', 'DNS', 'FTP', 'ICMP']],
  ['Informática', '¿Cuántos bits tiene una dirección IPv4?', ['32', '64', '128', '16']],
  ['Informática', '¿Qué máscara corresponde a /24?', ['255.255.255.0', '255.255.0.0', '255.0.0.0', '255.255.255.255']],
  ['Informática', '¿Qué comando de Linux muestra la carpeta actual?', ['pwd', 'cd', 'ls', 'whoami']],
  ['Informática', '¿Qué comando de Linux cambia los permisos de un archivo?', ['chmod', 'chown', 'mv', 'grep']],
  ['Informática', 'En Docker, ¿qué archivo describe cómo construir una imagen?', ['Dockerfile', 'compose.yml', 'package.json', 'Makefile']],
  ['Informática', '¿Qué hace "docker compose up"?', ['Levanta los servicios definidos', 'Borra los contenedores', 'Sube la imagen a Docker Hub', 'Actualiza Docker']],
  ['Informática', '¿Qué número hexadecimal equivale a 255?', ['FF', 'F0', '99', 'AA']],
  ['Informática', '¿Qué estructura de datos funciona como "primero en entrar, primero en salir"?', ['Cola', 'Pila', 'Árbol', 'Conjunto']],
  ['Informática', '¿Qué tipo de memoria se borra al apagar la computadora?', ['RAM', 'ROM', 'SSD', 'Disco duro']],
  ['Informática', 'En el ESP32, ¿qué tecnologías inalámbricas trae integradas?', ['Wi-Fi y Bluetooth', 'Solo Wi-Fi', 'Solo Bluetooth', '4G']],
  ['Ciencia', '¿Cuál es el elemento más abundante del universo?', ['Hidrógeno', 'Oxígeno', 'Carbono', 'Helio']],
  ['Ciencia', '¿Qué órgano bombea la sangre?', ['El corazón', 'El hígado', 'Los pulmones', 'El riñón']],
  ['Ciencia', '¿Cuál es la unidad de la resistencia eléctrica?', ['Ohm', 'Volt', 'Ampere', 'Watt']],
  ['Ciencia', 'Según la ley de Ohm, V es igual a...', ['I × R', 'I / R', 'R / I', 'I + R']],
  ['Ciencia', '¿Qué planeta tiene los anillos más visibles?', ['Saturno', 'Júpiter', 'Urano', 'Marte']],
  ['Geografía', '¿Cuál es la capital de Argentina?', ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza']],
  ['Geografía', '¿Cuál es la capital de Brasil?', ['Brasilia', 'Río de Janeiro', 'São Paulo', 'Porto Alegre']],
  ['Geografía', '¿Cuál es la montaña más alta de América?', ['Aconcagua', 'Chimborazo', 'Huascarán', 'Denali']],
  ['Geografía', '¿Qué país tiene forma de bota?', ['Italia', 'Grecia', 'Portugal', 'Chile']],
  ['Historia', '¿En qué año se juró la primera Constitución de Uruguay?', ['1830', '1825', '1811', '1904']],
  ['Historia', '¿Qué invento se le atribuye a Gutenberg?', ['La imprenta de tipos móviles', 'El telescopio', 'La brújula', 'El reloj']],
  ['Historia', '¿En qué año llegó el ser humano a la Luna?', ['1969', '1959', '1975', '1981']],
  ['Matemática', '¿Cuánto es 15% de 200?', ['30', '15', '20', '35']],
  ['Matemática', '¿Cuál es el área de un círculo de radio r?', ['π·r²', '2·π·r', 'π·d', 'r²/2']],
  ['Matemática', 'Si x + 7 = 12, ¿cuánto vale x?', ['5', '19', '7', '12']],
  ['Matemática', '¿Cuántos lados tiene un hexágono?', ['6', '5', '7', '8']],
  ['Deportes', '¿Cuántos sets se necesitan para ganar un partido de vóley?', ['3', '2', '4', '5']],
  ['Deportes', '¿En qué país se jugó el Mundial 2022?', ['Catar', 'Rusia', 'Brasil', 'Estados Unidos']],
];

const W = 600, H = 520;
// corta un texto en renglones de hasta n caracteres
function renglones(t, n) { const out = []; for (const w of t.split(' ')) { if (!out.length || (out[out.length - 1] + ' ' + w).length > n) out.push(w); else out[out.length - 1] += ' ' + w; } return out; }
function pregunta(g) {
  if (g.idx >= g.qs.length) { g.add(g.vidas * 50); return g.win(`${g.ok} de ${g.qs.length} correctas`); }
  g.orden = g.shuffle([0, 1, 2, 3]); g.tq = 15; g.resp = null; g.ocultas = new Set();
}
function responder(g, i) {
  if (g.resp) return;
  const bien = g.orden.indexOf(0);
  g.resp = { i, bien, t: 1.1 };
  if (i === bien) { g.ok++; g.add(10 + Math.ceil(g.tq) * 2); g.sfx('coin'); g.feliz = 1; }
  else { g.vidas--; g.sfx('bad'); g.shake(4); }
}
function comodin(g, k) {
  if (!g.comodines[k] || g.resp) return;
  g.comodines[k] = 0; g.sfx('power');
  if (k === 0) { const malas = g.shuffle([0, 1, 2, 3].filter(i => g.orden[i] !== 0)).slice(0, 2); malas.forEach(i => g.ocultas.add(i)); }
  if (k === 1) g.tq += 10;
  if (k === 2) { g.idx++; pregunta(g); }
}

Kit.game({
  w: W, h: H, px: 4, bg: 'p', medallas: [200, 350, 480],
  controls: 'Clic o teclas 1-4 · cuanto más rápido respondas, más puntos · comodines: Q 50:50, W +10 s, E saltar',
  init(g) { g.qs = g.shuffle([...BANCO]).slice(0, 15); g.idx = 0; g.vidas = 3; g.ok = 0; g.comodines = [1, 1, 1]; g.feliz = 0; pregunta(g); },
  update(g, dt) {
    g.feliz = Math.max(0, g.feliz - dt);
    if (g.resp) {
      if ((g.resp.t -= dt) <= 0) { if (g.vidas <= 0) return g.over(`${g.ok} correctas`); g.idx++; pregunta(g); }
      return;
    }
    for (let i = 0; i < 4; i++) if (g.hit(String(i + 1)) && !g.ocultas.has(i)) responder(g, i);
    ['q', 'w', 'e'].forEach((k, i) => { if (g.hit(k)) comodin(g, i); });
    if (g.pide != null) { const p = g.pide; g.pide = null; if (typeof p === 'number') responder(g, p); else comodin(g, +p.slice(1)); }
    if ((g.tq -= dt) <= 0) responder(g, -1);
    g.hud(`Correctas ${g.ok}`);
  },
  draw(g) {
    if (g.idx >= g.qs.length) return;
    const [cat, q, ops] = g.qs[g.idx];
    g.rect(0, 0, W, 150, '1');
    g.spr('presentadora', 60, 90, { s: 5, f: g.feliz > 0 ? 1 : 0 });
    g.txt(`Pregunta ${g.idx + 1}/${g.qs.length} · ${cat}`, 130, 22, { al: 'l', s: 2, c: 'Y' });
    renglones(q, 34).forEach((r, i) => g.txt(r, 130, 54 + i * 22, { al: 'l', s: 2 }));
    for (let i = 0; i < 3; i++) g.spr('corazon', W - 90 + i * 26, 24, { s: 3, a: i < g.vidas ? 1 : 0.2 });
    g.rect(0, 150, W, 8, '0'); g.rect(0, 150, W * Math.max(0, g.tq) / 25, 8, g.tq < 5 ? 'R' : 'C');
    g.orden.forEach((o, i) => {
      const y = 176 + i * 66, oculta = g.ocultas.has(i);
      let c = null; if (g.resp) { if (i === g.resp.bien) c = 'g'; else if (i === g.resp.i) c = 'r'; }
      if (g.boton('', 20, y, W - 40, 56, { c, desactivado: oculta || !!g.resp || !g.playing })) g.pide = i;
      if (!oculta) renglones(`${i + 1}. ${ops[o]}`, 42).forEach((r, k, a) => g.txt(r, 40, y + 28 + (k - (a.length - 1) / 2) * 18, { al: 'l', s: 2 }));
    });
    ['50:50', '+10 s', 'Saltar'].forEach((n, k) => {
      const x = 40 + k * 180;
      if (g.boton(n, x + 30, H - 54, 130, 40, { s: 2, desactivado: !g.comodines[k] || !!g.resp || !g.playing })) g.pide = 'c' + k;
      g.spr('comodin', x + 14, H - 34, { s: 3, f: k, a: g.comodines[k] ? 1 : 0.3 });
    });
  },
});
