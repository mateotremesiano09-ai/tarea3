# Pack de 100 juegos pixel art (HTML · CSS · JavaScript · Phaser · three.js)

100 juegos jugables hechos con **Phaser 3** y **pixel art dibujado a mano**: cada sprite es una grilla de
caracteres en `arte/` que se convierte a PNG. No hace falta instalar nada ni tener internet: Phaser está
incluido en `lib/` y los PNG van embebidos en `assets/` (funciona abriendo el archivo con doble clic).

## Cómo jugar

- **Directo:** abrí `juegos/index.html` en el navegador.
- **Con servidor local** (si tu navegador bloquea algo en `file://`):
  ```bash
  cd juegos
  python3 -m http.server 8000
  # abrir http://localhost:8000
  ```

El lanzador es una grilla de miniaturas reales de cada juego (estilo portal): el nombre aparece al pasar el mouse y la medalla en la esquina. Podés filtrar por categoría y buscar. Arriba se ve el total de medallas de oro, plata y bronce, y la categoría **Recientes** junta los últimos juegos que abriste.
Dentro de cada juego: **Esc** pausa, **‹ ›** pasan al juego anterior/siguiente.

## Para volver a jugar

Todos los juegos comparten lo mismo desde el kit:

- **Medallas** de bronce, plata y oro con metas propias de cada juego.
- **Música chiptune** propia de cada juego (generada a partir de su nombre) y efectos de sonido sintetizados; se apagan desde la barra.
- **Récord** guardado en el navegador.

Y cada juego suma variedad propia: niveles o tableros generados, eventos, rachas y combos, comodines,
enemigos que mejoran con cada victoria, etc. (está anotado en la cabecera de cada archivo de `games/`).

## Juegos 3D (three.js)

Diez juegos usan **three.js** (`lib/three.min.js`, r149, licencia MIT en `lib/three.LICENSE`) sobre el mismo kit:
menú, medallas, música y pausa son iguales a los 2D. El 3D se dibuja a media resolución y se agranda sin
suavizar (look pixel), las texturas salen del mismo arte a mano, y encima va una capa transparente de Phaser
para los textos y las partículas. Un juego 3D define `tres: { crear(g, THREE), actualizar(g, dt) }` y usa
`g.escena3`, `g.cam3` y `g.texturaPixel(clave)`.
Para objetos que aparecen durante la partida (obstáculos, balas, baldosas) usá `g.geo('BoxGeometry', 1, 1, 1)`
en vez de `new THREE.BoxGeometry(...)`: devuelve una geometría compartida por tipo y medidas. Crear una por objeto
llena la memoria de la placa de video (three.js no la libera sola al sacar el objeto de la escena). Al reiniciar,
el kit libera las geometrías de la partida anterior, y si el navegador no tiene WebGL muestra un aviso en vez de
quedar la pantalla en negro.

## Test de diversión

`node tools/diversion.js` hace que un bot juegue cada juego 20 segundos y mide movimiento en pantalla, respuesta
a lo que tocás, feedback (sonidos, partículas, textos), progreso del puntaje y variedad de sprites. El informe
de la última corrida y las decisiones que se tomaron están en `DIVERSION.md`.

## Estructura

```
juegos/
├── index.html        lanzador con buscador y filtros
├── jugar.html        carga un juego: jugar.html?j=<id>
├── lista.js          catálogo de los 100 (id, título, categoría, descripción)
├── arte/             el arte a mano: un archivo por juego (grillas de caracteres + paleta en _paleta.js)
├── assets/           PNG generados (embebidos como data URI en un .js por juego)
├── miniaturas/       capturas de cada juego para el lanzador (240x180)
├── tools/
│   ├── arte.js       convierte arte/*.js en PNG:  node tools/arte.js [juegos...]
│   ├── marcar.js     estado de la conversión:     node tools/marcar.js --estado
│   └── diversion.js  test de diversión con un bot: node tools/diversion.js
├── lib/
│   ├── pixel.js      kit sobre Phaser: menú, pausa, medallas, desafío del día, dibujo inmediato, sonido, input
│   ├── kit.css       estilos de la carcasa
│   ├── cartas.js     cartas pixel compartidas (Blackjack, Mayor o Menor)
│   ├── palabras.js   banco de palabras en español
│   ├── phaser.min.js Phaser 3.80.1
│   └── three.min.js  three.js r149 (solo lo cargan los juegos 3D)
└── games/            un archivo .js por juego
```

