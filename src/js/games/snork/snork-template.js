export const snorkTemplate = `
  <div class="game-toolbar">
    <span class="game-title" data-game-title>SNORK</span>
    <div class="game-toolbar-actions">
      <button id="snork-menu-button" class="game-exit hidden" type="button">MENU</button>
      <button id="snork-reset" class="game-exit hidden" type="button">RESET</button>
      <button class="game-exit" type="button" data-game-close>EXIT</button>
    </div>
  </div>
  <div class="game-menu snork-menu" data-game-menu>
    <canvas class="snork-demo" aria-hidden="true"></canvas>
    <div class="snork-menu-content">
      <h2>SNORK</h2>
      <div class="snork-modes">
        <button class="full-btn" type="button" data-snork-mode="endless">ENDLESS</button>
        <button class="full-btn" type="button" data-snork-mode="maze">MAZES</button>
      </div>
      <p>ARROWS / WASD TO MOVE · P TO PAUSE</p>
      <p>5 SEEDS UNLOCK A FRUIT</p>
    </div>
  </div>
  <div class="game-stage snork-stage hidden" data-game-stage aria-hidden="true">
    <div class="snork-hud">
      <span>SCORE <strong id="snork-score">0000</strong></span>
      <span id="snork-mode"></span>
      <button id="snork-pause" class="game-exit" type="button" aria-label="Pause game">Ⅱ</button>
    </div>
    <div class="snork-field">
      <canvas id="snork-board" tabindex="0" aria-label="SNORK board. Use arrow keys or WASD to move, P to pause."></canvas>
      <div class="snork-message" role="status">
        <strong id="snork-state"></strong>
        <span id="snork-hint"></span>
      </div>
    </div>
    <div class="game-touch-controls snork-controls" role="group" aria-label="SNORK direction controls">
      <button class="snork-up" type="button" data-game-key="ArrowUp" aria-label="Move up">↑</button>
      <button class="snork-left" type="button" data-game-key="ArrowLeft" aria-label="Move left">←</button>
      <button class="snork-down" type="button" data-game-key="ArrowDown" aria-label="Move down">↓</button>
      <button class="snork-right" type="button" data-game-key="ArrowRight" aria-label="Move right">→</button>
    </div>
  </div>
`;
