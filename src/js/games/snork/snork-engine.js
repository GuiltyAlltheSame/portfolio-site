export const BASE_COLUMNS = 24;
export const BOARD_HEIGHT = 18;
export const SEEDS_PER_FRUIT = 5;

export const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }
};

// [column, row, length, axis] in the 24-column maze template.
const mazes = [
  [[4, 4, 8, 'x'], [11, 4, 5, 'y'], [14, 4, 5, 'x'], [18, 4, 5, 'y'],
    [5, 10, 6, 'y'], [5, 15, 8, 'x'], [14, 12, 6, 'x']],
  [[4, 3, 9, 'y'], [4, 11, 6, 'x'], [8, 5, 8, 'x'], [15, 5, 5, 'y'],
    [19, 6, 9, 'y'], [12, 14, 8, 'x'], [9, 14, 3, 'y']],
  [[3, 4, 9, 'x'], [11, 4, 4, 'y'], [6, 8, 6, 'x'], [3, 11, 7, 'x'],
    [12, 13, 9, 'x'], [12, 10, 4, 'y'], [19, 3, 7, 'y'], [16, 9, 4, 'x']],
  [[4, 2, 6, 'y'], [4, 7, 5, 'x'], [19, 10, 6, 'y'], [15, 10, 5, 'x'],
    [10, 3, 9, 'x'], [5, 14, 9, 'x'], [5, 11, 4, 'y'], [11, 9, 3, 'y'], [12, 6, 3, 'x']]
];

export const MAZE_COUNT = mazes.length;

function buildWalls(level, columns) {
  const walls = new Map();
  const offset = Math.floor((columns - BASE_COLUMNS) / 2);
  for (const [x, y, length, axis] of mazes[level]) {
    for (let index = 0; index < length; index++) {
      const column = x + offset + (axis === 'x' ? index : 0);
      const row = y + (axis === 'y' ? index : 0);
      walls.set(row * columns + column, axis);
    }
  }
  return walls;
}

function placeFood({ snake, walls, columns }) {
  const occupied = new Set(snake);
  const available = [];

  for (let cell = 0; cell < columns * BOARD_HEIGHT; cell++) {
    if (!walls.has(cell) && !occupied.has(cell)) available.push(cell);
  }

  return available[Math.floor(Math.random() * available.length)] ?? null;
}

export function createRound(mode, columns = BASE_COLUMNS, progress = {}) {
  const { level = 0, score = 0, fruits = 0, totalSeeds = 0 } = progress;
  const headY = mode === 'endless' ? 9 : 1;
  const head = headY * columns + 5 + Math.floor((columns - BASE_COLUMNS) / 2);
  const state = {
    mode, columns, level, score, fruits, totalSeeds,
    snake: [head, head - 1, head - 2],
    walls: mode === 'maze' ? buildWalls(level, columns) : new Map(),
    direction: directions.ArrowRight,
    turns: [],
    seeds: 0,
    status: 'ready',
    food: null
  };
  state.food = placeFood(state);
  return state;
}

export function queueTurn(state, direction) {
  const current = state.turns.at(-1) || state.direction;
  if (direction.x * current.x + direction.y * current.y !== 0 || state.turns.length === 2) return;
  state.turns.push(direction);
}

export function stepRound(state) {
  if (state.status !== 'running') return state;

  state.direction = state.turns.shift() || state.direction;
  const { x: dx, y: dy } = state.direction;
  const { columns, snake, walls } = state;
  const x = snake[0] % columns + dx;
  const y = Math.floor(snake[0] / columns) + dy;
  const head = y * columns + x;
  const growing = head === state.food;
  const tailIndex = snake.length - (growing ? 0 : 1);
  const hitsBody = snake.slice(0, tailIndex).includes(head);

  if (x < 0 || x >= columns || y < 0 || y >= BOARD_HEIGHT || walls.has(head) || hitsBody) {
    state.status = 'crashed';
    return state;
  }

  snake.unshift(head);
  if (!growing) {
    snake.pop();
    return state;
  }

  if (state.seeds === SEEDS_PER_FRUIT) {
    state.fruits++;
    state.score += state.fruits + 1;
    state.seeds = 0;
    if (state.mode === 'maze') {
      if (state.level + 1 < MAZE_COUNT) {
        return createRound('maze', columns, { ...state, level: state.level + 1 });
      }
      state.status = 'complete';
      state.food = null;
      return state;
    }
  } else {
    state.seeds++;
    state.totalSeeds++;
    state.score++;
  }

  state.food = placeFood(state);
  if (state.food === null) state.status = 'complete';
  return state;
}
