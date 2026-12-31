const { resolve } = require('node:path');
const { createContext, Script } = require('node:vm');
const { scripts, read } = require('../scripts/game-files.cjs');

// Run separate scripts, as in the browser. Only main.js needs a real DOM.
const modules = scripts
  .filter(file => file !== 'js/main.js')
  .map(filename => new Script(read(filename), { filename: resolve(filename) }));

// Each simulated tab has independent globals, even when its storage is shared.
module.exports = function loadGame(localStorage) {
  const context = createContext({ window: { localStorage } });
  for (const script of modules) script.runInContext(context);
  return new Script(`({
    createGame, createLineup, GameCards, createRecords, Difficulty, Course, Wallet, Highway, Drive, Express, PitStop,
    Parking, ParkingArt, CoffeeShop, CoffeeRush, CoffeeLine, KingStreet, coffeePrompt,
    SpeedTrap, Sardines, Union,
  })`).runInContext(context);
};
