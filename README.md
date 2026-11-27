# 🍕 Pizzería Pixel

Tycoon indie en pixel art: heredaste un localcito con un horno viejo y $300. Convertilo en la mejor pizzería de la ciudad.

## Cómo ejecutarlo
Abrí `index.html` en el navegador (doble clic). No necesita servidor ni instalar nada.

## Cómo se juega
- **Mañana:** comprás insumos (los precios cambian cada día), ajustás precios, aprendés recetas, mejorás el local, contratás cocineros y elegís publicidad.
- **Jornada (11:00–23:00):** los clientes hacen fila, piden y pagan; los cocineros arman la pizza y la llevan al horno.
- Si esperan mucho se van y les devolvés la plata. Si es caro para tu reputación, no piden. Sin insumos, se van enojados.
- **Reputación:** sube con atención rápida, precios justos, decoración, hornos a leña y mesas.
- Al cierre pagás sueldos y alquiler. 3 días seguidos en rojo = quiebra.
- **Meta:** $5.000 en caja con 4★ de reputación (después podés seguir).
- Eventos aleatorios: lluvia, partido, feriado, crítico gastronómico, suba del queso, etc.

Controles: `Espacio` pausa, `1`/`2`/`3` velocidad, 📦 pedido urgente de insumos (+50%). Se guarda solo cada mañana (localStorage).

## Archivos
- `index.html` — estructura y HUD
- `style.css` — estilos de la UI
- `game.js` — simulación, dibujo pixel art (canvas 320×180), sonido WebAudio y guardado
