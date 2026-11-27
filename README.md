# 🍕 Pizzería Pixel

Tycoon indie en pixel art: heredaste un localcito con un horno viejo y $300. Convertilo en la mejor pizzería de la ciudad.

## Cómo ejecutarlo
Abrí `index.html` en el navegador (doble clic). No necesita servidor, internet ni instalar nada. Funciona en PC y en celular.

## Cómo se juega

**Mañana (gestión)**: comprás insumos, ponés precios, aprendés recetas, mejorás el local, armás el equipo, elegís publicidad y manejás el banco. Antes de abrir mirá el clima, el pronóstico, la pizza de moda, las noticias y la competencia.

**Jornada (11:00 a 23:00)**: los clientes hacen fila, piden y pagan; los cocineros arman la pizza y la llevan al horno (2 por horno); después comen en una mesa o se la llevan. Durante el día podés:

| Acción | Cómo |
|---|---|
| Regalar fainá a un cliente impaciente (gasta 1 de masa, tiene espera) | Tocar al cliente |
| Limpiar una mesa sucia | Tocar la mesa |
| Mandar a descansar a un cocinero cansado | Tocar al cocinero |
| Cocina "a full" un rato (cansa al equipo) | 🔥 o tecla `T` |
| Pedido urgente de insumos (+50%) | 📦 |
| Pausa / velocidad | `Espacio`, `1` `2` `3` |

**Decisiones durante el día**: pedidos grandes con hora de entrega, hornos que se rompen, cortes de luz, inspecciones sanitarias, una influencer que quiere pasar primero, proveedores con ofertas.

## Sistemas
- **Insumos con vencimiento** (cada uno dura distinto) y **heladera con capacidad** (se puede mejorar). Se usa primero lo más viejo. El botón "Reponer" calcula la compra según la demanda real de los últimos días.
- **Demanda variable**: clima (lluvia = más delivery), pizza de moda, noticias (partido, feriado, festival, paro...) y horas pico.
- **Reputación** (promedio de la satisfacción): espera, precio justo, limpieza, decoración, hornos a leña. Más reputación = más clientes que aceptan precios más altos.
- **Equipo**: cada cocinero tiene velocidad, aguante y sueldo propios, gana experiencia y sube de nivel. Hay mozos que limpian solos.
- **Delivery** con motos y repartidores.
- **Competencia**: desde el día 8 abre "Don Pepino", que mejora con el tiempo y te saca clientes si tu reputación es menor.
- **Banco**: préstamos en cuotas y sucursales que dan ganancia diaria.
- **Progresión**: 6 rangos, 16 logros, estadísticas con gráfico.
- **Meta**: $5.000 en caja con 4★. Se puede seguir jugando después.
- **Quiebra**: 3 días seguidos en rojo.

## Guardado
Se guarda solo (cada mañana y cada pocos segundos durante el día), así que si cerrás la pestaña retomás donde quedaste. Desde ⚙ Opciones podés exportar/importar la partida a un archivo, ajustar volúmenes y activar/desactivar el tutorial. Las partidas de la versión anterior se migran automáticamente.

## Estructura
```
index.html        estructura, HUD y carga de scripts
style.css         estilos (responsive, modo celular vertical)
js/data.js        constantes: recetas, insumos, clima, eventos, logros
js/engine.js      utilidades, fuente pixel, configuración, sonido y música (WebAudio)
js/state.js       estado de la partida, guardado/migración, insumos, economía, logros
js/sim.js         salón: clientes, mesas, demanda, interacción con el mouse/dedo
js/kitchen.js     cocina: cocineros, hornos, delivery, mozos, pedidos grandes
js/events.js      eventos con decisión, transiciones de fase y cierre del día
js/draw.js        dibujo del local y muebles
js/sprites.js     sprites y composición de cada cuadro
js/ui.js          panel, pantallas, modal, pistas, avisos y HUD
js/tabs.js        pestañas de gestión de la mañana
js/actions.js     acciones de los botones
js/main.js        bucle principal, entrada y arranque
```
Son scripts clásicos (no módulos ES) para que funcione abriendo el archivo directo, sin servidor. Para pruebas automáticas, abrir con `index.html?debug` expone `window.__pp`.