## Cómo se dibuja el arte

Cada carácter es un píxel con un color de la paleta (`arte/_paleta.js`, 31 colores; `.` es transparente):

```js
// arte/mi-juego.js
module.exports = {
  sprites: {
    moneda: [`            // un array = cuadros de animación
      ..0000..
      .0YYYY0.
      0YY5YYO0
      .0OOOO0.
      ..0000..`, `...`],
  },
};
```

Si el arte trae un sprite `escenario`, el kit lo repite de fondo detrás de todo.

`node tools/arte.js mi-juego` genera `assets/mi-juego/moneda.png` y `assets/mi-juego.js`.

## Cómo está armado un juego

```js
Kit.game({
  w: 480, h: 480, px: 3,           // tamaño interno y escala por defecto de los sprites
  medallas: [100, 300, 600],       // bronce, plata, oro
  controls: 'Flechas para moverte',
  init(g) { /* estado inicial: se llama en cada partida */ },
  update(g, dt) { /* lógica; dt en segundos */ },
  draw(g) { /* dibujo inmediato con sprites */ },
});
```

Lo que te da `g`:

- **Dibujo:** `g.spr(clave, x, y, { f, s, r, t, a, fx, crop })`, `g.txt(texto, x, y, { s, c, al })` (fuente pixel),
  `g.rect()`, `g.circ()`, `g.linea()`, `g.mosaico()`, `g.panel()`, `g.boton(texto, x, y, w, h)` → `true` al hacer clic, `g.gfx()`.
- **Entrada:** `g.down('ArrowLeft','a')`, `g.hit(' ')`, `g.pressed`, `g.mouse.{x,y,down,click,rclick}`.
- **Puntaje:** `g.score`, `g.add(n)`, `g.hud('texto')`, `g.over(msg)`, `g.win(msg)`.
- **Feedback:** `g.sfx(...)`, `g.tone(...)`, `g.burst(x, y, color)`, `g.float(texto, x, y)`, `g.shake(n)`.
- **Utilidades:** `g.rnd`, `g.ri`, `g.pick`, `g.shuffle`, `g.clamp`, `g.lerp`, `g.grid(w, h, valor)`, `g.save` / `g.load`.

Los juegos con física de Phaser usan `phaser: { create, update }` (con `this` = escena): `g.tex(clave, w, h, dibujo)`
usa el arte si existe (reescalado píxel a píxel al tamaño pedido) y `g.texto(x, y, texto)` crea un texto con la fuente pixel.

Tip para investigar: en la consola del navegador, `kitGame` es el estado del juego actual.

## Lista

