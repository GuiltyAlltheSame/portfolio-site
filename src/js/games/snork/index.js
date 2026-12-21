import { openGameScreen, showGameMenu, showGameStage } from '../game-shell.js';
import { registerGame } from '../registry.js';
import { BASE_COLUMNS, BOARD_HEIGHT, SEEDS_PER_FRUIT, createRound, directions, queueTurn, stepRound } from './snork-engine.js';
import { drawRound } from './snork-draw.js';
import { snorkTemplate } from './snork-template.js';

const keyboardDirections = { w: 'ArrowUp', s: 'ArrowDown', a: 'ArrowLeft', d: 'ArrowRight' };

const demoColumns = 30;
const demoRoute = [
  ...Array.from({ length: 24 }, (_, index) => 3 * demoColumns + 3 + index),
  ...Array.from({ length: 11 }, (_, index) => (4 + index) * demoColumns + 26),
  ...Array.from({ length: 23 }, (_, index) => 14 * demoColumns + 25 - index),
  ...Array.from({ length: 10 }, (_, index) => (13 - index) * demoColumns + 3)
];

function initSnork() {
  const board = document.getElementById('snork-board');
  const demoBoard = document.querySelector('.snork-demo');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const score = document.getElementById('snork-score');
  const mode = document.getElementById('snork-mode');
  const status = document.getElementById('snork-state');
  const hint = document.getElementById('snork-hint');
  const reset = document.getElementById('snork-reset');
  const menu = document.getElementById('snork-menu-button');
  const pause = document.getElementById('snork-pause');
  const screen = board.closest('.game-screen');
  const modeButtons = screen.querySelectorAll('[data-snork-mode]');
  const controls = new AbortController();
  const options = { signal: controls.signal };
  let round = null;
  let timer = null;

  let demoTimer = null;
  let demoStep = 0;
  const demoWalls = new Map();

  function stopTimer() {
    clearTimeout(timer);
    timer = null;
  }

  function drawDemo() {
    const length = demoRoute.length;
    const snake = Array.from({ length: 11 }, (_, index) =>
      demoRoute[((demoStep % length) - index + length) % length]);
    drawRound(demoBoard, {
      columns: demoColumns,
      snake,
      walls: demoWalls,
      food: demoRoute[(Math.floor(demoStep / 12) * 12 + 12) % length],
      seeds: SEEDS_PER_FRUIT,
      fruits: Math.floor(demoStep / 12)
    });
  }

  function syncDemo() {
    clearInterval(demoTimer);
    if (round || document.hidden) return;
    drawDemo();
    if (!reducedMotion.matches) {
      demoTimer = setInterval(() => {
        demoStep++;
        drawDemo();
      }, 135);
    }
  }

  function draw() {
    if (round) drawRound(board, round);
    else drawDemo();
  }

  function render() {
    const messages = {
      ready: [round.mode === 'maze' ? `MAZE ${String(round.level + 1).padStart(2, '0')}` : 'READY', 'CHOOSE A DIRECTION'],
      paused: ['PAUSED', 'PRESS P OR RESUME'],
      crashed: ['GAME OVER', 'PRESS RESET TO RETRY'],
      complete: [round.mode === 'maze' ? 'MAZES CLEARED' : 'BOARD CLEARED', 'PRESS RESET TO PLAY AGAIN']
    };
    const [label, instruction] = messages[round.status] || ['', ''];
    if (status.textContent !== label) status.textContent = label;
    if (hint.textContent !== instruction) hint.textContent = instruction;
    score.textContent = String(round.score).padStart(4, '0');
    const modeLabel = round.mode === 'maze' ? `MAZE ${round.level + 1}` : 'ENDLESS';
    const progress = round.seeds === SEEDS_PER_FRUIT
      ? `FRUIT +${round.fruits + 2}`
      : `SEEDS ${round.seeds}/${SEEDS_PER_FRUIT}`;
    mode.textContent = `${modeLabel} · ${progress}`;
    pause.disabled = !['running', 'paused'].includes(round.status);
    const paused = round.status === 'paused';
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Resume game' : 'Pause game');
    draw();
  }

  function schedule() {
    if (round.status !== 'running') return;
    const delay = Math.max(65, 165 - (round.totalSeeds + round.fruits) * 4);
    timer = setTimeout(() => {
      round = stepRound(round);
      render();
      schedule();
    }, delay);
  }

  function start(selectedMode = 'endless') {
    stopTimer();
    clearInterval(demoTimer);
    showGameStage();
    const columns = Math.max(BASE_COLUMNS, Math.min(72, Math.round(
      board.clientWidth / Math.max(1, board.clientHeight) * BOARD_HEIGHT
    )));
    round = createRound(selectedMode, columns);
    reset.classList.remove('hidden');
    menu.classList.remove('hidden');
    render();
    board.focus({ preventScroll: true });
  }

  function returnToMenu() {
    stopTimer();
    round = null;
    reset.classList.add('hidden');
    menu.classList.add('hidden');
    showGameMenu();
    syncDemo();
    modeButtons[0].focus({ preventScroll: true });
  }

  function togglePause() {
    if (!round || !['running', 'paused'].includes(round.status)) return;
    stopTimer();
    round.status = round.status === 'running' ? 'paused' : 'running';
    render();
    schedule();
  }

  function move(direction) {
    if (!round || !['ready', 'running'].includes(round.status)) return;
    if (round.status === 'ready' && direction === directions.ArrowLeft) return;
    queueTurn(round, direction);
    if (round.status === 'ready') {
      round.status = 'running';
      render();
      schedule();
    }
  }

  function onKey(event) {
    if (!round || (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))) return;
    const key = event.key.toLowerCase();
    const direction = directions[keyboardDirections[key] || event.key];
    if (direction) {
      event.preventDefault();
      if (!event.repeat) move(direction);
    } else if (key === 'p' && !event.repeat) {
      event.preventDefault();
      togglePause();
    }
  }

  modeButtons.forEach(button => button.addEventListener('click', () => start(button.dataset.snorkMode), options));
  reset.addEventListener('click', () => start(round.mode), options);
  menu.addEventListener('click', returnToMenu, options);
  pause.addEventListener('click', togglePause, options);
  screen.querySelector('.snork-controls').addEventListener('click', event => {
    // Physical touch uses the terminal's pointer-to-key handlers.
    const direction = directions[event.target.closest('[data-game-key]')?.dataset.gameKey];
    if (event.detail === 0 && direction) move(direction);
  }, options);
  document.addEventListener('keydown', onKey, options);
  document.addEventListener('portfolio:themechange', draw, options);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && round?.status === 'running') togglePause();
    syncDemo();
  }, options);
  reducedMotion.addEventListener('change', syncDemo, options);
  const resize = new ResizeObserver(draw);
  resize.observe(board);
  resize.observe(demoBoard);
  syncDemo();
  modeButtons[0].focus({ preventScroll: true });

  return {
    start,
    stop() {
      stopTimer();
      clearInterval(demoTimer);
      resize.disconnect();
      controls.abort();
    }
  };
}

export function registerSnorkGame() {
  let runtime = null;
  registerGame('SNORK', {
    description: 'play Snake in endless or maze mode',
    openMenu() {
      runtime?.stop();
      openGameScreen({ title: 'SNORK', template: snorkTemplate });
      runtime = initSnork();
    },
    start() {
      runtime?.start();
    },
    stop() {
      runtime?.stop();
      runtime = null;
    }
  });
}
