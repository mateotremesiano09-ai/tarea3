# Pizzería Pixel

Tycoon de pizzería de barrio en pixel art. Arrancás con un terreno vacío en Montevideo y un presupuesto: construí el local, equipá la cocina, inventá recetas, armá el salón y ganale la guerra de las pizzas a Don Pepino.

## Cómo ejecutarlo
- **Navegador:** abrí `index.html` (doble clic). No necesita servidor, internet ni instalar nada. Funciona en PC y celular.
- **Escritorio:** ver [Versión de escritorio](#versión-de-escritorio-electron).

## Modos de juego
- **Campaña:** 5 barrios (Cordón, Centro, Pocitos, La Blanqueada, Ciudad Vieja). Cada uno arranca en un terreno vacío con su presupuesto y tiene su público, objetivos, límite de días y estrellas según qué tan rápido lo terminás. Historia con Doña Rosa y Don Pepino, y vecinos habituales que te recompensan si les servís lo que les gusta. El capítulo 1 funciona de tutorial.
- **Modo libre:** sin límite de días. Meta: $5.000 y 4★; después sucursales, rangos y logros. Tiene **estaciones**: cada semana es primavera, verano, otoño o invierno, y cambian el clima, quién viene y el ingrediente de la temporada (se nota por la ventana). Desde el día 7, cada domingo hay **concurso de pizzas**: presentás una receta del menú, la prueban tres jurados (cada uno es un tipo de cliente) según el tema del día y competís contra Don Pepino; el primer puesto gana $300 y reputación.
- **Desafío del día:** 5 jornadas con el mismo escenario para todos los que juegan esa fecha (un giro como "Semana de lluvia" o "Local chiquito", la estación, el clima, las noticias y el tema del concurso del último día salen de una semilla con la fecha). Arranca con lo básico armado, da un puntaje (ganancia + reputación x 300 + pizzas vendidas x 2), guarda tu récord del día y se puede copiar el resultado para compartirlo. Se guarda aparte: no toca la partida de la campaña o del modo libre.

## Cómo se juega
**Arranque:** tenés un terreno y un presupuesto. Para abrir hay que hacer la obra del local e instalar mostrador, horno y heladera (tarjeta *Puesta en marcha* en Hoy o Local). La plata para lo básico queda reservada hasta que esté todo, así nunca te quedás trabado. Lo que sobre va a insumos y mesas; lo que ganes, a crecer.

**Mañana (gestión):** en pantallas anchas el panel va a la derecha y el salón queda a la vista, así lo que comprás aparece al momento. Comprás insumos, armás el menú (con recetas propias), amueblás el salón, armás el equipo, elegís publicidad y manejás el banco. Mirá el clima, el ingrediente de moda, las noticias, quién viene hoy y el pronóstico de demanda.

**Jornada (11:00 a 23:00):** los clientes hacen fila, piden y pagan; los cocineros arman la pizza y la llevan al horno (2 por horno); después comen en una mesa o se la llevan. A las 23:00 se cierra la puerta y se atiende a los que quedan (el tiempo corre más rápido).

| Durante el día | Cómo |
|---|---|
| Regalar fainá a un cliente impaciente (gasta 1 de masa, con espera) | Tocar al cliente |
| Limpiar una mesa sucia | Tocar la mesa |
| Mandar a descansar a un cocinero cansado | Tocar al cocinero |
| Turbo en la cocina un rato (cansa al equipo) | Botón de turbo o tecla `T` |
| Pedido urgente de insumos (+50%) | Botón de la caja en el HUD |
| Pausa / velocidad | `Espacio`, `1` `2` `3` |

**Decisiones con consecuencias:** pedidos grandes con hora de entrega, hornos rotos, cortes de luz, inspecciones, una influencer que quiere pasar primero, ofertas de proveedores.

## Sistemas
- **Clientes:** familias, estudiantes, oficinistas, jubilados, turistas e hinchas. Cada tipo tiene sus gustos, cuánto paga, cuánta paciencia tiene y cuánta propina deja. Quién viene depende de la hora, el día de la semana, la noticia del día y el barrio.
- **Semana:** el día 1 es lunes. Lunes tranquilo; viernes y fin de semana viene más gente (más familias y turistas, casi sin oficinistas). El pronóstico avisa qué día viene mañana.
- **Reputación:** promedio de lo que opinan los clientes (espera, precio, gustos, mesas limpias, decoración). Un solo día no la mueve más de ±0,5★ (los eventos como el crítico sí); el cierre muestra cuánto subió o bajó y por qué, con **reseñas** de los clientes (la mejor, la peor y una al azar).
- **Recetas:** 7 clásicas para aprender y un creador de recetas propias (masa + queso + hasta 3 de 13 ingredientes extra, como calabresa, choclo o roquefort). Cada receta muestra con una tira de colores a qué tipo de cliente le gusta. Ingredientes nuevos con proveedores.
- **Construcción:** obra del local, mostrador, hornos (hasta 4, a leña opcional), segunda caja con cajero, heladera en 3 tamaños, vidriera y decoración, y dos ampliaciones del salón sobre el mismo terreno.
- **Caja:** con una sola caja la fila avanza de a un cliente; en el final del juego es el cuello de botella (la cocina da abasto pero la gente no llega a pedir). La segunda caja atiende en paralelo y la fila pasa de 9 a 12 lugares: en las pruebas, +39% de clientes atendidos y +52% de ganancia con el local al máximo.
- **Salón:** editor por grilla (mesas, plantas, faroles, rocola, tele para el partido, heladera de bebidas) y ampliación del salón. La decoración suma ambiente: más clientes, más paciencia y más satisfacción. Clientes y mozos caminan esquivando los muebles.
- **Insumos:** se vencen, la heladera tiene capacidad y se usa primero lo más viejo. El botón "Reponer" compra según un pronóstico de demanda.
- **Equipo:** cocineros con velocidad, aguante, sueldo y nivel; se cansan. Mozos que limpian solos. Delivery con motos.
- **Economía:** precios por receta, mercado diario, servicios e impuestos, sueldos, préstamos, sucursales y la pizzería rival.
- **Progresión:** 6 rangos, 24 logros y estadísticas con gráfico.
- **Ambiente:** atardecer cálido y noche con luces de verdad (lámparas colgantes, velas en las mesas, faroles, neón y la cocina iluminada); riel de comandas en la cocina que muestra cuántos pedidos esperan; estantes donde todavía no hay hornos.
- **Interfaz de juego:** todo en fuente pixel (Pixelify Sans, licencia SIL OFL 1.1 en `fonts/OFL.txt`, incrustada en `fonts.css` para que ande abriendo el archivo directo), un solo marco de pantalla para HUD, escenario y barra de abajo, botones con bisel, ventanas y casilleros con borde pixel, pestañas con íconos, barras de scroll pixel, cursores pixel, sonido en cada botón y sin el menú del clic derecho del navegador. Sin emojis: los íconos los dibuja el propio juego (`js/icons.js`).
- **Pixel art en alta:** la simulación corre en 320x180, pero todo se dibuja al doble (640x360 píxeles de arte): personajes con cara, pelo, ropa y accesorios por tipo de cliente, muebles con sombras y contorno, hornos de ladrillo con fuego, pizzas con sus ingredientes. El canvas se adapta a la pantalla (escala entera y suavizado final) para que todos los píxeles queden parejos. Íconos de la interfaz de 16x16, retratos de 32x32 y logo hecho de bloques.
- **Diálogos:** los personajes de la campaña hablan en una caja tipo RPG abajo de la pantalla, con retrato y el texto que se escribe solo (un toque lo completa; otro, o Espacio/Enter, avanza).
- **Pantalla completa:** en Opciones (en la versión de escritorio también F11).
- **Idiomas:** español e inglés (detecta el del navegador; se cambia en el título u Opciones).
- **Guardado:** automático (cada mañana y cada pocos segundos durante el día). Exportar/importar en Opciones. Las partidas viejas se migran solas (las de antes del terreno se cargan como ya construidas).

## Publicar en itch.io
```bash
node tools/build-itch.js          # arma dist/pizzeria-pixel-web.zip (index.html en la raíz, ~150 KB)
node tools/build-itch.js --demo   # opcional: dist/pizzeria-pixel-demo-web.zip (capítulos 1-2 y 7 días de modo libre)
```
En la página del proyecto en itch.io:
- **Kind of project:** HTML. Subí el zip y marcá *This file will be played in the browser*.
- **Embed options:** tamaño 1280×720 (a 960×540 entra pero queda apretado), *Fullscreen button* activado y *Mobile friendly* en horizontal.
- **Cover image:** `marketing/itch/cover-es.png` o `cover-en.png` (630×500). Capturas: `marketing/screenshots/`.
- Cuando tengas el link de la página, ponelo en `ITCH_URL` (`js/data.js`) y volvé a armar el zip: aparece en Opciones (para comentar o calificar) y al final de la demo.

Dentro de itch.io el juego corre en un iframe: se guarda solo en el navegador del jugador (Exportar/Importar en Opciones sirve para pasarlo a otra compu) y, si la página no deja pantalla completa, Opciones avisa que se use el botón de la página.

## Versión demo
En `js/data.js` poné `DEMO_BUILD = true` (o abrí `index.html?demo` para probarla, o armá el zip con `--demo`). La demo tiene los capítulos 1 y 2 y 7 días de modo libre, y termina con una pantalla que invita a conseguir el juego completo en itch.io (`ITCH_URL`).

## Versión de escritorio (Electron)
```bash
cd desktop
npm install
npm start            # abre el juego en una ventana (F11 = pantalla completa)
npm run pack:win     # genera el ejecutable para Windows en desktop/dist
npm run pack:linux   # ... o para Linux
```
`npm start` y `pack` copian el juego a `desktop/app` antes de abrirlo o empaquetarlo. En itch.io la versión de escritorio se puede subir como descarga opcional al lado de la versión web (zipeá la carpeta que queda en `desktop/dist`).

## Capturas y portada para itch.io
```bash
npm i -D playwright && npx playwright install chromium   # una sola vez
node tools/screenshots.js                               # marketing/screenshots/*.png (1920×1080) y marketing/itch/cover-*.png (630×500)
```

## Pruebas automáticas
```bash
node tools/test.js          # casos borde, guardados dañados, traducciones completas y "mono loco" (~2 min)
node tools/test.js --long   # además un bot juega y tiene que ganar los 5 capítulos (~4 min más)
```
Usa el mismo Playwright que las capturas. Sale con código 1 si algo falla: correlo antes de subir cambios.

## Lanzamiento
En `marketing/` están los textos de la página de itch.io en español e inglés (`store-page.md`), el plan de lanzamiento en itch.io con la checklist y el guion del tráiler (`launch-plan.md`), y el kit de prensa (`press-kit.md`).

## Agregar un idioma
Copiá `js/lang-en.js`, `js/lang-en-2.js` y `js/lang-en-3.js`, cambiá `LANGS.en` por el código nuevo (por ejemplo `LANGS.pt`), traducí los valores y agregá los `<script>` en `index.html` y el botón en `langButtons()` (`js/ui.js`). Abriendo el juego con `?debug&lang=pt`, la variable `I18N_MISS` lista los textos que falten.

## Estructura
```
index.html          estructura, HUD y carga de scripts
style.css           estilos de la interfaz de juego (responsive, celular vertical y acostado)
fonts.css           fuente pixel incrustada (licencia en fonts/OFL.txt)
js/data.js          constantes: recetas, ingredientes, clientes, muebles, clima, noticias, logros
js/engine.js        utilidades, canvas adaptable a la pantalla, traducción tr(), fuente pixel, configuración, sonido y música
js/state.js         estado, guardado y migración, recetas, insumos, economía, logros
js/layout.js        salón: grilla, caminos (BFS), validación y editor de muebles
js/sim.js           salón: clientes, demanda, satisfacción, interacción con mouse y dedo
js/kitchen.js       cocina: cocineros, hornos, delivery, mozos, pedidos grandes
js/events.js        eventos con decisión, transiciones de fase y cierre del día
js/campaign.js      campaña: capítulos, objetivos, diálogos, vecinos, demo
js/draw.js          terreno, local (fondo cacheado), marcas de lo que falta instalar, muebles e iluminación
js/art.js           herramientas de pixel art (contorno, elipses, sombras, caché), personas, retratos, logo y efectos
js/icons.js         íconos pixel art de 16x16 de la interfaz (se dibujan al cargar, sin archivos de imagen)
js/sprites.js       pizzas, hornos, personas, motos y composición de cada cuadro
js/ui.js            panel, pantallas, modal, pistas, HUD e idioma
js/tabs.js          pestañas de gestión de la mañana (incluye el creador de recetas)
js/actions.js       acciones de los botones y pronóstico de demanda
js/lang-en*.js      traducción al inglés
js/main.js          bucle principal, entrada y arranque
desktop/            versión de escritorio con Electron
tools/              pruebas automáticas (test.js) y generador de capturas
marketing/          textos de tienda, plan de lanzamiento, kit de prensa y capturas
```
Son scripts clásicos (no módulos ES) para que funcione abriendo el archivo directo, sin servidor. Con `index.html?debug` el juego expone `window.__pp` para pruebas automáticas.