| # | Juego | Categoría |
|---|-------|-----------|
| 1 | [Serpiente](jugar.html?j=serpiente) — Comé manzanas y crecé sin chocarte. La velocidad sube con cada bocado. | Arcade |
| 2 | [Rompeladrillos](jugar.html?j=rompeladrillos) — Rebotá la pelota y rompé todos los ladrillos. Hay bonus de paleta ancha y multibola. | Arcade |
| 3 | [Pong](jugar.html?j=pong) — El clásico de paletas contra la CPU. Gana el primero en llegar a 7. | Arcade |
| 4 | [Roca Espacial](jugar.html?j=roca-espacial) — Nave con inercia en un campo de rocas que se parten al dispararles. | Arcade |
| 5 | [Invasores](jugar.html?j=invasores) — Oleadas de alienígenas que bajan cada vez más rápido. Usá los escudos. | Arcade |
| 6 | [Pájaro Saltarín](jugar.html?j=pajaro) — Aleteá para pasar entre los tubos. Un toque y se terminó. | Arcade |
| 7 | [Atrapa Frutas](jugar.html?j=atrapa-frutas) — Atajá la fruta con la canasta y esquivá las bombas. | Arcade |
| 8 | [Motos de Luz](jugar.html?j=motos-luz) — Duelo de estelas contra 3 motos con IA. El último en pie gana la ronda. | Arcade |
| 9 | [Come Puntos](jugar.html?j=come-puntos) — Laberinto con puntos y fantasmas. Las píldoras grandes los vuelven comestibles. | Arcade |
| 10 | [Alunizaje](jugar.html?j=alunizaje) — Aterrizá el módulo sobre la plataforma con poca velocidad y sin quedarte sin combustible. | Física |
| 11 | [Defensa de Misiles](jugar.html?j=defensa-misiles) — Interceptá los misiles con explosiones antes de que destruyan tus ciudades. | Acción |
| 12 | [Cruzar la Calle](jugar.html?j=cruzar-calle) — Esquivá autos y saltá sobre troncos para llegar a la otra orilla. | Arcade |
| 13 | [Air Hockey](jugar.html?j=air-hockey) — Hockey de mesa con el mouse contra la CPU. Primero a 7. | Habilidad |
| 14 | [Apilar](jugar.html?j=apilar) — Frená el bloque justo encima del anterior. Lo que sobresale se corta. | Habilidad |
| 15 | [Lanza Cuchillos](jugar.html?j=cuchillos) — Clavá los cuchillos en el tronco giratorio sin pegarle a otro cuchillo. | Habilidad |
| 16 | [Color Saltarín](jugar.html?j=color-saltarin) — Saltá a través de los anillos solo por el sector de tu mismo color. | Habilidad |
| 17 | [Cortar Frutas](jugar.html?j=cortar-frutas) — Arrastrá el mouse para cortar frutas en el aire. No cortes bombas. | Habilidad |
| 18 | [Células](jugar.html?j=celulas) — Comé células más chicas, huí de las grandes y convertite en la más grande. | Arcade |
| 19 | [Bolas y Bloques](jugar.html?j=bolas-bloques) — Apuntá y lanzá una ráfaga de bolas contra bloques numerados que bajan. | Arcade |
| 20 | [Carrera Pseudo 3D](jugar.html?j=carrera-3d) — Carretera con curvas y tráfico en perspectiva. Llegá lo más lejos posible. | Acción |
| 21 | [Laberinto 3D](jugar.html?j=laberinto-3d) — Raycasting en primera persona: encontrá la salida antes de que se acabe el tiempo. | Acción |
| 22 | [Puente](jugar.html?j=puente) — Mantené apretado para estirar el palo y cruzar al siguiente pilar. | Habilidad |
| 23 | [Orbital](jugar.html?j=orbital) — Lanzá una sonda que se curva con la gravedad de los planetas hasta la meta. | Física |
| 24 | [Tanques](jugar.html?j=tanques) — Artillería por turnos contra la CPU con terreno destructible y viento. | Física |
| 25 | [Minigolf](jugar.html?j=minigolf) — 9 hoyos con paredes y obstáculos. Arrastrá para elegir dirección y fuerza. | Física |
| 26 | [Burbujas](jugar.html?j=burbujas) — Disparás burbujas: juntá 3 o más del mismo color para reventarlas. | Puzzle |
| 27 | [Cripta por Turnos](jugar.html?j=roguelike) — Roguelike por turnos: bajá pisos con condiciones al azar, juntá pociones y armaduras y sobreviví. | RPG |
| 28 | [Caída de Bloques](jugar.html?j=caida-bloques) — Encajá las piezas y completá líneas. Con pieza siguiente, reserva y niveles. | Puzzle |
| 29 | [Fusión 2048](jugar.html?j=fusion-2048) — Deslizá las fichas y combiná números iguales hasta llegar a 2048. | Puzzle |
| 30 | [Buscaminas](jugar.html?j=buscaminas) — Descubrí todas las casillas sin minas. Clic derecho pone bandera. | Puzzle |
| 31 | [Memoria](jugar.html?j=memoria) — Encontrá todos los pares en la menor cantidad de intentos. | Puzzle |
| 32 | [Simón](jugar.html?j=simon) — Repetí la secuencia de colores y sonidos, cada vez más larga. | Puzzle |
| 33 | [Sudoku](jugar.html?j=sudoku) — Sudoku generado al azar con tres dificultades y marcado de errores. | Puzzle |
| 34 | [Deslizante](jugar.html?j=deslizante) — Armá la imagen pixel deslizando las fichas, en 3x3 y en 4x4. | Puzzle |
| 35 | [Apagá las Luces](jugar.html?j=apagar-luces) — Cada clic invierte una luz y sus vecinas. Dejalas todas apagadas. | Puzzle |
| 36 | [Gemas](jugar.html?j=gemas) — Intercambiá gemas vecinas para formar líneas de 3 o más. Contrarreloj. | Puzzle |
| 37 | [Colapso](jugar.html?j=colapso) — Hacé clic en grupos del mismo color. Cuanto más grande el grupo, más puntos. | Puzzle |
| 38 | [Inundar](jugar.html?j=inundar) — Pintá desde la esquina hasta que todo el tablero sea de un color, con pocos movimientos. | Puzzle |
| 39 | [Tuberías](jugar.html?j=tuberias) — Rotá las piezas para conectar toda la red de agua. | Puzzle |
| 40 | [Tubos de Colores](jugar.html?j=tubos-colores) — Trasvasá líquidos hasta que cada tubo tenga un solo color. | Puzzle |
| 41 | [Láser y Espejos](jugar.html?j=laser-espejos) — Girá los espejos para que el láser llegue a todos los objetivos. | Puzzle |
| 42 | [Nonograma](jugar.html?j=nonograma) — Pintá las casillas siguiendo las pistas numéricas de filas y columnas. | Puzzle |
| 43 | [Código Secreto](jugar.html?j=codigo-secreto) — Adiviná la combinación de 4 colores con pistas de aciertos. | Puzzle |
| 44 | [Empujacajas](jugar.html?j=sokoban) — Empujá las cajas a los objetivos. 10 niveles con estrellas según el mínimo de movimientos. | Puzzle |
| 45 | [Ta-Te-Ti](jugar.html?j=ta-te-ti) — Contra una IA minimax que en modo Imposible no pierde nunca. | Mesa |
| 46 | [Cuatro en Línea](jugar.html?j=cuatro-en-linea) — Soltá fichas y alineá 4 antes que la CPU (búsqueda alfa-beta). | Mesa |
| 47 | [Damas](jugar.html?j=damas) — Damas con captura obligatoria y coronación contra la CPU. | Mesa |
| 48 | [Reversi](jugar.html?j=reversi) — Encerrá fichas rivales para darlas vuelta. La CPU prioriza esquinas. | Mesa |
| 49 | [Gomoku](jugar.html?j=gomoku) — Cinco en línea en tablero de 15x15 contra una CPU que bloquea y ataca. | Mesa |
| 50 | [Puntos y Cajas](jugar.html?j=puntos-cajas) — Uní puntos; si cerrás una caja, es tuya y volvés a jugar. | Mesa |
| 51 | [Mancala](jugar.html?j=mancala) — Sembrá semillas y capturá más que la CPU (reglas Kalah). | Mesa |
| 52 | [Batalla Naval](jugar.html?j=batalla-naval) — Ubicá tu flota y hundí la de la CPU, que caza tus barcos cuando acierta. | Mesa |
| 53 | [Serpientes y Escaleras](jugar.html?j=serpientes-escaleras) — Tirá el dado y corré hasta la casilla 100 contra 3 rivales. | Mesa |
| 54 | [Blackjack](jugar.html?j=blackjack) — Llegá a 21 sin pasarte. Apuestas, doblar y banca que planta en 17. | Cartas |
| 55 | [Tragamonedas](jugar.html?j=tragamonedas) — Tres rodillos animados, tabla de premios y saldo que se guarda. | Azar |
| 56 | [Ahorcado](jugar.html?j=ahorcado) — Adiviná la palabra letra por letra antes de que se revienten los seis globos. | Palabras |
| 57 | [Palabra Oculta](jugar.html?j=palabra-oculta) — Adiviná la palabra de 5 letras en 6 intentos con pistas de colores. | Palabras |
| 58 | [Sopa de Letras](jugar.html?j=sopa-letras) — Encontrá las palabras escondidas arrastrando sobre la grilla. | Palabras |
| 59 | [Mecanografía](jugar.html?j=mecanografia) — Escribí las palabras que caen antes de que toquen el piso. | Palabras |
| 60 | [Trivia](jugar.html?j=trivia) — Preguntas de cultura general, ciencia e informática con 3 vidas. | Mente |
| 61 | [Golpea al Topo](jugar.html?j=golpea-topo) — Golpeá a los topos que asoman, pero no a los que tienen casco. | Habilidad |
| 62 | [Puntería](jugar.html?j=punteria) — Blancos que se achican: hacé clic rápido y preciso. | Habilidad |
| 63 | [Teclas al Ritmo](jugar.html?j=ritmo) — Tocá D F J K cuando las notas pasan por la línea. | Ritmo |
| 64 | [Fábrica de Galletas](jugar.html?j=clicker) — Juego incremental: hacé clic, comprá mejoras y producí en automático. Se guarda solo. | Simulación |
| 65 | [Puesto de Limonada](jugar.html?j=limonada) — Comprá insumos, fijá precio según el clima y hacé crecer el negocio en 20 días. | Simulación |
| 66 | [Mascota Virtual](jugar.html?j=mascota) — Alimentá, jugá y bañá a tu mascota. Sus necesidades bajan aunque cierres el juego. | Simulación |
| 67 | [Comercio Estelar](jugar.html?j=comercio-estelar) — Comprá barato y vendé caro entre planetas con eventos y piratas. 30 días. | Simulación |
| 68 | [Combate por Turnos](jugar.html?j=rpg-turnos) — Héroe contra oleadas de monstruos: atacar, magia, pociones y niveles. | RPG |
| 69 | [Cocina Rápida](jugar.html?j=cocina) — Armá los pedidos de los clientes con los ingredientes correctos antes de que se vayan. | Simulación |
| 70 | [Arena Mágica](jugar.html?j=arena) — Simulación de partículas: arena, agua, piedra y fuego que interactúan. | Sandbox |
| 71 | [Plataformas](jugar.html?j=plataformas) — Saltá entre plataformas, juntá monedas, pisá enemigos y llegá a la bandera. Niveles nuevos cada partida. | Plataformas |
| 72 | [Nave Vertical](jugar.html?j=nave-vertical) — Shooter vertical con oleadas, mejoras de disparo y jefe. | Acción |
| 73 | [Salto al Cielo](jugar.html?j=salto-cielo) — Rebotá de plataforma en plataforma hacia arriba sin caerte. | Plataformas |
| 74 | [Zombis](jugar.html?j=zombis) — Vista cenital: apuntá con el mouse y sobreviví a las hordas. | Acción |
| 75 | [Tráfico](jugar.html?j=trafico) — Manejá por la ruta esquivando autos y juntando combustible. | Acción |
| 76 | [Plinko](jugar.html?j=plinko) — Soltá bolas con física Matter entre clavos y apuntá a los mejores premios. | Física |
| 77 | [Torre Física](jugar.html?j=torre-fisica) — Apilá bloques con física real sin que la torre se caiga. | Física |
| 78 | [Mazmorra](jugar.html?j=mazmorra) — Recorré salas, buscá la llave y escapá de los esqueletos. | Acción |
| 79 | [Bombas](jugar.html?j=bombas) — Poné bombas para abrir camino y eliminar a todos los enemigos. | Acción |
| 80 | [Básquet](jugar.html?j=basquet) — Arrastrá para lanzar la pelota al aro. El aro se mueve con los puntos. | Física |
| 81 | [Penales](jugar.html?j=penales) — Apuntá y elegí la potencia contra un arquero que se tira. | Habilidad |
| 82 | [Vóley](jugar.html?j=voley) — Vóley de a uno contra la CPU. Primero a 7. | Física |
| 83 | [Submarinos](jugar.html?j=submarinos) — Desde el barco, tirá cargas de profundidad y esquivá sus minas. | Acción |
| 84 | [Defensa del Castillo](jugar.html?j=castillo) — Disparale con el arco a los enemigos antes de que lleguen a la muralla. | Acción |
| 85 | [Gravedad Invertida](jugar.html?j=gravedad-invertida) — Runner donde invertís la gravedad para evitar los pinchos. | Plataformas |
| 86 | [Granja](jugar.html?j=granja) — Plantá, regá y cosechá para cumplir pedidos antes de que se termine el día. | Simulación |
| 87 | [Esquiva Balas](jugar.html?j=esquiva-balas) — Infierno de balas: sobreviví a los patrones el mayor tiempo posible. | Acción |
| 88 | [Pesca](jugar.html?j=pesca) — Tirá el anzuelo, esperá que piquen y mantené el pez en la zona para sacarlo. | Habilidad |
| 89 | [Catapulta](jugar.html?j=catapulta) — Lanzá piedras con física Matter para derribar las estructuras enemigas. | Física |
| 90 | [Corredor](jugar.html?j=corredor) — Runner infinito con doble salto, monedas y obstáculos cada vez más rápidos. | Plataformas |
| 91 | [Túnel Veloz 3D](jugar.html?j=tunel-3d) — Corré por un túnel neón en 3D: cambiá de carril, saltá barreras y juntá monedas cada vez más rápido. | 3D |
| 92 | [Bolos 3D](jugar.html?j=bolos-3d) — Bowling en 3D con física de pinos: elegí posición, ángulo, fuerza y efecto. 10 cuadros con puntaje real. | 3D |
| 93 | [Vuelo de Aros 3D](jugar.html?j=vuelo-3d) — Pilotá una nave en 3D: pasá por los aros para ganar tiempo y esquivá el campo de asteroides. | 3D |
| 94 | [Canica Laberinto 3D](jugar.html?j=canica-3d) — Inclinás el tablero para que la canica llegue a la meta. Agujeros, gemas y laberintos cada vez más grandes. | 3D |
| 95 | [Torre Apilada 3D](jugar.html?j=apilar-3d) — Frená las losas justo encima de la anterior: lo que sobresale se corta. Encajá perfecto para que la torre crezca. | 3D |
| 96 | [Serpiente 3D](jugar.html?j=serpiente-3d) — La víbora de siempre sobre un tablero en 3D: comé manzanas, cazá las doradas antes de que se vayan y esquivá las rocas. | 3D |
| 97 | [Esquí 3D](jugar.html?j=esqui-3d) — Bajá la montaña pasando entre los banderines. Cada puerta suma tiempo; los pinos te frenan. Agachate para volar. | 3D |
| 98 | [Galería de Tiro 3D](jugar.html?j=galeria-3d) — Puesto de feria con tres rieles: apuntá, tirá y recargá. Las dianas del fondo valen más, el centro dobla y las bombas restan tiempo. | 3D |
| 99 | [Ladrillos 3D](jugar.html?j=ladrillos-3d) — Rompeladrillos visto desde atrás de la paleta: diseños distintos por nivel, ladrillos plateados, multibola y combos. | 3D |
| 100 | [Saltarín 3D](jugar.html?j=saltos-3d) — La pelota rebota sola hacia adelante: movela de costado para caer siempre en una baldosa. Cada vez más rápido y más separadas. | 3D |
