import { registerPBallGame } from './pball/index.js';
import { registerCraboidGame } from './craboid/index.js';
import { registerSnorkGame } from './snork/index.js';

const gameModules = [
  registerPBallGame,
  registerCraboidGame,
  registerSnorkGame
];

export function registerGames() {
  gameModules.forEach((registerGameModule) => registerGameModule());
}
