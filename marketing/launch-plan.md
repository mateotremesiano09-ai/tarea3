# Plan de lanzamiento en itch.io — Pizzería Pixel

> itch.io cambia sus opciones de vez en cuando: revisá la ayuda oficial (itch.io/docs) antes de cada paso.

## 1. Lo que ya está hecho en el repo
- Juego completo en español e inglés, con campaña de 5 capítulos y modo libre.
- **Zip para subir:** `node tools/build-itch.js` → `dist/pizzeria-pixel-web.zip` (index.html en la raíz, ~150 KB, sin dependencias externas).
- **Demo opcional:** `node tools/build-itch.js --demo` (capítulos 1-2 y 7 días de modo libre).
- **Portada 630×500** (`marketing/itch/cover-es.png` / `cover-en.png`) y **capturas 1920×1080** (`marketing/screenshots/`): `node tools/screenshots.js`.
- Probado dentro de un iframe de otro dominio, como lo muestra itch.io: carga, guarda y avisa si no hay permiso de pantalla completa.

## 2. Armar la página (borrador)
1. **Create new project** → *Kind of project: HTML*, *Classification: Games*, *Release status: In development* mientras probás.
2. **Uploads:** subí `pizzeria-pixel-web.zip` y marcá *This file will be played in the browser*.
3. **Embed options:** *Viewport* 1280×720, *Fullscreen button* sí, *Mobile friendly* sí (orientación horizontal), *Automatically start on page load* no (así el sonido arranca con el primer clic).
4. **Textos:** título, frase corta y descripción de `store-page.md`. Idiomas: español e inglés. *Inputs:* mouse, teclado y pantalla táctil.
5. **Imágenes:** la portada (630×500) y 3 a 5 capturas. Un GIF corto de la hora pico ayuda mucho.
6. **Precio:** para el primer lanzamiento conviene *gratis* o *pagá lo que quieras* (mínimo 0): más gente lo prueba y deja comentarios.
7. **Uso de IA:** itch.io pide declarar si el proyecto usa IA generativa. Completalo según cómo se hizo el juego.
8. Guardá como **Draft**, abrí la vista previa y jugá un día entero en la página real (PC y celular).

## 3. Publicar
1. Poné el link de la página en `ITCH_URL` (`js/data.js`), volvé a correr `node tools/build-itch.js` y reemplazá el zip.
2. Cambiá *Visibility* a **Public**.
3. Escribí un **devlog** corto de lanzamiento (qué es, cómo se juega, qué viene). Cada actualización grande, otro devlog: los seguidores reciben aviso.
4. Respondé los comentarios los primeros días: es donde aparecen los bugs reales.
5. El **desafío del día** es una buena excusa para volver: invitá a pegar el resultado (botón *Copiar resultado*) en los comentarios y comentá los mejores puntajes en un devlog.

## 4. Difusión
- Comunidades: r/WebGames, r/IndieGaming, r/tycoon, r/uruguay, r/argentina, grupos de devs uruguayos.
- Videos cortos (TikTok / Shorts / Reels), 2-3 por semana:
  - "Le serví ananá a un jubilado" (gusto en rojo y bastón).
  - "Día de partido en mi pizzería" (x3, fila llena, turbo).
  - "Armé la pizzería más linda del barrio" (time-lapse del editor).
  - "La receta secreta de la abuela" (diálogo con Doña Rosa).
- Creadores que juegan tycoons y juegos "cozy": canales chicos y medianos responden más.

## 5. Guion del tráiler (≈40 s)
| Tiempo | Imagen | Texto en pantalla |
|---|---|---|
| 0–4 s | El terreno vacío, Doña Rosa: "Tu abuela tuvo su pizzería acá" | — |
| 4–10 s | La obra, el horno, el primer cliente, ¡ding!, monedas | "Empezá con un terreno vacío" |
| 10–16 s | Creador de recetas: la tira de gustos en verde y rojo | "Inventá tus pizzas" |
| 16–22 s | Editor: rocola, tele, mesas | "Armá tu salón" |
| 22–30 s | Día de partido: fila llena, turbo, fainá, mesas sucias | "Sobreviví la hora pico" |
| 30–36 s | Don Pepino: "Este barrio es mío, pibe" | "Ganale la guerra a Don Pepino" |
| 36–40 s | Logo | "Gratis en itch.io" |

## 6. Pruebas con personas antes de publicar
- 5 a 10 personas que no conozcan el juego, sin explicarles nada.
- Mirar: ¿entienden el primer día solos? ¿en qué minuto se aburren? ¿qué no encuentran?
- Ajustar la dificultad de la campaña con esos datos (hoy está calibrada con bots).
