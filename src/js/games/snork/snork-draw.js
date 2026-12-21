import { getThemePalette } from '../../ui/theme-switcher.js';
import { BOARD_HEIGHT, SEEDS_PER_FRUIT } from './snork-engine.js';

// Three palette values per sprite: body, highlight and stem/shadow.
const fruits = [
  [ // Cherries with a forked stem.
    '.....33....',
    '....33.3...',
    '...33..33..',
    '...3....3..',
    '..112..211.',
    '.1121111111',
    '.2111.11121',
    '.1111.11111',
    '..11...111.'
  ],
  [ // Apple.
    '.....33....',
    '.....3.33..',
    '..1113111..',
    '.122111111.',
    '.121111111.',
    '.111111111.',
    '..1111111..',
    '...11111...'
  ],
  [ // Pear.
    '.....33....',
    '.....3.....',
    '....121....',
    '....121....',
    '...12111...',
    '..1211111..',
    '..1111111..',
    '...11111...'
  ],
  [ // Orange.
    '.....333...',
    '...11111...',
    '..1121111..',
    '.121111111.',
    '.111311111.',
    '.111111311.',
    '..1131111..',
    '...11111...'
  ],
  [ // Grapes.
    '.....33....',
    '..33.3.....',
    '..212.212..',
    '..1112111..',
    '...21211...',
    '...11121...',
    '....121....',
    '.....1.....'
  ]
];

function drawFruit(ctx, sprite, x, y, size, palette) {
  const pixel = size / 12;
  const left = x - (sprite[0].length * pixel) / 2;
  const top = y - (sprite.length * pixel) / 2;
  const colors = [null, palette.accent, palette.bright, palette.soft];
  sprite.forEach((row, rowIndex) => {
    for (const [column, color] of [...row].entries()) {
      if (color === '.') continue;
      ctx.fillStyle = colors[color];
      ctx.fillRect(left + column * pixel, top + rowIndex * pixel, pixel + 0.4, pixel + 0.4);
    }
  });
}

function drawWall(ctx, axis, x, y, cellWidth, cellHeight, grain, rgb) {
  ctx.save();
  ctx.translate(x, y);
  if (axis === 'y') ctx.rotate(Math.PI / 2);
  const length = axis === 'x' ? cellWidth : cellHeight;
  const depth = axis === 'x' ? cellHeight : cellWidth;
  const across = length / 2;
  const edge = depth / 2;
  ctx.fillStyle = `rgba(${rgb}, 0.21)`;
  ctx.fillRect(-across, -edge * 0.83, length, depth * 0.83);
  ctx.fillStyle = `rgba(${rgb}, 0.39)`;
  ctx.fillRect(-across, -edge * 0.72, length, depth * 0.63);
  ctx.fillStyle = `rgba(${rgb}, 0.62)`;
  ctx.fillRect(-across, -edge * 0.83, length, Math.max(1, depth * 0.12));
  ctx.fillStyle = `rgba(${rgb}, 0.17)`;
  ctx.fillRect(-across, -edge * 0.22, length * (grain ? 0.72 : 1), Math.max(1, depth * 0.07));
  ctx.fillRect(-across + length * (grain ? 0 : 0.27), edge * 0.29, length * (grain ? 1 : 0.73), Math.max(1, depth * 0.06));
  ctx.restore();
}

function drawSnake(ctx, snake, center, size, palette) {
  const head = center(snake[0]);
  ctx.beginPath();
  ctx.moveTo(head.x, head.y);
  for (const cell of snake.slice(1)) {
    const { x, y } = center(cell);
    ctx.lineTo(x, y);
  }
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = size * 0.44;
  ctx.strokeStyle = palette.accent;
  ctx.stroke();

  const neck = center(snake[1]);
  const stepX = Math.sign(head.x - neck.x);
  const stepY = Math.sign(head.y - neck.y);
  const eye = size * 0.12;
  const eyeInset = size * 0.17;
  ctx.fillStyle = palette.bright;
  ctx.fillRect(head.x - size * 0.29, head.y - size * 0.29, size * 0.58, size * 0.58);
  ctx.fillStyle = '#000';
  for (const side of [-1, 1]) {
    ctx.fillRect(head.x + (stepX - stepY * side) * eyeInset - eye / 2,
      head.y + (stepY + stepX * side) * eyeInset - eye / 2, eye, eye);
  }
}

export function drawRound(board, state) {
  const width = board.clientWidth;
  const height = board.clientHeight;
  if (!width || !height) return;

  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const bufferWidth = Math.round(width * scale);
  const bufferHeight = Math.round(height * scale);
  if (board.width !== bufferWidth || board.height !== bufferHeight) {
    board.width = bufferWidth;
    board.height = bufferHeight;
  }

  const ctx = board.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const palette = getThemePalette();
  const cellWidth = width / state.columns;
  const cellHeight = height / BOARD_HEIGHT;
  const size = Math.min(cellWidth, cellHeight);
  const center = cell => ({
    x: (cell % state.columns + 0.5) * cellWidth,
    y: (Math.floor(cell / state.columns) + 0.5) * cellHeight
  });

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  for (const [cell, axis] of state.walls) {
    const { x, y } = center(cell);
    drawWall(ctx, axis, x, y, cellWidth, cellHeight, cell % 3 === 0, palette.accentRgb);
  }

  drawSnake(ctx, state.snake, center, size, palette);
  if (state.food === null) return;

  const { x, y } = center(state.food);
  if (state.seeds === SEEDS_PER_FRUIT) {
    drawFruit(ctx, fruits[state.fruits % fruits.length], x, y, size, palette);
  } else {
    const seed = size * 0.19;
    ctx.fillStyle = palette.bright;
    ctx.beginPath();
    ctx.ellipse(x, y, seed * 0.7, seed, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  }
}
