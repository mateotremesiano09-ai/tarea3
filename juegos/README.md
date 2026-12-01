# Pack de 100 juegos (HTML · CSS · JavaScript · Phaser)

100 juegos jugables, cada uno en un solo archivo, pensados para leerlos y aprender de ellos.
No hace falta instalar nada ni tener internet: Phaser está incluido en `lib/`.

## Cómo jugar

- **Directo:** abrí `juegos/index.html` en el navegador (doble clic).
- **Con servidor local** (recomendado si tu navegador bloquea algo en `file://`):
  ```bash
  cd juegos
  python3 -m http.server 8000
  # abrir http://localhost:8000
  ```
  o con Node: `npx serve juegos`.

En el lanzador podés filtrar por categoría, por motor (Canvas / DOM / Phaser) y buscar por nombre.
Dentro de cada juego: **Esc** pausa, los botones **‹ ›** pasan al juego anterior/siguiente y el récord queda guardado en el navegador.

## Estructura

```
juegos/
├── index.html        lanzador con buscador y filtros
├── jugar.html        carga un juego: jugar.html?j=<id>
├── lista.js          catálogo de los 100 (id, título, categoría, motor, descripción)
├── lib/
│   ├── kit.js        carcasa común (menú, pausa, fin, récords, sonido, input, partículas)
│   ├── kit.css       estilos compartidos
│   ├── cartas.js     cartas en HTML/CSS (Blackjack, Mayor o Menor)
│   ├── palabras.js   banco de palabras en español
│   └── phaser.min.js Phaser 3.80.1
└── games/            un archivo .js por juego
```

## Los tres "motores"

| Motor | Qué usa | Ejemplos para estudiar |
|-------|---------|------------------------|
| **Canvas** | `<canvas>` 2D a mano, bucle con `requestAnimationFrame` | `serpiente`, `carrera-3d` (pseudo 3D), `laberinto-3d` (raycasting), `arena` (autómata celular) |
| **DOM** | HTML + CSS, sin canvas | `fusion-2048` (animación con transform), `sudoku` (backtracking), `clicker` (incremental con guardado) |
| **Phaser** | Phaser 3 con física Arcade o Matter | `plataformas`, `zombis`, `plinko` / `torre-fisica` / `catapulta` (Matter) |

## Cómo está armado un juego

Cada archivo llama a `Kit.game({...})`. El kit se encarga de todo lo repetido y el juego solo define su lógica:

```js
Kit.game({
  w: 480, h: 480,                 // tamaño interno
  controls: 'Flechas para moverte',
  pad: ['ArrowLeft', 'ArrowRight'], // botones táctiles (se ven en celular)
  init(g) { /* estado inicial: se llama en cada partida */ },
  update(g, dt) { /* lógica; dt en segundos */ },
  draw(g, ctx) { /* dibujo en canvas */ },
});
```

Lo que te da `g`:

- **Entrada:** `g.down('ArrowLeft','a')` (mantenida), `g.hit(' ')` (recién apretada), `g.mouse.{x,y,down,click,rclick}`.
- **Puntaje:** `g.score`, `g.add(n)`, `g.hud('texto extra')`; `g.over(msg)` y `g.win(msg)` terminan la partida y guardan el récord.
- **Feedback:** `g.sfx('coin'|'hit'|'boom'|'jump'|'power'|'win'|...)`, `g.burst(x,y,color)`, `g.float(texto,x,y)`, `g.shake(n)`.
- **Dibujo:** `g.clear()`, `g.box()`, `g.circle()`, `g.rrect()`, `g.line()`, `g.text()`.
- **Utilidades:** `g.rnd`, `g.ri`, `g.pick`, `g.shuffle`, `g.clamp`, `g.lerp`, `g.dist`, `g.grid(w,h,valor)`.
- **Guardado:** `g.save(clave, valor)` y `g.load(clave, porDefecto)` (localStorage por juego).

Variantes: `dom: true` (el juego arma HTML dentro de `g.el`) y `phaser: { create, update }`
(se ejecutan con `this` = escena de Phaser; `g.tex()` genera texturas sin imágenes externas).

Tip para investigar: en la consola del navegador, `kitGame` es el estado del juego actual.

## Lista

