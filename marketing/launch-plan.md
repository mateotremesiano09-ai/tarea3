# Plan de lanzamiento — Pizzería Pixel

> Las cifras y requisitos de las tiendas cambian: verificá todo en la documentación oficial (Steamworks, itch.io) antes de cada paso.

## 1. Lo que ya está hecho en el repo
- Juego completo en español e inglés, con campaña de 5 capítulos y modo libre.
- **Versión demo**: `DEMO_BUILD = true` en `js/data.js` (capítulos 1-2 y 7 días de modo libre, con pantalla final que invita a la lista de deseos). Para probarla: abrir `index.html?demo`. Cuando tengas la página de la tienda, poné el link en `STORE_URL`.
- **Escritorio** (Steam): `desktop/` con Electron. `npm install` y `npm run pack:win` / `pack:linux` generan el ejecutable.
- **Capturas** 1920×1080: `node tools/screenshots.js` → `marketing/screenshots/`.

## 2. Lo que falta y no es programar (en orden)
1. **Nombre**: confirmar que "Pizzería Pixel" no esté registrado y que se encuentre en buscadores. Si no, elegir otro antes de hacer el arte de tienda.
2. **Arte de tienda** (lo más importante para vender): la imagen principal ("cápsula") con el logo, Don Pepino y el local. Conviene un artista; es lo que la gente ve primero.
3. **Página "Próximamente" en Steam** lo antes posible: cada día publicada suma listas de deseos. Pago único de USD 100 por juego (Steam Direct), que se recupera después de los primeros USD 1.000 de ventas.
4. **Tráiler** de 30–60 s (guion abajo).
5. **Demo en itch.io** (web, gratis) para juntar opiniones y probar el arranque con gente real.
6. **Steam Next Fest** con la demo (hay ediciones varias veces al año; la inscripción cierra semanas antes).
7. **Lanzamiento** con 10–15% de descuento la primera semana.

## 3. Imágenes de la tienda (Steam)
| Imagen | Tamaño | Qué mostrar |
|---|---|---|
| Cápsula de cabecera | 920×430 | Logo grande + la pizzería con gente |
| Cápsula principal | 1232×706 | Escena de hora pico, Don Pepino de fondo |
| Cápsula pequeña | 462×174 | Solo el logo bien legible |
| Cápsula vertical | 748×896 | Personajes (Rosa, Pepino, cocinero) + logo |
| Biblioteca (portada) | 600×900 | Igual que la vertical |
| Biblioteca (héroe) | 3840×1240 | El salón de noche, sin texto |
| Logo de biblioteca | 1280×720 (PNG transparente) | Logo |
| Capturas | 1920×1080 (mín. 5) | `marketing/screenshots/` |

Consejo: en la cápsula pequeña el logo tiene que leerse en 2 segundos. Usá los colores del juego (dorado y rojo sobre violeta oscuro).

## 4. Guion del tráiler (≈45 s)
| Tiempo | Imagen | Texto en pantalla |
|---|---|---|
| 0–4 s | Puerta del local vieja, Doña Rosa: "Tu abuela te dejó la pizzería" | — |
| 4–10 s | Primer cliente, la pizza sale del horno, ¡ding!, monedas | "Empezá con un terreno vacío" |
| 10–16 s | Creador de recetas: ananá + jamón, la tira de gustos en verde y rojo | "Inventá tus pizzas" |
| 16–22 s | Editor: rocola, tele, mesas | "Armá tu salón" |
| 22–30 s | Día de partido: fila llena, turbo en la cocina, fainá, mesas sucias | "Sobreviví la hora pico" |
| 30–36 s | Lluvia, motos de delivery saliendo | "Delivery, clima, eventos" |
| 36–42 s | Don Pepino: "Este barrio es mío, pibe" | "Ganale la guerra a Don Pepino" |
| 42–45 s | Logo + "Agregalo a tu lista de deseos" | Fecha / Steam |

Música: la cumbia de la jornada, acelerando en la hora pico.

## 5. Videos cortos para redes (TikTok / Shorts / Reels)
- "Le serví ananá a un jubilado" (gusto en rojo + bastón).
- "Día de partido en mi pizzería" (x3, fila llena, ¡A full!).
- "Armé la pizzería más linda del barrio" (time-lapse del editor).
- "La receta secreta de la abuela" (diálogo con Doña Rosa).
Publicar 2–3 por semana desde que exista la página de tienda.

## 6. Prensa y creadores
- Kit de prensa: `marketing/press-kit.md` + capturas + GIFs.
- Escribir a creadores que juegan tycoons y juegos "cozy" (canales chicos y medianos responden más).
- Comunidades: r/tycoon, r/IndieGaming, r/uruguay, r/argentina, grupos de devs uruguayos.

## 7. Pruebas con personas antes de lanzar
- 5–10 personas que no conozcan el juego, sin explicarles nada.
- Mirar: ¿entienden el primer día solos? ¿en qué minuto se aburren? ¿qué no encuentran?
- Ajustar la dificultad de la campaña con esos datos (hoy está calibrada con bots).
