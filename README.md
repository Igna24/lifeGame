# Juego de la Vida de Conway (100 x 100)

Simulación interactiva del Juego de la Vida: define un estado inicial clickeando en el grid, ajusta la velocidad, inicia la evolución y pausa cuando quieras. Incluye carga de patrones desde JSON.

## Requisitos
- Solo necesitas un navegador moderno. Abre `index.html` (doble clic o con un servidor local como Live Server).

## Cómo usar
1. **Editar celdas**: con la simulación en pausa, haz clic en el canvas para activar/desactivar celdas.
2. **Velocidad**: slider de 1 a 10 (1 ≈ 1000 ms entre generaciones, 10 ≈ 100 ms).
3. **Iniciar**: botón "Iniciar" arranca la simulación.
4. **Pausar**: detiene la simulación; puedes editar de nuevo y reanudar con "Iniciar".
5. **Bordes**: todo lo que está fuera del 100x100 cuenta como muerto y nunca se activa.

## Carga de patrones JSON
Botón "Cargar JSON" acepta dos formatos:
- **Grid completo** (100x100): `{"grid": [[0,1,0,...], [...], ...]}`
- **Coordenadas vivas**: `{"liveCells": [[fila, col], ...]}` (también se admite `cells`).

### Ejemplos
- `ejemplo.json`: mezcla de glider, ancla y bloque estable.
- `glider.json`: planeador en la esquina superior izquierda.
- `oscilador.json`: blinker + bloque.
- `grid_glider.json`: mismo planeador usando el formato `grid` (matriz 100x100).

Si usas el formato `grid`, asegúrate de que haya exactamente 100 filas y cada fila 100 valores `0/1`; de lo contrario el loader lo rechaza. Ejemplo de construcción en JS:

## Archivos
- `index.html`: estructura y controles.
- `style.css`: estilos y layout.
- `main.js`: lógica del juego, render y carga de patrones.
- `ejemplo.json`, `glider.json`, `oscilador.json`: patrones listos para cargar.

## Notas técnicas
- Grid fijo de 100x100, cada celda vale 0 (muerta) o 1 (viva).
- Reglas clásicas de Conway: <2 vecinos muere, 2-3 vive, >3 muere, celda muerta con 3 vecinos nace.
- Loop con `setTimeout` según el delay del slider.
- En pausa no avanza el tiempo y se permiten ediciones manuales.