| # | Juego | Categoría | Motor |
|---|-------|-----------|-------|
| 1 | [Serpiente](jugar.html?j=serpiente) — Comé manzanas y crecé sin chocarte. La velocidad sube con cada bocado. | Arcade | Canvas |
| 2 | [Rompeladrillos](jugar.html?j=rompeladrillos) — Rebotá la pelota y rompé todos los ladrillos. Hay bonus de paleta ancha y multibola. | Arcade | Canvas |
| 3 | [Pong](jugar.html?j=pong) — El clásico de paletas contra la CPU. Gana el primero en llegar a 7. | Arcade | Canvas |
| 4 | [Roca Espacial](jugar.html?j=roca-espacial) — Nave con inercia en un campo de rocas que se parten al dispararles. | Arcade | Canvas |
| 5 | [Invasores](jugar.html?j=invasores) — Oleadas de alienígenas que bajan cada vez más rápido. Usá los escudos. | Arcade | Canvas |
| 6 | [Pájaro Saltarín](jugar.html?j=pajaro) — Aleteá para pasar entre los tubos. Un toque y se terminó. | Arcade | Canvas |
| 7 | [Atrapa Frutas](jugar.html?j=atrapa-frutas) — Atajá la fruta con la canasta y esquivá las bombas. | Arcade | Canvas |
| 8 | [Motos de Luz](jugar.html?j=motos-luz) — Duelo de estelas contra 3 motos con IA. El último en pie gana la ronda. | Arcade | Canvas |
| 9 | [Come Puntos](jugar.html?j=come-puntos) — Laberinto con puntos y fantasmas. Las píldoras grandes los vuelven comestibles. | Arcade | Canvas |
| 10 | [Alunizaje](jugar.html?j=alunizaje) — Aterrizá el módulo sobre la plataforma con poca velocidad y sin quedarte sin combustible. | Física | Canvas |
| 11 | [Defensa de Misiles](jugar.html?j=defensa-misiles) — Interceptá los misiles con explosiones antes de que destruyan tus ciudades. | Acción | Canvas |
| 12 | [Cruzar la Calle](jugar.html?j=cruzar-calle) — Esquivá autos y saltá sobre troncos para llegar a la otra orilla. | Arcade | Canvas |
| 13 | [Air Hockey](jugar.html?j=air-hockey) — Hockey de mesa con el mouse contra la CPU. Primero a 7. | Habilidad | Canvas |
| 14 | [Apilar](jugar.html?j=apilar) — Frená el bloque justo encima del anterior. Lo que sobresale se corta. | Habilidad | Canvas |
| 15 | [Lanza Cuchillos](jugar.html?j=cuchillos) — Clavá los cuchillos en el tronco giratorio sin pegarle a otro cuchillo. | Habilidad | Canvas |
| 16 | [Color Saltarín](jugar.html?j=color-saltarin) — Saltá a través de los anillos solo por el sector de tu mismo color. | Habilidad | Canvas |
| 17 | [Cortar Frutas](jugar.html?j=cortar-frutas) — Arrastrá el mouse para cortar frutas en el aire. No cortes bombas. | Habilidad | Canvas |
| 18 | [Células](jugar.html?j=celulas) — Comé células más chicas, huí de las grandes y convertite en la más grande. | Arcade | Canvas |
| 19 | [Bolas y Bloques](jugar.html?j=bolas-bloques) — Apuntá y lanzá una ráfaga de bolas contra bloques numerados que bajan. | Arcade | Canvas |
| 20 | [Carrera Pseudo 3D](jugar.html?j=carrera-3d) — Carretera con curvas y tráfico en perspectiva. Llegá lo más lejos posible. | Acción | Canvas |
| 21 | [Laberinto 3D](jugar.html?j=laberinto-3d) — Raycasting en primera persona: encontrá la salida antes de que se acabe el tiempo. | Acción | Canvas |
| 22 | [Puente](jugar.html?j=puente) — Mantené apretado para estirar el palo y cruzar al siguiente pilar. | Habilidad | Canvas |
| 23 | [Orbital](jugar.html?j=orbital) — Lanzá una sonda que se curva con la gravedad de los planetas hasta la meta. | Física | Canvas |
| 24 | [Tanques](jugar.html?j=tanques) — Artillería por turnos contra la CPU con terreno destructible y viento. | Física | Canvas |
| 25 | [Minigolf](jugar.html?j=minigolf) — 9 hoyos con paredes y obstáculos. Arrastrá para elegir dirección y fuerza. | Física | Canvas |
| 26 | [Burbujas](jugar.html?j=burbujas) — Disparás burbujas: juntá 3 o más del mismo color para reventarlas. | Puzzle | Canvas |
| 27 | [Mazmorra ASCII](jugar.html?j=roguelike) — Roguelike por turnos: bajá pisos, juntá pociones y sobreviví a los monstruos. | RPG | Canvas |
| 28 | [Caída de Bloques](jugar.html?j=caida-bloques) — Encajá las piezas y completá líneas. Con pieza siguiente, reserva y niveles. | Puzzle | Canvas |
| 29 | [Fusión 2048](jugar.html?j=fusion-2048) — Deslizá las fichas y combiná números iguales hasta llegar a 2048. | Puzzle | DOM |
| 30 | [Buscaminas](jugar.html?j=buscaminas) — Descubrí todas las casillas sin minas. Clic derecho pone bandera. | Puzzle | Canvas |
| 31 | [Memoria](jugar.html?j=memoria) — Encontrá todos los pares en la menor cantidad de intentos. | Puzzle | DOM |
| 32 | [Simón](jugar.html?j=simon) — Repetí la secuencia de colores y sonidos, cada vez más larga. | Puzzle | DOM |
| 33 | [Sudoku](jugar.html?j=sudoku) — Sudoku generado al azar con tres dificultades y marcado de errores. | Puzzle | DOM |
| 34 | [Deslizante 15](jugar.html?j=deslizante) — Ordená los números del 1 al 15 deslizando las fichas. | Puzzle | DOM |
| 35 | [Apagá las Luces](jugar.html?j=apagar-luces) — Cada clic invierte una luz y sus vecinas. Dejalas todas apagadas. | Puzzle | DOM |
| 36 | [Gemas](jugar.html?j=gemas) — Intercambiá gemas vecinas para formar líneas de 3 o más. Contrarreloj. | Puzzle | Canvas |
| 37 | [Colapso](jugar.html?j=colapso) — Hacé clic en grupos del mismo color. Cuanto más grande el grupo, más puntos. | Puzzle | Canvas |
| 38 | [Inundar](jugar.html?j=inundar) — Pintá desde la esquina hasta que todo el tablero sea de un color, con pocos movimientos. | Puzzle | DOM |
| 39 | [Tuberías](jugar.html?j=tuberias) — Rotá las piezas para conectar toda la red de agua. | Puzzle | Canvas |
| 40 | [Tubos de Colores](jugar.html?j=tubos-colores) — Trasvasá líquidos hasta que cada tubo tenga un solo color. | Puzzle | DOM |
| 41 | [Láser y Espejos](jugar.html?j=laser-espejos) — Girá los espejos para que el láser llegue a todos los objetivos. | Puzzle | Canvas |
| 42 | [Torre de Hanoi](jugar.html?j=hanoi) — Mové la torre a la última varilla sin poner un disco grande sobre uno chico. | Puzzle | DOM |
| 43 | [Nonograma](jugar.html?j=nonograma) — Pintá las casillas siguiendo las pistas numéricas de filas y columnas. | Puzzle | Canvas |
| 44 | [Código Secreto](jugar.html?j=codigo-secreto) — Adiviná la combinación de 4 colores con pistas de aciertos. | Puzzle | DOM |
| 45 | [Empujacajas](jugar.html?j=sokoban) — Empujá las cajas a los objetivos. 6 niveles, con deshacer. | Puzzle | Canvas |
| 46 | [Ta-Te-Ti](jugar.html?j=ta-te-ti) — Contra una IA minimax que en modo Imposible no pierde nunca. | Mesa | DOM |
| 47 | [Cuatro en Línea](jugar.html?j=cuatro-en-linea) — Soltá fichas y alineá 4 antes que la CPU (búsqueda alfa-beta). | Mesa | Canvas |
| 48 | [Damas](jugar.html?j=damas) — Damas con captura obligatoria y coronación contra la CPU. | Mesa | Canvas |
| 49 | [Reversi](jugar.html?j=reversi) — Encerrá fichas rivales para darlas vuelta. La CPU prioriza esquinas. | Mesa | Canvas |
| 50 | [Gomoku](jugar.html?j=gomoku) — Cinco en línea en tablero de 15x15 contra una CPU que bloquea y ataca. | Mesa | Canvas |
| 51 | [Puntos y Cajas](jugar.html?j=puntos-cajas) — Uní puntos; si cerrás una caja, es tuya y volvés a jugar. | Mesa | Canvas |
| 52 | [Mancala](jugar.html?j=mancala) — Sembrá semillas y capturá más que la CPU (reglas Kalah). | Mesa | DOM |
| 53 | [Batalla Naval](jugar.html?j=batalla-naval) — Ubicá tu flota y hundí la de la CPU, que caza tus barcos cuando acierta. | Mesa | DOM |
| 54 | [Serpientes y Escaleras](jugar.html?j=serpientes-escaleras) — Tirá el dado y corré hasta la casilla 100 contra 3 rivales. | Mesa | Canvas |
| 55 | [Piedra, Papel o Tijera](jugar.html?j=ppt) — Contra una IA que aprende de tus patrones. ¿Podés ganarle? | Mesa | DOM |
| 56 | [Nim](jugar.html?j=nim) — Sacá fósforos de una fila. Quien saca el último pierde. | Mesa | DOM |
| 57 | [Blackjack](jugar.html?j=blackjack) — Llegá a 21 sin pasarte. Apuestas, doblar y banca que planta en 17. | Cartas | DOM |
| 58 | [Mayor o Menor](jugar.html?j=mayor-menor) — Adiviná si la próxima carta es mayor o menor y acumulá racha. | Cartas | DOM |
| 59 | [Tragamonedas](jugar.html?j=tragamonedas) — Tres rodillos animados, tabla de premios y saldo que se guarda. | Azar | Canvas |
| 60 | [Carrera de Caracoles](jugar.html?j=caracoles) — Apostá por un caracol con cuotas distintas y mirá la carrera. | Azar | Canvas |
| 61 | [Ahorcado](jugar.html?j=ahorcado) — Adiviná la palabra letra por letra antes de completar el dibujo. | Palabras | DOM |
| 62 | [Palabra Oculta](jugar.html?j=palabra-oculta) — Adiviná la palabra de 5 letras en 6 intentos con pistas de colores. | Palabras | DOM |
| 63 | [Sopa de Letras](jugar.html?j=sopa-letras) — Encontrá las palabras escondidas arrastrando sobre la grilla. | Palabras | Canvas |
| 64 | [Mecanografía](jugar.html?j=mecanografia) — Escribí las palabras que caen antes de que toquen el piso. | Palabras | Canvas |
| 65 | [Cálculo Rápido](jugar.html?j=quiz-mate) — Respondé cuentas contrarreloj. Cada acierto suma tiempo. | Mente | DOM |
| 66 | [Trivia](jugar.html?j=trivia) — Preguntas de cultura general, ciencia e informática con 3 vidas. | Mente | DOM |
| 67 | [Colores Stroop](jugar.html?j=stroop) — Elegí el color de la tinta, no lo que dice la palabra. | Mente | DOM |
| 68 | [Reacción](jugar.html?j=reaccion) — Hacé clic apenas la pantalla se ponga verde. Promedio de 5 intentos. | Mente | DOM |
| 69 | [Memoria de Números](jugar.html?j=memoria-numeros) — Memorizá dónde están los números y tocalos en orden. | Mente | DOM |
| 70 | [Golpea al Topo](jugar.html?j=golpea-topo) — Golpeá a los topos que asoman, pero no a los que tienen casco. | Habilidad | Canvas |
| 71 | [Puntería](jugar.html?j=punteria) — Blancos que se achican: hacé clic rápido y preciso. | Habilidad | Canvas |
| 72 | [Teclas al Ritmo](jugar.html?j=ritmo) — Tocá D F J K cuando las notas pasan por la línea. | Ritmo | Canvas |
| 73 | [Fábrica de Galletas](jugar.html?j=clicker) — Juego incremental: hacé clic, comprá mejoras y producí en automático. Se guarda solo. | Simulación | DOM |
| 74 | [Puesto de Limonada](jugar.html?j=limonada) — Comprá insumos, fijá precio según el clima y hacé crecer el negocio en 20 días. | Simulación | DOM |
| 75 | [Mascota Virtual](jugar.html?j=mascota) — Alimentá, jugá y bañá a tu mascota. Sus necesidades bajan aunque cierres el juego. | Simulación | DOM |
| 76 | [Comercio Estelar](jugar.html?j=comercio-estelar) — Comprá barato y vendé caro entre planetas con eventos y piratas. 30 días. | Simulación | DOM |
| 77 | [Aventura de Texto](jugar.html?j=aventura-texto) — Explorá una mansión escribiendo órdenes: ir norte, tomar llave, usar... | RPG | DOM |
| 78 | [Combate por Turnos](jugar.html?j=rpg-turnos) — Héroe contra oleadas de monstruos: atacar, magia, pociones y niveles. | RPG | DOM |
| 79 | [Cocina Rápida](jugar.html?j=cocina) — Armá los pedidos de los clientes con los ingredientes correctos antes de que se vayan. | Simulación | DOM |
| 80 | [Arena Mágica](jugar.html?j=arena) — Simulación de partículas: arena, agua, piedra y fuego que interactúan. | Sandbox | Canvas |
| 81 | [Plataformas](jugar.html?j=plataformas) — Saltá entre plataformas, juntá monedas, pisá enemigos y llegá a la bandera. 3 niveles. | Plataformas | Phaser |
| 82 | [Nave Vertical](jugar.html?j=nave-vertical) — Shooter vertical con oleadas, mejoras de disparo y jefe. | Acción | Phaser |
| 83 | [Salto al Cielo](jugar.html?j=salto-cielo) — Rebotá de plataforma en plataforma hacia arriba sin caerte. | Plataformas | Phaser |
| 84 | [Zombis](jugar.html?j=zombis) — Vista cenital: apuntá con el mouse y sobreviví a las hordas. | Acción | Phaser |
| 85 | [Tráfico](jugar.html?j=trafico) — Manejá por la ruta esquivando autos y juntando combustible. | Acción | Phaser |
| 86 | [Plinko](jugar.html?j=plinko) — Soltá bolas con física Matter entre clavos y apuntá a los mejores premios. | Física | Phaser |
| 87 | [Torre Física](jugar.html?j=torre-fisica) — Apilá bloques con física real sin que la torre se caiga. | Física | Phaser |
| 88 | [Mazmorra](jugar.html?j=mazmorra) — Recorré salas, buscá la llave y escapá de los esqueletos. | Acción | Phaser |
| 89 | [Bombas](jugar.html?j=bombas) — Poné bombas para abrir camino y eliminar a todos los enemigos. | Acción | Phaser |
| 90 | [Básquet](jugar.html?j=basquet) — Arrastrá para lanzar la pelota al aro. El aro se mueve con los puntos. | Física | Phaser |
| 91 | [Penales](jugar.html?j=penales) — Apuntá y elegí la potencia contra un arquero que se tira. | Habilidad | Phaser |
| 92 | [Vóley](jugar.html?j=voley) — Vóley de a uno contra la CPU. Primero a 7. | Física | Phaser |
| 93 | [Submarinos](jugar.html?j=submarinos) — Desde el barco, tirá cargas de profundidad y esquivá sus minas. | Acción | Phaser |
| 94 | [Defensa del Castillo](jugar.html?j=castillo) — Disparale con el arco a los enemigos antes de que lleguen a la muralla. | Acción | Phaser |
| 95 | [Gravedad Invertida](jugar.html?j=gravedad-invertida) — Runner donde invertís la gravedad para evitar los pinchos. | Plataformas | Phaser |
| 96 | [Granja](jugar.html?j=granja) — Plantá, regá y cosechá para cumplir pedidos antes de que se termine el día. | Simulación | Phaser |
| 97 | [Esquiva Balas](jugar.html?j=esquiva-balas) — Infierno de balas: sobreviví a los patrones el mayor tiempo posible. | Acción | Phaser |
| 98 | [Pesca](jugar.html?j=pesca) — Tirá el anzuelo, esperá que piquen y mantené el pez en la zona para sacarlo. | Habilidad | Phaser |
| 99 | [Catapulta](jugar.html?j=catapulta) — Lanzá piedras con física Matter para derribar las estructuras enemigas. | Física | Phaser |
| 100 | [Corredor](jugar.html?j=corredor) — Runner infinito con doble salto, monedas y obstáculos cada vez más rápidos. | Plataformas | Phaser |
