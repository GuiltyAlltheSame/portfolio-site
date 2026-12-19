function compileSprite(rows) {
  const paths = { '#': '', '+': '', '*': '' };

  rows.forEach((row, y) => {
    for (const [x, pixel] of [...row].entries()) {
      if (pixel !== '.') paths[pixel] += `M${x} ${y}h1v1h-1z`;
    }
  });

  return { width: rows[0].length, height: rows.length, paths };
}

export const beetleFrames = [
  [
    '.#.........#.',
    '..#..+++..#..',
    '...#######...',
    '.###*###*###.',
    '#############',
    '#.###+++###.#',
    '..###+++###..',
    '.#..#####..#.',
    '#..#.....#..#',
    '..#.......#..'
  ],
  [
    '...#.....#...',
    '....#+++#....',
    '...#######...',
    '.###*###*###.',
    '#############',
    '..###+++###..',
    '.####+++####.',
    '..#.#####.#..',
    '...#.....#...',
    '....#...#....'
  ]
].map(compileSprite);

export const patrolShip = compileSprite([
  '.........*.........',
  '........***........',
  '.......##*##.......',
  '..##...#+++#...##..',
  '..###.##+++##.###..',
  '.#######+++#######.',
  '.##*###*###*###*##.',
  '#######*###*#######',
  '##.#############.##',
  '...######.######...',
  '...+##+.....+##+...',
  '....**.......**....'
]);

export function spritePreview(sprite, className = '') {
  const inks = { '#': 'accent', '+': 'soft', '*': 'bright' };
  const paths = Object.entries(sprite.paths).map(([pixel, path]) => (
    `<path fill="var(--theme-accent${inks[pixel] === 'accent' ? '' : '-' + inks[pixel]})" d="${path}"/>`
  )).join('');

  return `<svg class="${className}" viewBox="0 0 ${sprite.width} ${sprite.height}" shape-rendering="crispEdges" aria-hidden="true">${paths}</svg>`;
}
