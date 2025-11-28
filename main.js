const GRID_SIZE = 100;
const CELL_SIZE = 6; // tamaño en píxeles de cada celda

const canvas = document.getElementById('grid');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const speedInput = document.getElementById('speed');
const speedLabel = document.getElementById('speed-label');
const fileLoader = document.getElementById('file-loader');

canvas.width = GRID_SIZE * CELL_SIZE;
canvas.height = GRID_SIZE * CELL_SIZE;

let grid = createEmptyGrid();
let running = false;
let timer = null;
let delayMs = speedToDelay(Number(speedInput.value));
updateSpeedLabel();
render();

// Utilidades básicas
function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
}

function toggleCell(row, col) {
  grid[row][col] = grid[row][col] ? 0 : 1;
  render();
}

// Dibuja fondo, celdas vivas y líneas de la cuadrícula.
function render() {
  ctx.fillStyle = '#0b1222';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Pinta celdas vivas
  ctx.fillStyle = '#22d3ee';
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c]) {
        ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }
  }

  // Líneas de la cuadrícula
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID_SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * CELL_SIZE + 0.5);
    ctx.lineTo(canvas.width, i * CELL_SIZE + 0.5);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i * CELL_SIZE + 0.5, 0);
    ctx.lineTo(i * CELL_SIZE + 0.5, canvas.height);
    ctx.stroke();
  }
}

function speedToDelay(speedValue) {
  // Mapea slider 1-10 a 1000-100 ms
  const clamped = Math.min(10, Math.max(1, speedValue));
  return 1100 - clamped * 100;
}

function updateSpeedLabel() {
  speedLabel.textContent = `${delayMs} ms`;
}

// Cuenta vecinos vivos ignorando coordenadas fuera de la cuadrícula (se consideran muertas).
function countNeighbors(r, c) {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= GRID_SIZE || nc >= GRID_SIZE) continue; // fuera de borde = muerto
      if (grid[nr][nc]) count++;
    }
  }
  return count;
}

// Calcula la siguiente generación aplicando las reglas de Conway.
function nextGeneration() {
  const next = createEmptyGrid();
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const neighbors = countNeighbors(r, c);
      if (grid[r][c]) {
        // Viva
        next[r][c] = neighbors === 2 || neighbors === 3 ? 1 : 0;
      } else {
        // Muerta
        next[r][c] = neighbors === 3 ? 1 : 0;
      }
    }
  }
  grid = next;
}

// Loop de simulación gobernado por delayMs (ajustable con el slider).
function loop() {
  if (!running) return;
  nextGeneration();
  render();
  timer = setTimeout(loop, delayMs);
}

// --- Interacción ---

canvas.addEventListener('click', (event) => {
  if (running) return; // solo editar antes de iniciar o en pausa
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = Math.floor((event.clientX - rect.left) * scaleX / CELL_SIZE);
  const y = Math.floor((event.clientY - rect.top) * scaleY / CELL_SIZE);
  if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
    toggleCell(y, x);
  }
});

startBtn.addEventListener('click', () => {
  if (running) return;
  running = true;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  loop();
});

pauseBtn.addEventListener('click', () => {
  running = false;
  pauseBtn.disabled = true;
  startBtn.disabled = false;
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
});

speedInput.addEventListener('input', (e) => {
  delayMs = speedToDelay(Number(e.target.value));
  updateSpeedLabel();
});

fileLoader.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const loaded = parseGridFromData(data);
    if (!loaded) throw new Error('Formato no reconocido');
    grid = loaded;
    render();
  } catch (err) {
    alert('No se pudo cargar el archivo JSON: ' + err.message);
  } finally {
    e.target.value = '';
  }
});

function parseGridFromData(data) {
  // Formato 1: { grid: [[0,1,0,...], [...], ...] }
  if (data && Array.isArray(data.grid) && data.grid.length === GRID_SIZE) {
    const candidate = createEmptyGrid();
    for (let r = 0; r < GRID_SIZE; r++) {
      if (!Array.isArray(data.grid[r]) || data.grid[r].length !== GRID_SIZE) return null;
      for (let c = 0; c < GRID_SIZE; c++) {
        candidate[r][c] = data.grid[r][c] ? 1 : 0;
      }
    }
    return candidate;
  }

  // Formato 2: { liveCells: [[fila, col], ...] } o { cells: [[fila, col], ...] }
  const coords = data?.liveCells || data?.cells;
  if (Array.isArray(coords)) {
    const candidate = createEmptyGrid();
    for (const pair of coords) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const [r, c] = pair.map(Number);
      if (Number.isInteger(r) && Number.isInteger(c) && r >= 0 && c >= 0 && r < GRID_SIZE && c < GRID_SIZE) {
        candidate[r][c] = 1;
      }
    }
    return candidate;
  }

  return null;
}
