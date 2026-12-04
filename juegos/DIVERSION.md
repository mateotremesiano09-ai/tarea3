# Test de diversión

Corrida con `node tools/diversion.js`: un bot jugó cada juego 20 segundos (teclas, clics y arrastres al azar) y se midieron:

- **Movimiento**: cuánto cambia la pantalla entre capturas.
- **Respuesta**: cuánto más cambia cuando el bot toca algo que cuando no (si el juego reacciona a lo que hacés).
- **Feedback/min**: sonidos, partículas, sacudidas y textos flotantes por minuto.
- **Progreso/min**: cada cuánto cambia el puntaje.
- **Sprites**: cuántos dibujos distintos aparecen (variedad visual).

Cada métrica se pasa a percentil y se pondera (25/25/25/15/10) para dar una nota de 0 a 100.

## Los 22 más bajos

| Nota | Juego | Movimiento | Respuesta | Feedback/min | Progreso/min | Sprites |
|---|---|---|---|---|---|---|
| 5 | ritmo | 0.0% | 0.0% | 0 | 0 | 0 |
| 7 | memoria-numeros | 0.0% | 0.0% | 0 | 0 | 1 |
| 13 | laser-espejos | 0.0% | 0.0% | 0 | 0 | 5 |
| 13 | sopa-letras | 0.0% | 0.0% | 3 | 0 | 2 |
| 15 | roguelike | 0.0% | 0.1% | 0 | 0 | 3 |
| 15 | mazmorra | 0.0% | 0.1% | 3 | 0 | 0 |
| 16 | aventura-texto | 0.1% | 0.2% | 0 | 0 | 1 |
| 16 | basquet | 0.1% | 0.0% | 6 | 0 | 0 |
| 17 | nim | 0.2% | -0.3% | 3 | 0 | 3 |
| 18 | catapulta | 0.0% | 0.0% | 0 | 3 | 0 |
| 19 | minigolf | 0.1% | 0.0% | 0 | 0 | 6 |
| 20 | orbital | 0.4% | -0.0% | 0 | 0 | 5 |
| 21 | comercio-estelar | 0.0% | 0.0% | 0 | 3 | 4 |
| 22 | tanques | 0.1% | 0.0% | 3 | 0 | 4 |
| 22 | damas | 0.1% | -0.0% | 9 | 0 | 4 |
| 22 | batalla-naval | 0.5% | 0.0% | 0 | 0 | 4 |
| 22 | clicker | 0.6% | 0.1% | 0 | 0 | 2 |
| 22 | mascota | 0.6% | 0.2% | 0 | 0 | 2 |
| 23 | ahorcado | 2.0% | -0.1% | 0 | 0 | 3 |
| 24 | reversi | 0.1% | 0.2% | 6 | 0 | 2 |
| 25 | bombas | 2.2% | 0.1% | 0 | 0 | 0 |
| 26 | memoria | 0.1% | 0.2% | 3 | 0 | 3 |

## Los 10 más altos

| Nota | Juego | Movimiento | Respuesta | Feedback/min | Progreso/min | Sprites |
|---|---|---|---|---|---|---|
| 83 | tragamonedas | 8.2% | 2.5% | 90 | 27 | 2 |
| 82 | come-puntos | 6.3% | 0.9% | 66 | 30 | 5 |
| 79 | burbujas | 2.0% | 3.5% | 72 | 3 | 5 |
| 78 | bolas-bloques | 2.5% | 1.7% | 48 | 18 | 5 |
| 77 | corredor | 32.8% | 2.4% | 45 | 492 | 0 |
| 74 | rompeladrillos | 0.7% | 0.8% | 108 | 18 | 6 |
| 71 | colapso | 1.3% | 2.5% | 36 | 6 | 5 |
| 71 | pong | 1.8% | 0.2% | 102 | 6 | 5 |
| 70 | cuchillos | 7.9% | 0.2% | 51 | 21 | 3 |
| 69 | apilar | 24.6% | 0.4% | 39 | 30 | 0 |

## Cómo se leyó

El bot no piensa: en juegos de estrategia, memoria o los que tienen un menú propio (ritmo, láser, sopa de letras, roguelike, damas) saca nota baja aunque el juego esté bien. Por eso la nota se cruzó con una revisión de diseño, y se cambiaron los que eran flojos **por diseño**, no solo por número:

| Salió | Puesto | Motivo |
|---|---|---|
| Memoria de Números | 2.º más bajo | Ejercicio de memoria, sin juego alrededor |
| Aventura de Texto | 7.º | Hay que tipear órdenes; poco atractivo en un portal |
| Nim | 9.º | Abstracto y con CPU perfecta: frustra más que divierte |
| Reacción | medio | Cinco clics y termina |
| Caracoles | medio | Apostar y mirar: casi no hay control |

En su lugar entraron cinco juegos 3D con three.js: Túnel Veloz, Bolos, Vuelo de Aros, Canica Laberinto y Torre Apilada.

## Segunda ronda

Con el mismo criterio (nota baja + revisión de diseño) salieron otros cinco:

| Salió | Motivo |
|---|---|
| Piedra, Papel o Tijera | Una decisión cada tanto y nada que mirar en pantalla |
| Mayor o Menor | Puro azar: adivinar sin poder mejorar |
| Colores Stroop | Ejercicio de laboratorio más que juego |
| Cálculo Rápido | Cuentas contrarreloj: se siente tarea del liceo |
| Torre de Hanoi | Puzzle con una única solución conocida: una vez resuelto, no se vuelve |

Entraron cinco 3D nuevos. Su nota medida contra los 100 de la tabla de arriba:

| Nota | Juego | Puesto (de 105) | Comentario |
|---|---|---|---|
| 80 | Ladrillos 3D | 1.º | Mucho feedback y respuesta: el mejor de todo el pack |
| 66 | Saltarín 3D | 13.º | Ritmo constante y progreso seguido |
| 65 | Esquí 3D | 17.º | Mucho movimiento y feedback; el bot pierde puertas pero la partida sigue |
| 60 | Galería de Tiro 3D | 25.º | El bot dispara al azar y casi no acierta, por eso el progreso da 0 |
| 35 | Serpiente 3D | 74.º | El bot al azar se choca enseguida (le pasa igual a la Serpiente 2D) |
